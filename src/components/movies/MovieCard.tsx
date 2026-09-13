import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Bookmark, Heart, Eye, Sparkles, Clock } from 'lucide-react';
import { Movie } from '../../types';
import { useApp } from '../../context/AppContext';
import Badge from '../ui/Badge';

interface MovieCardProps {
  movie: Movie;
  showAiMatch?: boolean;
}

export const MovieCard: React.FC<MovieCardProps> = React.memo(({ movie, showAiMatch = true }) => {
  const navigate = useNavigate();
  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite, setQuickViewMovie } = useApp();

  const isSaved = isInWatchlist(movie.id);
  const isFav = isFavorite(movie.id);

  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const matchScore = movie.aiMatchScore || 95;

  const formatRuntime = (mins?: number) => {
    if (!mins) return null;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  const handleCardClick = () => {
    navigate(`/movie/${movie.id}`);
  };

  return (
    <motion.div
      whileHover={{ y: -6, scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className="group relative flex flex-col bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl overflow-hidden shadow-xl hover:shadow-2xl hover:shadow-amber-500/10 transition-all duration-300"
    >
      {/* Poster Image Container */}
      <div className="relative aspect-[2/3] w-full bg-slate-950 overflow-hidden cursor-pointer" onClick={handleCardClick}>
        <img
          src={movie.poster_path || 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=800&auto=format&fit=crop'}
          alt={movie.title}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

        {/* Top Badges */}
        <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 z-10">
          {/* AI Match Badge (only when aiMatchScore exists) */}
          {showAiMatch && movie.aiMatchScore ? (
            <div className="flex items-center space-x-1 px-2 py-0.5 bg-slate-950/80 border border-amber-500/40 text-amber-400 rounded-lg text-xs font-bold backdrop-blur-md shadow-md">
              <Sparkles className="w-3 h-3 animate-pulse" />
              <span>{movie.aiMatchScore}% Match</span>
            </div>
          ) : null}

          {/* Action Quick Buttons Overlay */}
          <div className="flex items-center space-x-1 ml-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleWatchlist(movie);
              }}
              title={isSaved ? 'Remove from Watchlist' : 'Add to Watchlist'}
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-all cursor-pointer ${
                isSaved
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-700/80'
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-slate-950' : ''}`} />
            </button>

            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(movie);
              }}
              title={isFav ? 'Remove from Favorites' : 'Add to Favorites'}
              className={`p-1.5 rounded-lg border backdrop-blur-md transition-all cursor-pointer ${
                isFav
                  ? 'bg-rose-600 text-white border-rose-500'
                  : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-rose-400 border-slate-700/80'
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-white' : ''}`} />
            </button>
          </div>
        </div>

        {/* Quick Details Hover Trigger Button */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-slate-950/40 backdrop-blur-xs p-4 pointer-events-none group-hover:pointer-events-auto">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewMovie(movie);
            }}
            className="px-3.5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs rounded-xl shadow-xl flex items-center space-x-1.5 transition-transform hover:scale-105 cursor-pointer"
          >
            <Eye className="w-4 h-4" />
            <span>Quick Details</span>
          </button>
        </div>

        {/* Rating Badge Bottom Left */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center space-x-1 px-2 py-1 bg-slate-950/90 border border-slate-800 rounded-lg text-xs font-semibold text-amber-400 backdrop-blur-md">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{movie.vote_average.toFixed(1)}</span>
        </div>
      </div>

      {/* Info Content Container */}
      <div className="flex flex-col flex-1 p-3.5 cursor-pointer" onClick={handleCardClick}>
        <h4 className="font-bold text-sm text-slate-100 group-hover:text-amber-400 transition-colors line-clamp-1 mb-1">
          {movie.title}
        </h4>

        {/* Meta Info Line */}
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>{releaseYear}</span>
          {movie.runtime ? (
            <span className="flex items-center space-x-1 text-slate-400">
              <Clock className="w-3 h-3 text-slate-500" />
              <span>{formatRuntime(movie.runtime)}</span>
            </span>
          ) : null}
        </div>

        {/* Genre Pills */}
        <div className="flex flex-wrap gap-1 mt-auto">
          {movie.genres?.slice(0, 2).map((g) => (
            <Badge key={g.id} variant="slate" size="sm">
              {g.name}
            </Badge>
          )) ||
            movie.genre_ids?.slice(0, 2).map((id) => (
              <Badge key={id} variant="slate" size="sm">
                Genre
              </Badge>
            ))}
        </div>
      </div>
    </motion.div>
  );
});

export default MovieCard;
