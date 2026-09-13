import { Router, Request, Response } from 'express';
import { verifyToken } from '@clerk/backend';
import { getDatabase, inMemoryStore } from './db';
import {
  fetchTmdbEndpoint,
  formatMovieData,
  FALLBACK_MOVIES,
  searchPersonGeneric,
  generateQueryVariants,
  detectConceptIntent,
  calculateMovieTitleRelevance
} from './tmdb';
import { generateGeminiRecommendations } from './gemini';

export const apiRouter = Router();

type AuthenticatedRequest = Request & {
  clerkUserId?: string;
};

async function requireClerkUser(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const secretKey = process.env.CLERK_SECRET_KEY;
  if (!token || !secretKey) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  try {
    const payload = await verifyToken(token, { secretKey });
    const userId = payload.sub;
    if (!userId) {
      return res.status(401).json({ error: 'Invalid authentication token' });
    }

    (req as AuthenticatedRequest).clerkUserId = userId;
    return next();
  } catch {
    return res.status(401).json({ error: 'Invalid authentication token' });
  }
}

apiRouter.use('/auth', requireClerkUser);
apiRouter.use('/watchlist', requireClerkUser);
apiRouter.use('/user', requireClerkUser);
apiRouter.use('/history', requireClerkUser);

function getUserClerkId(req: Request): string {
  return (req as AuthenticatedRequest).clerkUserId || '';
}

// -------------------------------------------------------------
// 1. HEALTH CHECK ENDPOINT
// -------------------------------------------------------------
apiRouter.get('/health', async (_req: Request, res: Response) => {
  const db = await getDatabase();
  res.json({
    status: 'online',
    app_name: 'CineAI',
    version: '1.0.0',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
    services: {
      frontend: 'healthy',
      api_router: 'active',
      mongodb: db ? 'connected' : 'in-memory-fallback',
      clerk_auth: process.env.VITE_CLERK_PUBLISHABLE_KEY ? 'configured' : 'pending',
      tmdb_api: process.env.TMDB_API_KEY ? 'configured' : 'pending',
      gemini_ai: process.env.GEMINI_API_KEY ? 'configured' : 'pending'
    }
  });
});

// -------------------------------------------------------------
// 2. MOVIE SEARCH & DISCOVERY ENDPOINTS
// -------------------------------------------------------------

// Trending Today
apiRouter.get('/movies/trending', async (req: Request, res: Response) => {
  const data = await fetchTmdbEndpoint('/trending/movie/day');
  if (data && data.results) {
    return res.json({
      page: data.page || 1,
      results: data.results.map(formatMovieData),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || data.results.length
    });
  }
  return res.json({
    page: 1,
    results: FALLBACK_MOVIES,
    total_pages: 1,
    total_results: FALLBACK_MOVIES.length
  });
});

// Top Rated
apiRouter.get('/movies/top-rated', async (req: Request, res: Response) => {
  const data = await fetchTmdbEndpoint('/movie/top_rated');
  if (data && data.results) {
    return res.json({
      page: data.page || 1,
      results: data.results.map(formatMovieData),
      total_pages: data.total_pages || 1,
      total_results: data.total_results || data.results.length
    });
  }
  return res.json({
    page: 1,
    results: [...FALLBACK_MOVIES].sort((a, b) => b.vote_average - a.vote_average),
    total_pages: 1,
    total_results: FALLBACK_MOVIES.length
  });
});

