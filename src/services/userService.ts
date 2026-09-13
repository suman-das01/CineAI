import apiClient from './api';
import { UserProfile } from '../types';

export const userService = {
  getProfile: async (): Promise<UserProfile> => {
    const res = await apiClient.get<any>('/user/profile');
    const data = res.data;
    return {
      id: data.clerk_id || 'usr_cineai',
      clerkId: data.clerk_id,
      email: data.email,
      firstName: data.first_name,
      lastName: data.last_name,
      avatarUrl: data.avatar_url,
      preferredGenres: data.preferred_genres || [],
      favoriteMovies: data.favorite_movies || data.favoriteMovies || [],
      watchlist: [],
      createdAt: data.created_at
    };
  },

  updatePreferences: async (preferredGenres: string[]): Promise<void> => {
    await apiClient.put('/user/preferences', { preferred_genres: preferredGenres });
  },

  addFavorite: async (movieId: number): Promise<void> => {
    await apiClient.post('/user/favorites', { movie_id: movieId });
  },

  removeFavorite: async (movieId: number): Promise<void> => {
    await apiClient.delete(`/user/favorites/${movieId}`);
  }
};

export default userService;
