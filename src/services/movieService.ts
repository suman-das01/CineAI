import apiClient from './api';
import { Movie } from '../types';

export interface MoviesListResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export const movieService = {
  getTrending: async (timeWindow: 'day' | 'week' = 'day', page = 1): Promise<MoviesListResponse> => {
    const res = await apiClient.get<MoviesListResponse>('/movies/trending', {
      params: { time_window: timeWindow, page }
    });
    return res.data;
  },

  getTopRated: async (page = 1): Promise<MoviesListResponse> => {
    const res = await apiClient.get<MoviesListResponse>('/movies/top-rated', {
      params: { page }
    });
    return res.data;
  },

  search: async (query: string, page = 1): Promise<MoviesListResponse> => {
    const res = await apiClient.get<MoviesListResponse>('/movies/search', {
      params: { query, page }
    });
    return res.data;
  },

  discover: async (
    filters: {
      genres?: string;
      language?: string;
      region?: string;
      year?: string;
      year_gte?: string;
      year_lte?: string;
      min_rating?: number;
      sort_by?: string;
      page?: number;
      random?: boolean;
    } | string = {},
    sortBy = 'popularity.desc',
    page = 1
  ): Promise<MoviesListResponse> => {
    let params: Record<string, any> = {};
    if (typeof filters === 'string') {
      params = { genres: filters, sort_by: sortBy, page };
    } else {
      params = { ...filters };
    }
    const res = await apiClient.get<MoviesListResponse>('/movies/discover', { params });
    return res.data;
  },

  getRandom: async (
    filters: { genres?: string; language?: string; region?: string; year?: string } = {}
  ): Promise<MoviesListResponse> => {
    const res = await apiClient.get<MoviesListResponse>('/movies/discover', {
      params: { ...filters, random: true }
    });
    return res.data;
  },

  getDetails: async (movieId: number): Promise<Movie> => {
    const res = await apiClient.get<Movie>(`/movies/${movieId}`);
    return res.data;
  },

  getVideos: async (movieId: number) => {
    const res = await apiClient.get<{ id: number; results: any[] }>(`/movies/${movieId}/videos`);
    return res.data.results;
  },

  getCredits: async (movieId: number): Promise<CastMember[]> => {
    const res = await apiClient.get<{ id: number; cast: CastMember[] }>(`/movies/${movieId}/credits`);
    return res.data.cast;
  },

  getProviders: async (movieId: number): Promise<WatchProvider[]> => {
    const res = await apiClient.get<{ id: number; results: any }>(`/movies/${movieId}/providers`);
    const usProviders = res.data.results?.US?.flatrate || [];
    return usProviders;
  }
};

export default movieService;