// Search (Keyword, Title, Person/Actor/Director, or Genre/Concept)
apiRouter.get('/movies/search', async (req: Request, res: Response) => {
  const rawQuery = (req.query.query as string) || '';
  const page = Number(req.query.page) || 1;

  if (!rawQuery.trim()) {
    return res.json({ page: 1, results: FALLBACK_MOVIES, total_pages: 1, total_results: FALLBACK_MOVIES.length });
  }

  const query = rawQuery.trim();
  const variants = generateQueryVariants(query);
  const conceptIntent = detectConceptIntent(query);

  // 1. Parallel search across normalized variants
  const moviePromises = variants.map((v) =>
    fetchTmdbEndpoint('/search/movie', { query: v, page })
  );

  // 2. Parallel person search
  const personPromise = page === 1 ? searchPersonGeneric(query) : Promise.resolve({ person: null, similarity: 0, films: [] });

  // 3. Parallel discover search if genre/concept or language intent detected
  let discoverPromise: Promise<any> = Promise.resolve(null);
  if (conceptIntent.isConceptSearch) {
    const discoverParams: Record<string, any> = {
      page,
      sort_by: 'popularity.desc',
      'vote_count.gte': conceptIntent.language && conceptIntent.language !== 'en' ? 0 : 20
    };
    if (conceptIntent.genreIds.length > 0) discoverParams.with_genres = conceptIntent.genreIds.join(',');
    if (conceptIntent.language) discoverParams.with_original_language = conceptIntent.language;
    if (conceptIntent.region) discoverParams.region = conceptIntent.region;
    discoverPromise = fetchTmdbEndpoint('/discover/movie', discoverParams);
  }

  const [movieResponses, personResult, discoverRes] = await Promise.all([
    Promise.all(moviePromises),
    personPromise,
    discoverPromise
  ]);

  // Aggregate movie candidates with ID deduplication
  const movieMap = new Map<number, any>();
  let maxTotalResults = 0;
  let maxTotalPages = 1;

  for (const r of movieResponses) {
    if (r) {
      if (r.total_results > maxTotalResults) maxTotalResults = r.total_results;
      if (r.total_pages > maxTotalPages) maxTotalPages = r.total_pages;
      if (r.results) {
        for (const m of r.results) {
          if (!movieMap.has(m.id)) {
            movieMap.set(m.id, formatMovieData(m));
          }
        }
      }
    }
  }

  let movieCandidates = Array.from(movieMap.values());
  movieCandidates.sort((a, b) => calculateMovieTitleRelevance(b, query) - calculateMovieTitleRelevance(a, query));

  let discoverCandidates: any[] = [];
  if (discoverRes) {
    if (discoverRes.total_results > maxTotalResults) maxTotalResults = discoverRes.total_results;
    if (discoverRes.total_pages > maxTotalPages) maxTotalPages = discoverRes.total_pages;
    if (discoverRes.results) {
      discoverCandidates = discoverRes.results.map(formatMovieData);
    }
  }

  let finalResults: any[] = [];
  const cleanQ = query.toLowerCase().replace(/[^a-z0-9]/g, '');
  const topMovie = movieCandidates[0];
  const cleanTopMovieTitle = (topMovie?.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const topMovieVotes = topMovie?.vote_count || 0;
  const topMoviePop = topMovie?.popularity || 0;

  const isExactMovieMatch = cleanTopMovieTitle === cleanQ && (topMovieVotes >= 15 || topMoviePop >= 2.0);
  const isStrongMovieMatch = cleanTopMovieTitle.startsWith(cleanQ) && (topMovieVotes >= 15 || topMoviePop >= 2.0);

  const personPop = personResult.person ? (personResult.person.popularity || 0) : 0;
  const personCreditsCount = personResult.films ? personResult.films.length : 0;
  const isStrongCelebrity = personResult.similarity >= 0.85 && personPop >= 1.0 && personCreditsCount >= 4;

  if (conceptIntent.isConceptSearch && discoverCandidates.length > 0) {
    // 1. Genre / Concept Search wins (e.g. "romantic comedy", "science fiction", "korean thriller", "bengali romantic")
    const existing = new Set<number>();
    for (const dm of discoverCandidates) {
      if (!existing.has(dm.id)) {
        finalResults.push(dm);
        existing.add(dm.id);
      }
    }
    for (const mm of movieCandidates) {
      if (!existing.has(mm.id)) {
        finalResults.push(mm);
        existing.add(mm.id);
      }
    }
  } else if (isExactMovieMatch || (isStrongMovieMatch && !isStrongCelebrity)) {
    // 2. Direct Movie Title Match wins (e.g. "Pushpa", "3 Idiots", "The Dark Knight", "Dangal", "Tumbbad", "Batman", "Spider-Man")
    finalResults = [...movieCandidates];
    if (personResult.films && personResult.films.length > 0) {
      const existing = new Set(finalResults.map((m) => m.id));
      for (const pm of personResult.films) {
        if (!existing.has(pm.id)) {
          finalResults.push(pm);
          existing.add(pm.id);
        }
      }
    }
  } else if (isStrongCelebrity && (!isStrongMovieMatch || personPop > topMoviePop * 1.5)) {
    // 3. Real Celebrity search wins (e.g. "Salman Khan", "Shah Rukh Khan", "Tom Cruise", "Christopher Nolan")
    finalResults = [...personResult.films];
    const existing = new Set(finalResults.map((m) => m.id));
    for (const mm of movieCandidates) {
      if (!existing.has(mm.id)) {
        finalResults.push(mm);
        existing.add(mm.id);
      }
    }
  } else {
    // 4. General movie title / keyword search
    finalResults = [...movieCandidates];
    if (personResult.films && personResult.films.length > 0) {
      const existing = new Set(finalResults.map((m) => m.id));
      for (const pm of personResult.films) {
        if (!existing.has(pm.id)) {
          finalResults.push(pm);
          existing.add(pm.id);
        }
      }
    }
  }

  if (finalResults.length > 0) {
    const totalResults = Math.max(maxTotalResults, finalResults.length);
    const totalPages = maxTotalPages > 0 ? maxTotalPages : Math.ceil(totalResults / 20);

    return res.json({
      page,
      results: finalResults,
      total_pages: totalPages,
      total_results: totalResults
    });
  }

  return res.json({
    page: 1,
    results: [],
    total_pages: 0,
    total_results: 0
  });
});

// Discover by Industry, Language, Genres, Era/Year, Rating, Sorting & Randomization
apiRouter.get('/movies/discover', async (req: Request, res: Response) => {
  const genres = req.query.genres as string;
  const language = req.query.language as string;
  const region = req.query.region as string;
  const year = req.query.year as string;
  const yearGte = req.query.year_gte as string;
  const yearLte = req.query.year_lte as string;
  const minRating = Number(req.query.min_rating) || 0;
  const isRandom = req.query.random === 'true' || req.query.random === '1';
  let sortBy = (req.query.sort_by as string) || 'popularity.desc';
  let page = Number(req.query.page) || 1;

  if (isRandom) {
    // Pick random page between 1 and 8 for fresh serendipitous discoveries
    page = Math.floor(Math.random() * 8) + 1;
    if (!req.query.sort_by) {
      const sortOptions = ['popularity.desc', 'vote_average.desc', 'revenue.desc'];
      sortBy = sortOptions[Math.floor(Math.random() * sortOptions.length)];
    }
  }

  const params: Record<string, any> = {
    page,
    sort_by: sortBy,
    'vote_count.gte': minRating > 0 ? 50 : 20,
    include_adult: false
  };

  if (genres && genres !== 'all') params.with_genres = genres;
  if (language && language !== 'all') params.with_original_language = language;
  if (region && region !== 'all') params.region = region;
  if (year && !isNaN(Number(year))) params.primary_release_year = Number(year);
  if (yearGte) params['primary_release_date.gte'] = yearGte;
  if (yearLte) params['primary_release_date.lte'] = yearLte;
  if (minRating > 0) params['vote_average.gte'] = minRating;

  const tmdbRes = await fetchTmdbEndpoint('/discover/movie', params);
  if (tmdbRes && tmdbRes.results && tmdbRes.results.length > 0) {
    let results = tmdbRes.results.map(formatMovieData);
    if (isRandom) {
      results = results.sort(() => 0.5 - Math.random());
    }
    return res.json({
      page: tmdbRes.page || page,
      results,
      total_pages: tmdbRes.total_pages || 1,
      total_results: tmdbRes.total_results || results.length
    });
  }

  return res.json({
    page: 1,
    results: [],
    total_pages: 0,
    total_results: 0
  });
});

// Single Movie Details
apiRouter.get('/movies/:id', async (req: Request, res: Response) => {
  const movieId = Number(req.params.id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ error: 'Invalid movie ID' });
  }

  const tmdbRes = await fetchTmdbEndpoint(`/movie/${movieId}`);

  if (tmdbRes && tmdbRes.id) {
    return res.json(formatMovieData(tmdbRes));
  }

  return res.status(404).json({ error: 'Movie not found' });
});

