import apiClient from './api';
import { SearchHistoryEntry } from '../types';

export const historyService = {
  getHistory: async (): Promise<SearchHistoryEntry[]> => {
    const res = await apiClient.get<any[]>('/history');
    return res.data.map((h: any) => ({
      id: h._id || `h_${Date.now()}`,
      prompt: h.prompt,
      mood: h.mood,
      timestamp: h.timestamp,
      resultCount: h.recommendedMovieIds?.length || 4
    }));
  },

  clearHistory: async (): Promise<void> => {
    await apiClient.delete('/history/clear');
  }
};

export default historyService;
