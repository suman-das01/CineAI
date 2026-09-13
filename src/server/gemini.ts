import { GoogleGenAI } from '@google/genai';
import { fetchTmdbEndpoint, formatMovieData, FALLBACK_MOVIES, searchPersonCredits } from './tmdb';

const GENRE_MAP: Record<number, string> = {
  12: 'Adventure', 14: 'Fantasy', 16: 'Animation', 18: 'Drama', 27: 'Horror',
  28: 'Action', 35: 'Comedy', 36: 'History', 37: 'Western', 53: 'Thriller',
  80: 'Crime', 99: 'Documentary', 878: 'Sci-Fi', 9648: 'Mystery',
  10402: 'Music', 10749: 'Romance', 10751: 'Family', 10752: 'War'
};

const LANGUAGE_KEYWORDS: Record<string, string> = {
  bengali: 'bn', bangla: 'bn', tollywood_bn: 'bn',
  hindi: 'hi', bollywood: 'hi', desi: 'hi',
  tamil: 'ta', kollywood: 'ta',
  telugu: 'te', tollywood: 'te',
  malayalam: 'ml', mollywood: 'ml',
  kannada: 'kn', sandalwood: 'kn',
  korean: 'ko', kdrama: 'ko', 'k-movie': 'ko', 'k-cinema': 'ko',
  japanese: 'ja', anime: 'ja', ghibli: 'ja',
  spanish: 'es', espanol: 'es',
  french: 'fr',
  hollywood: 'en', english: 'en'
};

const GENRE_KEYWORD_MAP: Record<string, number> = {
  ghost: 27, horror: 27, haunted: 27, scary: 27, spooky: 27, supernatural: 27, zombie: 27,
  scifi: 878, 'sci-fi': 878, space: 878, alien: 878, interstellar: 878, cosmic: 878, futuristic: 878,
  romantic: 10749, romance: 10749, love: 10749, couple: 10749,
  comedy: 35, funny: 35, hilarious: 35, 'feel-good': 35, feelgood: 35, college: 35,
  thriller: 53, suspense: 53, psychological: 53, twist: 53, crime: 80, mystery: 9648,
  action: 28, fight: 28, superhero: 28, war: 10752,
  animation: 16, animated: 16, cartoon: 16,
  drama: 18, emotional: 18, family: 10751
};

function detectIntent(prompt: string, mood?: string, explicitLanguage?: string) {
  const pLower = prompt.toLowerCase();
  const mLower = (mood || '').toLowerCase();
  const text = `${pLower} ${mLower}`;

  let detectedLanguage = explicitLanguage && explicitLanguage !== 'all' ? explicitLanguage : undefined;
  if (!detectedLanguage) {
    for (const [kw, langCode] of Object.entries(LANGUAGE_KEYWORDS)) {
      if (text.includes(kw)) {
        detectedLanguage = langCode;
        break;
      }
    }
  }

  const detectedGenreIds: number[] = [];
  for (const [kw, genreId] of Object.entries(GENRE_KEYWORD_MAP)) {
    if (text.includes(kw) && !detectedGenreIds.includes(genreId)) {
      detectedGenreIds.push(genreId);
    }
  }

  return { detectedLanguage, detectedGenreIds };
}

async function fetchCandidatePool(
  prompt: string,
  detectedLanguage?: string,
  detectedGenreIds: number[] = []
): Promise<any[]> {
  const candidateMap = new Map<number, any>();

  // 1. Direct TMDB Movie Search using cleaned prompt
  const cleanSearchQuery = prompt
    .replace(/(movie|movies|film|films|recommend|suggest|give me|best|top|random)/gi, '')
    .trim() || prompt;

  const [searchRes, personCredits, discoverRes] = await Promise.all([
    fetchTmdbEndpoint('/search/movie', { query: cleanSearchQuery }),
    cleanSearchQuery.length > 2 ? searchPersonCredits(cleanSearchQuery) : Promise.resolve([]),
    fetchTmdbEndpoint('/discover/movie', {
      with_original_language: detectedLanguage,
      with_genres: detectedGenreIds.length > 0 ? detectedGenreIds.join(',') : undefined,
      sort_by: 'popularity.desc',
      'vote_count.gte': 30
    })
  ]);

  if (personCredits && personCredits.length > 0) {
    personCredits.forEach((m: any) => candidateMap.set(m.id, m));
  }

  if (searchRes && searchRes.results) {
    searchRes.results.slice(0, 8).forEach((raw: any) => {
      const formatted = formatMovieData(raw);
      if (!candidateMap.has(formatted.id)) {
        candidateMap.set(formatted.id, formatted);
      }
    });
  }

  if (discoverRes && discoverRes.results) {
    discoverRes.results.slice(0, 8).forEach((raw: any) => {
      const formatted = formatMovieData(raw);
      if (!candidateMap.has(formatted.id)) {
        candidateMap.set(formatted.id, formatted);
      }
    });
  }

  // If candidate map is empty (e.g. rare query), query TMDB top_rated
  if (candidateMap.size === 0) {
    const popular = await fetchTmdbEndpoint('/movie/top_rated');
    (popular?.results || FALLBACK_MOVIES).slice(0, 6).forEach((raw: any) => {
      const formatted = formatMovieData(raw);
      candidateMap.set(formatted.id, formatted);
    });
  }

  return Array.from(candidateMap.values());
}

