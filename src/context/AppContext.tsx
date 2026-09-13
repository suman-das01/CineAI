import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Movie, WatchlistItem, SearchHistoryEntry, UserSettings, UserProfile } from '../types';
import watchlistService from '../services/watchlistService';
import userService from '../services/userService';
import historyService from '../services/historyService';
import movieService from '../services/movieService';
import toast from 'react-hot-toast';

interface AppContextType {
  watchlist: WatchlistItem[];
  favorites: number[];
  searchHistory: SearchHistoryEntry[];
  userProfile: UserProfile;
  settings: UserSettings;
  quickViewMovie: Movie | null;
  isAIMatchOpen: boolean;
  activeSearchQuery: string;
  favoriteMoviesMap: Map<number, Movie>;
  // Actions
  toggleWatchlist: (movie: Movie) => Promise<void>;
  toggleWatched: (movieId: number) => Promise<void>;
  toggleFavorite: (movie: Movie) => Promise<void>;
  isInWatchlist: (movieId: number) => boolean;
  isFavorite: (movieId: number) => boolean;
  isWatched: (movieId: number) => boolean;
  addSearchHistory: (prompt: string, mood?: string, count?: number) => void;
  clearSearchHistory: () => Promise<void>;
  updateSettings: (newSettings: Partial<UserSettings>) => void;
  updateProfile: (newProfile: Partial<UserProfile>) => Promise<void>;
  setQuickViewMovie: (movie: Movie | null) => void;
  setIsAIMatchOpen: (open: boolean) => void;
  setActiveSearchQuery: (query: string) => void;
  getMovieById: (id: number) => Movie | undefined;
  cacheMovie: (movie: Movie) => void;
}

const DEFAULT_SETTINGS: UserSettings = {
  theme: 'cinematic-dark',
  language: 'English (US)',
  preferredProviders: ['Netflix', 'HBO Max', 'Prime Video', 'Apple TV'],
  autoplayTrailers: true,
  enableAIExplanations: true
};