// Movie Videos (Trailers)
apiRouter.get('/movies/:id/videos', async (req: Request, res: Response) => {
  const movieId = Number(req.params.id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ error: 'Invalid movie ID' });
  }

  const tmdbRes = await fetchTmdbEndpoint(`/movie/${movieId}/videos`);

  if (tmdbRes && tmdbRes.results) {
    return res.json({ id: movieId, results: tmdbRes.results });
  }

  return res.json({ id: movieId, results: [] });
});

// Movie Credits (Cast)
apiRouter.get('/movies/:id/credits', async (req: Request, res: Response) => {
  const movieId = Number(req.params.id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ error: 'Invalid movie ID' });
  }

  const tmdbRes = await fetchTmdbEndpoint(`/movie/${movieId}/credits`);

  if (tmdbRes && tmdbRes.cast) {
    return res.json({
      id: movieId,
      cast: tmdbRes.cast.slice(0, 12).map((c: any) => ({
        id: c.id,
        name: c.name,
        character: c.character,
        profile_path: c.profile_path ? `https://image.tmdb.org/t/p/w185${c.profile_path}` : null
      }))
    });
  }

  return res.json({ id: movieId, cast: [] });
});

// Movie Watch Providers
apiRouter.get('/movies/:id/providers', async (req: Request, res: Response) => {
  const movieId = Number(req.params.id);
  if (!Number.isInteger(movieId) || movieId <= 0) {
    return res.status(400).json({ error: 'Invalid movie ID' });
  }

  const tmdbRes = await fetchTmdbEndpoint(`/movie/${movieId}/watch/providers`);

  if (tmdbRes && tmdbRes.results) {
    return res.json({ id: movieId, results: tmdbRes.results });
  }

  return res.json({ id: movieId, results: {} });
});

