import axios from 'axios';

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';

export const FALLBACK_MOVIES = [
  {
    id: 157336,
    title: 'Interstellar',
    original_title: 'Interstellar',
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    poster_path: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop',
    release_date: '2014-11-05',
    vote_average: 8.4,
    vote_count: 34000,
    popularity: 140.5,
    genre_ids: [12, 18, 878],
    runtime: 169
  },
  {
    id: 27205,
    title: 'Inception',
    original_title: 'Inception',
    overview: 'Cobb, a skilled thief who steals corporate secrets through dream-sharing technology, is given the inverse task of planting an idea into the mind of a C.E.O.',
    poster_path: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop',
    release_date: '2010-07-15',
    vote_average: 8.4,
    vote_count: 36000,
    popularity: 125.2,
    genre_ids: [28, 878, 12],
    runtime: 148
  },
  {
    id: 335984,
    title: 'Blade Runner 2049',
    original_title: 'Blade Runner 2049',
    overview: 'Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what\'s left of society into chaos.',
    poster_path: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1511447333015-45b65e60f6d5?w=1200&auto=format&fit=crop',
    release_date: '2017-10-04',
    vote_average: 7.6,
    vote_count: 13000,
    popularity: 95.0,
    genre_ids: [878, 18, 9648],
    runtime: 164
  },
  {
    id: 438631,
    title: 'Dune',
    original_title: 'Dune',
    overview: 'Paul Atreides, a brilliant and gifted young man born into a great destiny beyond his understanding, must travel to the most dangerous planet in the universe to ensure the future of his family and his people.',
    poster_path: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=1200&auto=format&fit=crop',
    release_date: '2021-09-15',
    vote_average: 7.8,
    vote_count: 11000,
    popularity: 110.0,
    genre_ids: [12, 878],
    runtime: 155
  },
  {
    id: 872585,
    title: 'Oppenheimer',
    original_title: 'Oppenheimer',
    overview: 'The story of J. Robert Oppenheimer\'s role in the development of the atomic bomb during World War II.',
    poster_path: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop',
    release_date: '2023-07-19',
    vote_average: 8.1,
    vote_count: 8500,
    popularity: 130.0,
    genre_ids: [18, 36],
    runtime: 180
  }
];

export function getTmdbApiKey(): string | null {
  const key = process.env.TMDB_API_KEY;
  if (!key || key === 'YOUR_TMDB_API_KEY') return null;
  return key;
}

export function formatPosterUrl(path?: string | null): string {
  if (!path) return 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop';
  if (path.startsWith('http')) return path;
  return `https://image.tmdb.org/t/p/w500${path}`;
}

export function formatBackdropUrl(path?: string | null): string {
  if (!path) return 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop';
  if (path.startsWith('http')) return path;
  return `https://image.tmdb.org/t/p/w1280${path}`;
}

export async function fetchTmdbEndpoint(endpoint: string, params: Record<string, any> = {}, retries = 2) {
  const apiKey = getTmdbApiKey();
  if (!apiKey) {
    return null;
  }

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await axios.get(`${TMDB_BASE_URL}${endpoint}`, {
        params: {
          api_key: apiKey,
          ...params
        },
        timeout: 8000,
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'CineAI/1.0'
        }
      });
      return response.data;
    } catch (error: any) {
      if (attempt === retries) {
        console.error(`TMDB API Error at ${endpoint}:`, error.message);
        return null;
      }
      await new Promise((r) => setTimeout(r, 200));
    }
  }
  return null;
}

export function formatMovieData(m: any) {
  return {
    id: m.id,
    title: m.title || m.name || 'Untitled Film',
    original_title: m.original_title || m.title || '',
    overview: m.overview || 'No overview available.',
    poster_path: formatPosterUrl(m.poster_path),
    backdrop_path: formatBackdropUrl(m.backdrop_path),
    release_date: m.release_date || m.first_air_date || 'N/A',
    vote_average: typeof m.vote_average === 'number' ? Number(m.vote_average.toFixed(1)) : 0,
    vote_count: typeof m.vote_count === 'number' ? m.vote_count : 0,
    popularity: typeof m.popularity === 'number' ? m.popularity : 0,
    genre_ids: m.genre_ids || (m.genres ? m.genres.map((g: any) => g.id) : [18, 878]),
    runtime: m.runtime || 120,
    tagline: m.tagline || '',
    status: m.status || 'Released',
    original_language: m.original_language || 'en',
    origin_country: m.origin_country || (m.production_countries ? m.production_countries.map((c: any) => c.iso_3166_1) : [])
  };
}

export function levenshteinDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));

  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = a[i - 1] === b[j - 1]
        ? dp[i - 1][j - 1]
        : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[m][n];
}

