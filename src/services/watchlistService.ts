import apiClient from './api';
import { WatchlistItem, Movie } from '../types';

export const watchlistService = {
  getWatchlist: async (): Promise<WatchlistItem[]> => {
    const res = await apiClient.get<WatchlistItem[]>('/watchlist');
    return res.data;
  },

  addToWatchlist: async (movie: Movie, watched = false): Promise<WatchlistItem> => {
    const res = await apiClient.post<WatchlistItem>('/watchlist', { movie, watched });
    return res.data;
  },

  removeFromWatchlist: async (movieId: number): Promise<void> => {
    await apiClient.delete(`/watchlist/${movieId}`);
  },

  checkInWatchlist: async (movieId: number): Promise<boolean> => {
    const res = await apiClient.get<{ in_watchlist: boolean }>(`/watchlist/check/${movieId}`);
    return res.data.in_watchlist;
  }
};

export default watchlistService;
