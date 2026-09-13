/**
 * CineAI Shared Data Types - Frontend Phase 3
 */

export interface Genre {
  id: number;
  name: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
}

export interface VideoItem {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface StreamingProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string | null;
}

export interface WatchProviders {
  flatrate?: StreamingProvider[];
  buy?: StreamingProvider[];
  rent?: StreamingProvider[];
  link?: string;
}

export interface Movie {
  id: number;
  title: string;
  original_title?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  vote_average: number;
  vote_count: number;
  popularity: number;
  genre_ids?: number[];
  genres?: Genre[];
  runtime?: number;
  tagline?: string;
  status?: string;
  director?: string;
  cast?: CastMember[];
  crew?: CrewMember[];
  videos?: VideoItem[];
  providers?: WatchProviders;
  aiMatchReason?: string;
  aiMatchScore?: number;
  moodTags?: string[];
}

export interface WatchlistItem {
  movie: Movie;
  addedAt: string;
  watched: boolean;
}

export interface SearchHistoryEntry {
  id: string;
  prompt: string;
  mood?: string;
  timestamp: string;
  resultCount: number;
}

export interface UserSettings {
  theme: 'cinematic-dark' | 'midnight-blue' | 'deep-black';
  language: string;
  preferredProviders: string[];
  autoplayTrailers: boolean;
  enableAIExplanations: boolean;
}

export interface UserProfile {
  id: string;
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  preferredGenres: string[];
  favoriteMovies: number[];
  watchlist: number[];
  createdAt: string;
}

export interface IndustryOption {
  id: string;
  name: string;
  language?: string;
  region?: string;
  badge?: string;
}

export interface YearEraOption {
  id: string;
  label: string;
  year?: number;
  yearGte?: string;
  yearLte?: string;
}

export interface DiscoverFilters {
  genres?: string;
  language?: string;
  region?: string;
  year?: string;
  yearGte?: string;
  yearLte?: string;
  minRating?: number;
  sortBy?: string;
  page?: number;
  random?: boolean;
}

export interface AIRecommendationRequest {
  prompt: string;
  mood?: string;
  language?: string;
  preferred_industries?: string[];
  preferred_genres?: string[];
}

export interface AIRecommendationExplanation {
  primaryReason: string;
  matchScore: number;
  matchedGenres: string[];
  moodMatchTags: string[];
  yearPreference?: string;
}

export interface AIRecommendationItem {
  movieTitle: string;
  movieId?: number;
  movieDetails?: Movie;
  explanation: AIRecommendationExplanation;
}

export interface AIRecommendationResponse {
  prompt: string;
  recommendations: AIRecommendationItem[];
  totalCount: number;
  aiEngine: string;
}

export interface MoodChipOption {
  id: string;
  label: string;
  prompt: string;
  genreIds?: number[];
  keyword?: string;
}