export function stringSimilarity(str1: string, str2: string): number {
  const s1 = (str1 || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const s2 = (str2 || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  if (s1 === s2) return 1.0;
  if (!s1 || !s2) return 0;
  const maxLen = Math.max(s1.length, s2.length);
  return 1 - (levenshteinDistance(s1, s2) / maxLen);
}

export const TMDB_GENRES_MAP = [
  { id: 28, names: ['action', 'action movie', 'action movies', 'action film', 'actions'] },
  { id: 12, names: ['adventure', 'adventures', 'adventure movie'] },
  { id: 16, names: ['animation', 'animated', 'anime', 'cartoon', 'cartoons'] },
  { id: 35, names: ['comedy', 'comedies', 'funny', 'humor', 'hilarious'] },
  { id: 80, names: ['crime', 'gangster', 'mafia', 'mob', 'detective', 'police'] },
  { id: 99, names: ['documentary', 'documentaries'] },
  { id: 18, names: ['drama', 'dramas', 'dramatic', 'emotional'] },
  { id: 10751, names: ['family', 'family movie', 'kids'] },
  { id: 14, names: ['fantasy', 'magic', 'magical', 'mythical'] },
  { id: 36, names: ['history', 'historical', 'biopic'] },
  { id: 27, names: ['horror', 'horrors', 'scary', 'spooky', 'slasher', 'supernatural', 'haunted', 'ghost', 'ghosts'] },
  { id: 10402, names: ['music', 'musical', 'musicals'] },
  { id: 9648, names: ['mystery', 'mysteries', 'whodunit', 'suspense'] },
  { id: 10749, names: ['romance', 'romantic', 'love', 'love story', 'romcom', 'rom com', 'romantic comedy', 'romantic movie'] },
  { id: 878, names: ['science fiction', 'sci fi', 'sci-fi', 'scifi', 'space', 'alien', 'futuristic'] },
  { id: 53, names: ['thriller', 'thrillers', 'psychological thriller', 'suspense thriller'] },
  { id: 10752, names: ['war', 'military', 'battle'] },
  { id: 37, names: ['western', 'cowboy'] }
];

export const TMDB_LANGUAGES_MAP = [
  { language: 'hi', region: 'IN', names: ['bollywood', 'hindi', 'hindi movie'] },
  { language: 'bn', region: 'IN', names: ['bengali', 'bangla', 'bengali movie', 'bangla movie', 'tollywood'] },
  { language: 'ta', region: 'IN', names: ['tamil', 'kollywood', 'tamil movie'] },
  { language: 'te', region: 'IN', names: ['telugu', 'telugu movie'] },
  { language: 'ml', region: 'IN', names: ['malayalam', 'mollywood', 'malayalam movie'] },
  { language: 'kn', region: 'IN', names: ['kannada', 'sandalwood', 'kannada movie'] },
  { language: 'ko', region: 'KR', names: ['korean', 'k-drama', 'k-cinema', 'korean movie'] },
  { language: 'ja', region: 'JP', names: ['japanese', 'anime', 'japanese movie'] },
  { language: 'es', region: 'ES', names: ['spanish', 'espanol', 'spanish movie'] },
  { language: 'fr', region: 'FR', names: ['french', 'french movie'] }
];

export function generateQueryVariants(rawQuery: string): string[] {
  const q = rawQuery.trim();
  if (!q) return [];
  const variants = new Set<string>();
  variants.add(q);

  const withoutPunctuation = q.replace(/[.\-_:,'"!]/g, ' ').replace(/\s+/g, ' ').trim();
  if (withoutPunctuation) variants.add(withoutPunctuation);

  const spaceLettersDigits = q.replace(/([0-9]+)([a-zA-Z]+)/g, '$1 $2').replace(/([a-zA-Z]+)([0-9]+)/g, '$1 $2').replace(/\s+/g, ' ').trim();
  if (spaceLettersDigits) variants.add(spaceLettersDigits);

  return Array.from(variants);
}

export function detectConceptIntent(query: string) {
  const lower = query.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const matchedGenres = new Set<number>();
  let matchedLanguage: string | undefined = undefined;
  let matchedRegion: string | undefined = undefined;

  for (const lang of TMDB_LANGUAGES_MAP) {
    for (const name of lang.names) {
      const reg = new RegExp(`\\b${name}\\b`, 'i');
      if (reg.test(lower)) {
        matchedLanguage = lang.language;
        matchedRegion = lang.region;
        break;
      }
    }
  }

  // Composite genres
  if (/\b(romantic\s+comedy|romcom|rom\s+com)\b/i.test(lower)) {
    matchedGenres.add(10749);
    matchedGenres.add(35);
  }
  if (/\b(science\s+fiction|sci\s+fi|sci\-fi|scifi)\b/i.test(lower)) {
    matchedGenres.add(878);
  }
  if (/\b(action\s+adventure)\b/i.test(lower)) {
    matchedGenres.add(28);
    matchedGenres.add(12);
  }
  if (/\b(mystery\s+thriller)\b/i.test(lower)) {
    matchedGenres.add(9648);
    matchedGenres.add(53);
  }

  for (const g of TMDB_GENRES_MAP) {
    for (const name of g.names) {
      const reg = new RegExp(`\\b${name}\\b`, 'i');
      if (reg.test(lower)) {
        matchedGenres.add(g.id);
        break;
      }
    }
  }

  const isConceptSearch = matchedGenres.size > 0 || Boolean(matchedLanguage && lower.split(' ').length <= 4);
  return {
    isConceptSearch,
    genreIds: Array.from(matchedGenres),
    language: matchedLanguage,
    region: matchedRegion
  };
}

export function calculateMovieTitleRelevance(movie: any, query: string): number {
  const cleanQ = query.toLowerCase().replace(/[^a-z0-9]/g, '');
  const rawLower = query.toLowerCase().trim();
  const cleanTitle = (movie.title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const cleanOriginal = (movie.original_title || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const movieTitleRaw = (movie.title || '').toLowerCase();

  let score = 0;

  // 1. Exact title match
  if (cleanTitle === cleanQ || cleanOriginal === cleanQ) {
    score += 1200;
  }
  // 2. Starts with query as a distinct word (e.g. "Pushpa: The Rise", "Avengers: Endgame", "The Dark Knight Rises")
  else if (
    movieTitleRaw.startsWith(rawLower + ' ') ||
    movieTitleRaw.startsWith(rawLower + ':') ||
    movieTitleRaw.startsWith(rawLower + ' -')
  ) {
    score += 900;
  }
  // 3. Normalized prefix match
  else if (cleanTitle.startsWith(cleanQ) || cleanOriginal.startsWith(cleanQ)) {
    score += 600;
  }
  // 4. Contains query
  else if (cleanTitle.includes(cleanQ) || cleanOriginal.includes(cleanQ)) {
    score += 300;
  }

  const pop = movie.popularity || 0;
  const votes = movie.vote_count || 0;
  const rating = movie.vote_average || 0;

  score += Math.min(200, pop * 2);
  score += Math.min(300, Math.log10(votes + 1) * 60);
  if (rating >= 7.0 && votes >= 15) score += 50;

  return score;
}

export async function searchPersonGeneric(query: string) {
  const cleanQ = query.trim().toLowerCase();
  if (!cleanQ || cleanQ.length < 2) return { person: null, similarity: 0, films: [] };

  const personPromises: Promise<any>[] = [
    fetchTmdbEndpoint('/search/person', { query: cleanQ })
  ];
  const words = cleanQ.split(/\s+/).filter((w) => w.length >= 3);
  if (words.length > 1) {
    for (const w of words) {
      personPromises.push(fetchTmdbEndpoint('/search/person', { query: w }));
    }
  }

  const responses = await Promise.all(personPromises);
  const candidatePersonsMap = new Map<number, any>();

  for (const r of responses) {
    if (r && r.results) {
      for (const p of r.results) {
        if (!candidatePersonsMap.has(p.id)) {
          candidatePersonsMap.set(p.id, p);
        }
      }
    }
  }

  const candidates = Array.from(candidatePersonsMap.values());
  if (candidates.length === 0) return { person: null, similarity: 0, films: [] };

  const scored = candidates.map((person) => {
    const sim = stringSimilarity(cleanQ, person.name);
    const pop = person.popularity || 0;
    const isActorOrDirector = ['Acting', 'Directing', 'Writing'].includes(person.known_for_department);
    const knownCount = person.known_for?.length || 0;
    const totalScore = (sim * 60) + (isActorOrDirector ? 15 : 0) + (knownCount > 0 ? 10 : 0) + Math.min(25, pop * 2);
    return { person, sim, pop, knownCount, totalScore };
  });

  const plausible = scored.filter(
    (s) =>
      (s.sim >= 0.85 && s.pop >= 0.8) ||
      (s.sim >= 0.70 && s.pop >= 2.0) ||
      (s.sim === 1.0 && (s.knownCount > 0 || s.pop >= 0.6))
  );
  plausible.sort((a, b) => b.totalScore - a.totalScore);
  const bestMatch = plausible[0];

  if (bestMatch && (bestMatch.sim >= 0.75 || bestMatch.totalScore >= 70)) {
    const person = bestMatch.person;
    if (person && person.id) {
      const creditsRes = await fetchTmdbEndpoint(`/person/${person.id}/movie_credits`);
      if (creditsRes) {
        const castMovies = creditsRes.cast || [];
        const directedMovies = (creditsRes.crew || []).filter((c: any) => c.job === 'Director');
        const allPersonFilms = [...castMovies, ...directedMovies];

        allPersonFilms.sort((a: any, b: any) => (b.popularity || 0) - (a.popularity || 0));

        const seen = new Set<number>();
        const uniqueFilms = [];
        for (const m of allPersonFilms) {
          if (m && m.id && !seen.has(m.id)) {
            seen.add(m.id);
            uniqueFilms.push(formatMovieData(m));
          }
        }

        if (uniqueFilms.length > 0) {
          return { person, similarity: bestMatch.sim, films: uniqueFilms.slice(0, 28) };
        }
      }

      if (person.known_for && person.known_for.length > 0) {
        const knownFilms = person.known_for
          .filter((item: any) => item.media_type === 'movie' || item.title)
          .map(formatMovieData);
        return { person, similarity: bestMatch.sim, films: knownFilms };
      }
    }
  }
  return { person: null, similarity: 0, films: [] };
}

export async function searchPersonCredits(query: string) {
  const result = await searchPersonGeneric(query);
  return result.films;
}
