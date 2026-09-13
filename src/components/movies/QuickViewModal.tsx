import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Clock, Sparkles, Bookmark, Heart, ExternalLink, Play } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { useApp } from '../../context/AppContext';

export const QuickViewModal: React.FC = () => {
  const navigate = useNavigate();
  const { quickViewMovie, setQuickViewMovie, isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite } = useApp();

  if (!quickViewMovie) return null;

  const isSaved = isInWatchlist(quickViewMovie.id);
  const isFav = isFavorite(quickViewMovie.id);

  const releaseYear = quickViewMovie.release_date
    ? new Date(quickViewMovie.release_date).getFullYear()
    : 'N/A';

  const formatRuntime = (mins?: number) => {
    if (!mins) return 'N/A';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  const handleFullDetails = () => {
    const id = quickViewMovie.id;
    setQuickViewMovie(null);
    navigate(`/movie/${id}`);
  };

  return (
    <Modal
      isOpen={!!quickViewMovie}
      onClose={() => setQuickViewMovie(null)}
      maxWidth="3xl"
      showCloseButton={true}
    >
      <div className="relative -m-6 flex flex-col overflow-hidden bg-slate-900 rounded-2xl">
        {/* Header Backdrop */}
        <div className="relative h-48 sm:h-64 w-full bg-slate-950 overflow-hidden">
          <img
            src={
              quickViewMovie.backdrop_path ||
              quickViewMovie.poster_path ||
              'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1600&auto=format&fit=crop'
            }
            alt={quickViewMovie.title}
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

          {/* AI Match Overlay Badge */}
          <div className="absolute top-4 left-4 flex items-center space-x-1.5 px-3 py-1 bg-slate-950/80 border border-amber-500/50 text-amber-400 rounded-xl text-xs font-bold backdrop-blur-md shadow-lg">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>{quickViewMovie.aiMatchScore || 96}% AI Vibe Match</span>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-6 sm:p-8 -mt-16 sm:-mt-20 relative z-10 flex flex-col sm:flex-row gap-6">
          {/* Poster */}
          <div className="shrink-0 w-32 sm:w-44 aspect-[2/3] rounded-xl overflow-hidden border-2 border-slate-700/80 shadow-2xl bg-slate-950 mx-auto sm:mx-0">
            <img
              src={quickViewMovie.poster_path || ''}
              alt={quickViewMovie.title}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Movie Details info */}
          <div className="flex-1 flex flex-col">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
              {quickViewMovie.title}
            </h2>

            {/* Subtitle / Meta Bar */}
            <div className="flex flex-wrap items-center gap-3 my-2 text-xs text-slate-300 font-medium">
              <span className="flex items-center space-x-1 text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2 py-0.5 rounded-md">
                <Star className="w-3.5 h-3.5 fill-amber-400" />
                <span>{quickViewMovie.vote_average.toFixed(1)}</span>
              </span>
              <span>{releaseYear}</span>
              <span className="flex items-center space-x-1 text-slate-400">
                <Clock className="w-3.5 h-3.5" />
                <span>{formatRuntime(quickViewMovie.runtime)}</span>
              </span>
              {quickViewMovie.director && (
                <span className="text-slate-400">Dir. {quickViewMovie.director}</span>
              )}
            </div>

            {/* Genre Pills */}
            <div className="flex flex-wrap gap-1.5 my-2">
              {quickViewMovie.genres?.map((g) => (
                <Badge key={g.id} variant="amber" size="sm">
                  {g.name}
                </Badge>
              ))}
            </div>

            {/* AI Explanation Box */}
            {quickViewMovie.aiMatchReason && (
              <div className="my-3 p-3 bg-amber-500/10 border border-amber-500/25 rounded-xl text-xs text-amber-200/90 leading-relaxed flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold text-amber-300">Why Gemini Recommended This: </span>
                  {quickViewMovie.aiMatchReason}
                </div>
              </div>
            )}

            {/* Synopsis Overview */}
            <p className="text-sm text-slate-300 leading-relaxed my-2 line-clamp-3">
              {quickViewMovie.overview}
            </p>

            {/* Action Buttons */}
            <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                icon={<ExternalLink className="w-4 h-4" />}
                onClick={handleFullDetails}
              >
                Full Details Page
              </Button>

              <Button
                variant={isSaved ? 'amber' : 'secondary'}
                size="md"
                icon={<Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-400' : ''}`} />}
                onClick={() => toggleWatchlist(quickViewMovie)}
              >
                {isSaved ? 'In Watchlist' : 'Watchlist'}
              </Button>

              <Button
                variant={isFav ? 'danger' : 'outline'}
                size="md"
                icon={<Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />}
                onClick={() => toggleFavorite(quickViewMovie)}
              >
                {isFav ? 'Favorited' : 'Favorite'}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default QuickViewModal;
