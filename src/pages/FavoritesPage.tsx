import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Heart } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import MovieCard from '../components/movies/MovieCard';
import EmptyState from '../components/ui/EmptyState';
import movieService from '../services/movieService';
import { Movie } from '../types';

export const FavoritesPage: React.FC = () => {
  const navigate = useNavigate();
  const { favorites, getMovieById, cacheMovie } = useApp();
  const [moviesList, setMoviesList] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const resolveFavorites = async () => {
      setIsLoading(true);
      const resolved: Movie[] = [];

      for (const id of favorites) {
        let cached = getMovieById(id);
        if (!cached) {
          try {
            cached = await movieService.getDetails(id);
            if (cached) cacheMovie(cached);
          } catch { /* ignore */ }
        }
        if (cached) resolved.push(cached);
      }

      if (isMounted) {
        setMoviesList(resolved);
        setIsLoading(false);
      }
    };

    resolveFavorites();
    return () => { isMounted = false; };
  }, [favorites, getMovieById, cacheMovie]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <div className="flex items-center space-x-2 text-rose-500">
          <Heart className="w-6 h-6 fill-rose-500" />
          <h1 className="text-3xl font-extrabold text-slate-100">Favorite Movies</h1>
        </div>
        <p className="text-xs text-slate-400 mt-1">
          Your personal hall of fame for top-rated films and timeless cinematic achievements.
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
        </div>
      ) : moviesList.length === 0 ? (
        <EmptyState
          icon="heart"
          title="No Favorite Movies Yet"
          description="Click the heart icon on any movie poster to add it to your personal hall of fame!"
          actionLabel="Discover Top Movies"
          onAction={() => navigate('/search')}
        />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
          {moviesList.map((movie) => (
            <div key={movie.id} className="relative group">
              <MovieCard movie={movie} />
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default FavoritesPage;