export async function generateGeminiRecommendations(
  prompt: string,
  mood?: string,
  userPreferences?: string[],
  language?: string,
  preferredIndustries?: string[]
) {
  const apiKey = process.env.GEMINI_API_KEY;
  const { detectedLanguage, detectedGenreIds } = detectIntent(prompt, mood, language);

  // Retrieve candidate pool of real TMDB movies
  const candidates = await fetchCandidatePool(prompt, detectedLanguage, detectedGenreIds);

  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return getFallbackGeminiRecommendations(prompt, mood, candidates);
  }

  try {
    const ai = new GoogleGenAI({ apiKey });

    const candidateContext = candidates.map((m, idx) =>
      `[Candidate #${idx + 1}] ID: ${m.id} | Title: "${m.title}" | Release: ${m.release_date} | Rating: ${m.vote_average} | Overview: ${m.overview.slice(0, 180)}`
    ).join('\n');

    const systemInstruction = `You are CineAI, an expert film critic and recommendation engine.
Analyze the user's request and select the top 4-6 most relevant movies from the provided candidate list.
CRITICAL: You MUST only choose movies from the candidate list by their exact numeric ID. Never invent fake movies.
Respond ONLY with a valid JSON array of objects. Do NOT wrap in markdown backticks.
Each JSON object MUST contain:
- "movie_id": number (Must match one of the candidate IDs)
- "reason": string (Film critic explanation detailing why this specific film fits the user's prompt)
- "confidence": number (Float between 0.85 and 0.98 based on relevance)
- "mood": string (Atmosphere/vibe tag)
- "genres": array of strings`;

    const userContext = `User Request: "${prompt}"
${mood ? `Desired Mood: ${mood}` : ''}
${detectedLanguage ? `Preferred Language/Region: ${detectedLanguage}` : ''}

Candidate Pool:
${candidateContext}`;

    const geminiCall = ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `${systemInstruction}\n\n${userContext}`,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      }
    });

    const timeoutCall = new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('Gemini API call timed out')), 5000)
    );

    const response = await Promise.race([geminiCall, timeoutCall]);
    const responseText = response.text || '';
    let cleanJson = responseText.trim();
    if (cleanJson.startsWith('```')) {
      cleanJson = cleanJson.replace(/^```[a-z]*\n?/, '').replace(/```$/, '').trim();
    }

    const parsedArray = JSON.parse(cleanJson);
    const recommendationsList = Array.isArray(parsedArray) ? parsedArray : [parsedArray];

    const candidateMap = new Map(candidates.map((c) => [c.id, c]));
    const validatedList = [];

    for (const rec of recommendationsList) {
      const candidateMovie = candidateMap.get(rec.movie_id) || candidates.find((c) => c.title.toLowerCase() === (rec.movie_title || '').toLowerCase());
      if (candidateMovie) {
        validatedList.push({
          movie_title: candidateMovie.title,
          reason: rec.reason || `Critically matched for "${prompt}": ${candidateMovie.overview.slice(0, 140)}...`,
          confidence: Number((rec.confidence || 0.92).toFixed(2)),
          mood: rec.mood || mood || 'Cinematic',
          genres: rec.genres || (candidateMovie.genre_ids || []).map((id: number) => GENRE_MAP[id]).filter(Boolean),
          year_preference: candidateMovie.release_date ? candidateMovie.release_date.split('-')[0] : '2020s',
          movie: candidateMovie,
          movie_id: candidateMovie.id
        });
      }
    }

    if (validatedList.length > 0) {
      return {
        recommendations: validatedList,
        total_count: validatedList.length,
        engine: 'gemini'
      };
    }

    return getFallbackGeminiRecommendations(prompt, mood, candidates);

  } catch (error: any) {
    console.warn('Gemini API unavailable (' + (error.message?.slice(0, 80) || 'error') + '). Routing to TMDB dynamic recommendation fallback.');
    return getFallbackGeminiRecommendations(prompt, mood, candidates);
  }
}

async function getFallbackGeminiRecommendations(
  prompt: string,
  mood?: string,
  candidates: any[] = []
) {
  const selectedCandidates = candidates.slice(0, 4);

  const enrichedList = selectedCandidates.map((movie: any, index: number) => {
    const releaseYear = movie.release_date ? movie.release_date.split('-')[0] : '2020s';
    const genres = (movie.genre_ids || [])
      .map((id: number) => GENRE_MAP[id])
      .filter(Boolean);

    // Natural varied score based on position and rating
    const baseScore = 0.96 - index * 0.03;
    const ratingBonus = movie.vote_average >= 8.0 ? 0.02 : 0;
    const confidence = Number(Math.min(0.98, Math.max(0.82, baseScore + ratingBonus)).toFixed(2));

    let reason = '';
    if (movie.overview && movie.overview.length > 20) {
      reason = `Selected for "${prompt}": ${movie.overview.slice(0, 150).trim()}...`;
    } else {
      reason = `Highly recommended for fans of ${genres.join('/') || 'cinema'} matching your "${prompt}" search.`;
    }

    return {
      movie_title: movie.title,
      reason,
      confidence,
      mood: mood || (genres[0] ? `${genres[0]} Vibe` : 'Cinematic'),
      genres: genres.length > 0 ? genres : ['Drama'],
      year_preference: releaseYear,
      movie,
      movie_id: movie.id
    };
  });

  return {
    recommendations: enrichedList,
    total_count: enrichedList.length,
    engine: 'tmdb-fallback'
  };
}
