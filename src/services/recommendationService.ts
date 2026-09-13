import apiClient from './api';
import { Movie } from '../types';

export interface AIMatchResult {
  movie_title: string;
  reason: string;
  confidence: number;
  mood?: string;
  genres?: string[];
  year_preference?: string;
  movie: Movie;
  movie_id: number;
}

export interface RecommendationRequest {
  prompt: string;
  mood?: string;
  language?: string;
  preferred_industries?: string[];
  preferred_genres?: string[];
}

export interface RecommendationResponse {
  recommendations: AIMatchResult[];
  total_count: number;
  engine: string;
}

export const recommendationService = {
  getRecommendations: async (req: RecommendationRequest): Promise<RecommendationResponse> => {
    const res = await apiClient.post<RecommendationResponse>('/recommend', req);
    return res.data;
  }
};

export default recommendationService;