// -------------------------------------------------------------
// Gemini AI Recommendations Endpoint
// -------------------------------------------------------------
apiRouter.post('/recommend', async (req: Request, res: Response) => {
  const { prompt, mood, preferred_genres, language, preferred_industries } = req.body;
  const userId = getUserClerkId(req);

  if (!prompt || typeof prompt !== 'string') {
    return res.status(400).json({ error: 'Validation Error', message: 'Prompt string is required.' });
  }

  const result = await generateGeminiRecommendations(prompt, mood, preferred_genres, language, preferred_industries);

  // Persist search history to MongoDB Atlas or In-Memory
  const db = await getDatabase();
  const recommendedIds = result.recommendations.map((r: any) => r.movie_id).filter(Boolean);

  if (db) {
    await db.collection('histories').insertOne({
      userId,
      prompt,
      mood,
      recommendedMovieIds: recommendedIds,
      timestamp: new Date().toISOString()
    });
  } else {
    const userHistories = inMemoryStore.histories.get(userId) || [];
    userHistories.unshift({
      userId,
      prompt,
      mood,
      recommendedMovieIds: recommendedIds,
      timestamp: new Date().toISOString()
    });
    inMemoryStore.histories.set(userId, userHistories.slice(0, 20));
  }

  res.json(result);
});

// -------------------------------------------------------------
// Watchlist Endpoints
// -------------------------------------------------------------
apiRouter.get('/watchlist', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const db = await getDatabase();

  if (db) {
    const list = await db.collection('watchlists').find({ userId }).sort({ addedAt: -1 }).toArray();
    return res.json(list);
  }

  const list = inMemoryStore.watchlists.get(userId) || [];
  res.json(list);
});

apiRouter.post('/watchlist', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const { movie, watched } = req.body;

  if (!movie || !movie.id) {
    return res.status(400).json({ error: 'Invalid movie object' });
  }

  const item = {
    userId,
    movieId: movie.id,
    movie,
    watched: Boolean(watched),
    addedAt: new Date().toISOString()
  };

  const db = await getDatabase();
  if (db) {
    await db.collection('watchlists').updateOne(
      { userId, movieId: movie.id },
      { $set: item },
      { upsert: true }
    );
  } else {
    const list = inMemoryStore.watchlists.get(userId) || [];
    const filtered = list.filter((i) => i.movieId !== movie.id);
    filtered.unshift(item);
    inMemoryStore.watchlists.set(userId, filtered);
  }

  res.status(201).json(item);
});

apiRouter.delete('/watchlist/:movieId', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const movieId = Number(req.params.movieId);

  const db = await getDatabase();
  if (db) {
    await db.collection('watchlists').deleteOne({ userId, movieId });
  } else {
    const list = inMemoryStore.watchlists.get(userId) || [];
    inMemoryStore.watchlists.set(
      userId,
      list.filter((i) => i.movieId !== movieId)
    );
  }

  res.json({ status: 'success', removed: true, movieId });
});

apiRouter.get('/watchlist/check/:movieId', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const movieId = Number(req.params.movieId);

  const db = await getDatabase();
  let inWatchlist = false;

  if (db) {
    const found = await db.collection('watchlists').findOne({ userId, movieId });
    inWatchlist = Boolean(found);
  } else {
    const list = inMemoryStore.watchlists.get(userId) || [];
    inWatchlist = list.some((i) => i.movieId === movieId);
  }

  res.json({ movieId, in_watchlist: inWatchlist });
});