const DEFAULT_PROFILE: UserProfile = {
  id: '',
  clerkId: '',
  email: '',
  preferredGenres: [],
  favoriteMovies: [],
  watchlist: [],
  createdAt: ''
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [watchlist, setWatchlist] = useState<WatchlistItem[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryEntry[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(DEFAULT_PROFILE);
  const [movieCache, setMovieCache] = useState<Map<number, Movie>>(new Map());

  const [settings, setSettings] = useState<UserSettings>(() => {
    const local = localStorage.getItem('cineai_settings');
    if (local) {
      try { return JSON.parse(local); } catch { /* ignore */ }
    }
    return DEFAULT_SETTINGS;
  });

  const [quickViewMovie, setQuickViewMovie] = useState<Movie | null>(null);
  const [isAIMatchOpen, setIsAIMatchOpen] = useState<boolean>(false);
  const [activeSearchQuery, setActiveSearchQuery] = useState<string>('');

  const cacheMovie = useCallback((movie: Movie) => {
    setMovieCache((prev) => {
      const next = new Map(prev);
      next.set(movie.id, movie);
      return next;
    });
  }, []);

  // Fetch live backend data on initial load
  useEffect(() => {
    const loadBackendData = async () => {
      try {
        const [wList, prof, hist] = await Promise.all([
          watchlistService.getWatchlist().catch(() => []),
          userService.getProfile().catch(() => DEFAULT_PROFILE),
          historyService.getHistory().catch(() => [])
        ]);

        if (wList && wList.length > 0) {
          setWatchlist(wList);
          wList.forEach((item) => cacheMovie(item.movie));
        }

        if (prof) {
          setUserProfile(prof);
          if (prof.favoriteMovies) {
            setFavorites(prof.favoriteMovies);
          }
        }

        if (hist) {
          setSearchHistory(hist);
        }
      } catch (err) {
        console.error('Error initializing backend context data:', err);
      }
    };

    loadBackendData();
  }, [cacheMovie]);

  // Persist local settings
  useEffect(() => {
    localStorage.setItem('cineai_settings', JSON.stringify(settings));
  }, [settings]);

  const toggleWatchlist = async (movie: Movie) => {
    cacheMovie(movie);
    const exists = watchlist.some((item) => item.movie.id === movie.id);

    if (exists) {
      setWatchlist((prev) => prev.filter((item) => item.movie.id !== movie.id));
      toast.success(`Removed "${movie.title}" from Watchlist`);
      try {
        await watchlistService.removeFromWatchlist(movie.id);
      } catch { /* soft fallback */ }
    } else {
      const newItem: WatchlistItem = { movie, addedAt: new Date().toISOString(), watched: false };
      setWatchlist((prev) => [newItem, ...prev]);
      toast.success(`Added "${movie.title}" to Watchlist`);
      try {
        await watchlistService.addToWatchlist(movie);
      } catch { /* soft fallback */ }
    }
  };

  const toggleWatched = async (movieId: number) => {
    setWatchlist((prev) =>
      prev.map((item) => {
        if (item.movie.id === movieId) {
          const nextWatched = !item.watched;
          toast.success(nextWatched ? `Marked "${item.movie.title}" as Watched` : `Marked "${item.movie.title}" as Unwatched`);
          watchlistService.addToWatchlist(item.movie, nextWatched).catch(() => {});
          return { ...item, watched: nextWatched };
        }
        return item;
      })
    );
  };

  const toggleFavorite = async (movie: Movie) => {
    cacheMovie(movie);
    const exists = favorites.includes(movie.id);

    if (exists) {
      setFavorites((prev) => prev.filter((id) => id !== movie.id));
      toast.success(`Removed "${movie.title}" from Favorites`);
      try {
        await userService.removeFavorite(movie.id);
      } catch { /* soft fallback */ }
    } else {
      setFavorites((prev) => [movie.id, ...prev]);
      toast.success(`Added "${movie.title}" to Favorites`);
      try {
        await userService.addFavorite(movie.id);
      } catch { /* soft fallback */ }
    }
  };

  const isInWatchlist = (movieId: number) => watchlist.some((item) => item.movie.id === movieId);
  const isFavorite = (movieId: number) => favorites.includes(movieId);
  const isWatched = (movieId: number) => watchlist.some((item) => item.movie.id === movieId && item.watched);

  const addSearchHistory = (prompt: string, mood?: string, count: number = 4) => {
    const entry: SearchHistoryEntry = {
      id: `h_${Date.now()}`,
      prompt,
      mood,
      timestamp: new Date().toISOString(),
      resultCount: count
    };
    setSearchHistory((prev) => [entry, ...prev.slice(0, 19)]);
  };

  const clearSearchHistory = async () => {
    setSearchHistory([]);
    toast.success('Search history cleared');
    try {
      await historyService.clearHistory();
    } catch { /* soft fallback */ }
  };

  const updateSettings = (newSettings: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    toast.success('Settings updated');
  };

  const updateProfile = async (newProfile: Partial<UserProfile>) => {
    setUserProfile((prev) => ({ ...prev, ...newProfile }));
    if (newProfile.preferredGenres) {
      try {
        await userService.updatePreferences(newProfile.preferredGenres);
      } catch { /* soft fallback */ }
    }
    toast.success('Profile updated successfully');
  };

  const getMovieById = (id: number): Movie | undefined => {
    if (movieCache.has(id)) return movieCache.get(id);
    const foundWatchlist = watchlist.find((w) => w.movie.id === id);
    if (foundWatchlist) return foundWatchlist.movie;
    return undefined;
  };

  return (
    <AppContext.Provider
      value={{
        watchlist,
        favorites,
        searchHistory,
        userProfile,
        settings,
        quickViewMovie,
        isAIMatchOpen,
        activeSearchQuery,
        favoriteMoviesMap: movieCache,
        toggleWatchlist,
        toggleWatched,
        toggleFavorite,
        isInWatchlist,
        isFavorite,
        isWatched,
        addSearchHistory,
        clearSearchHistory,
        updateSettings,
        updateProfile,
        setQuickViewMovie,
        setIsAIMatchOpen,
        setActiveSearchQuery,
        getMovieById,
        cacheMovie
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
