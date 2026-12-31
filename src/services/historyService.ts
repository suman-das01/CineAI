import apiClient from './api';
import { toHistoryEntry, type HistoryRecord } from './historyMapper';
import type { SearchHistoryEntry } from '../types';

export const historyService = {
  getHistory: async (): Promise<SearchHistoryEntry[]> => {
    const res = await apiClient.get<HistoryRecord[]>('/history');
    return res.data.map(toHistoryEntry);
  },

  clearHistory: async (): Promise<void> => {
    await apiClient.delete('/history/clear');
  }
};

export default historyService;
