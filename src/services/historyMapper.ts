import type { SearchHistoryEntry } from '../types';

export interface HistoryRecord {
  _id?: string;
  id?: string;
  prompt: string;
  mood?: string;
  timestamp: string;
  recommendedMovieIds?: unknown[] | null;
}

export function toHistoryEntry(row: HistoryRecord, index: number): SearchHistoryEntry {
  return {
    id: row._id || row.id || `h_${row.timestamp}_${index}`,
    prompt: row.prompt,
    mood: row.mood,
    timestamp: row.timestamp,
    resultCount: row.recommendedMovieIds?.length ?? 0
  };
}