// -------------------------------------------------------------
// Favorites Endpoints
// -------------------------------------------------------------
apiRouter.post('/user/favorites', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const { movie_id } = req.body;

  if (!movie_id) return res.status(400).json({ error: 'movie_id is required' });

  const db = await getDatabase();
  if (db) {
    await db.collection('users').updateOne(
      { clerkId: userId },
      { $addToSet: { favoriteMovies: Number(movie_id) }, $set: { updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
  } else {
    const favs = inMemoryStore.favorites.get(userId) || [];
    if (!favs.includes(Number(movie_id))) {
      favs.unshift(Number(movie_id));
      inMemoryStore.favorites.set(userId, favs);
    }
  }

  res.json({ status: 'success', message: `Movie ${movie_id} added to favorites` });
});

apiRouter.delete('/user/favorites/:movieId', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const movieId = Number(req.params.movieId);

  const db = await getDatabase();
  if (db) {
    await db.collection('users').updateOne(
      { clerkId: userId },
      { $pull: { favoriteMovies: movieId } as any }
    );
  } else {
    const favs = inMemoryStore.favorites.get(userId) || [];
    inMemoryStore.favorites.set(
      userId,
      favs.filter((id) => id !== movieId)
    );
  }

  res.json({ status: 'success', message: `Movie ${movieId} removed from favorites` });
});

// -------------------------------------------------------------
// User Profile & Preferences
// -------------------------------------------------------------
apiRouter.get('/user/profile', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const db = await getDatabase();

  let preferredGenres: string[] = [];
  let favoriteMovies: number[] = [];

  if (db) {
    const userDoc = await db.collection('users').findOne({ clerkId: userId });
    if (userDoc) {
      preferredGenres = userDoc.preferredGenres || preferredGenres;
      favoriteMovies = userDoc.favoriteMovies || favoriteMovies;
    }
    const watchlistCount = await db.collection('watchlists').countDocuments({ userId });

    return res.json({
      clerk_id: userId,
      email: userDoc?.email || '',
      first_name: userDoc?.firstName || '',
      last_name: userDoc?.lastName || '',
      avatar_url: userDoc?.avatarUrl || null,
      preferred_genres: preferredGenres,
      favorite_movies: favoriteMovies,
      favorite_movies_count: favoriteMovies.length,
      watchlist_movies_count: watchlistCount,
      created_at: userDoc?.createdAt || null
    });
  }

  const list = inMemoryStore.watchlists.get(userId) || [];
  const favs = inMemoryStore.favorites.get(userId) || favoriteMovies;

  res.json({
    clerk_id: userId,
    email: '',
    first_name: '',
    last_name: '',
    avatar_url: null,
    preferred_genres: preferredGenres,
    favorite_movies: favs,
    favorite_movies_count: favs.length,
    watchlist_movies_count: list.length,
    created_at: null
  });
});

apiRouter.put('/user/preferences', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const { preferred_genres } = req.body;

  if (!Array.isArray(preferred_genres)) {
    return res.status(400).json({ error: 'preferred_genres must be an array' });
  }

  const db = await getDatabase();
  if (db) {
    await db.collection('users').updateOne(
      { clerkId: userId },
      { $set: { preferredGenres: preferred_genres, updatedAt: new Date().toISOString() } },
      { upsert: true }
    );
  }

  res.json({ status: 'success', preferred_genres });
});

// -------------------------------------------------------------
// Search History Endpoints
// -------------------------------------------------------------
apiRouter.get('/history', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const db = await getDatabase();

  if (db) {
    const list = await db.collection('histories').find({ userId }).sort({ timestamp: -1 }).limit(20).toArray();
    return res.json(list);
  }

  const list = inMemoryStore.histories.get(userId) || [];
  res.json(list);
});

apiRouter.delete('/history/clear', async (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  const db = await getDatabase();

  if (db) {
    await db.collection('histories').deleteMany({ userId });
  } else {
    inMemoryStore.histories.set(userId, []);
  }

  res.json({ status: 'success', cleared: true });
});

// -------------------------------------------------------------
// Auth Verification / Me Endpoint
// -------------------------------------------------------------
apiRouter.get('/auth/me', (req: Request, res: Response) => {
  const userId = getUserClerkId(req);
  res.json({
    clerk_id: userId,
    is_authenticated: true
  });
});
