import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { Bookmark, Star, Sparkles, Clock, Info } from 'lucide-react';
import { MOOD_CHIPS } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import SearchBar from '../search/SearchBar';
import MoodChip from '../search/MoodChip';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Movie } from '../../types';

interface HeroProps {
  featuredMovie?: Movie;
}

export const Hero: React.FC<HeroProps> = ({ featuredMovie }) => {
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist, setQuickViewMovie } = useApp();

  const fallbackFeatured: Movie = {
    id: 157336,
    title: 'Interstellar',
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel.',
    poster_path: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop',
    release_date: '2014-11-05',
    vote_average: 8.4,
    vote_count: 34000,
    popularity: 140.5,
    genre_ids: [12, 18, 878]
  };

  const featured = featuredMovie || fallbackFeatured;
  const isSaved = isInWatchlist(featured.id);

  const releaseYear = featured.release_date
    ? new Date(featured.release_date).getFullYear()
    : 'N/A';

  const formatRuntime = (mins?: number) => {
    if (!mins) return null;
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl my-4">
      {/* Background Image Carousel with Gradient Fade */}
      <AnimatePresence mode="wait">
        <motion.div
          key={featured.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0 z-0"
        >
          <img
            src={featured.backdrop_path || featured.poster_path || ''}
            alt={featured.title}
            className="w-full h-full object-cover object-center opacity-45"
          />
          {/* Multi-layer gradient mask for deep cinematic look */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Hero Content Container */}
      <div className="relative z-10 px-6 py-12 sm:px-10 sm:py-16 md:py-20 lg:py-24 max-w-4xl space-y-6">
        {/* Top AI Spotlight Tag */}
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="amber" size="md" icon={<Sparkles className="w-3.5 h-3.5 animate-pulse" />}>
            AI Spotlight Pick • {featured.aiMatchScore || 98}% Match
          </Badge>
        </div>

        {/* Movie Title */}
        <AnimatePresence mode="wait">
          <motion.div
            key={featured.id}
            initial={{ y: 15, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-3"
          >
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-100 tracking-tight leading-none drop-shadow-lg">
              {featured.title}
            </h1>

            {/* Meta Row */}
            <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-300 font-medium">
              <span className="flex items-center space-x-1 text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 rounded-lg backdrop-blur-md">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{featured.vote_average.toFixed(1)}</span>
              </span>
              <span>{releaseYear}</span>
              {featured.runtime && (
                <span className="flex items-center space-x-1 text-slate-400">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{formatRuntime(featured.runtime)}</span>
                </span>
              )}
              {featured.director && (
                <span className="text-slate-400">Directed by {featured.director}</span>
              )}
            </div>

            {/* AI Match Reasoning Banner */}
            {featured.aiMatchReason && (
              <div className="p-3 bg-slate-900/80 border border-amber-500/30 rounded-2xl backdrop-blur-md max-w-2xl text-xs text-amber-200/90 leading-relaxed flex items-start space-x-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <p>
                  <strong className="text-amber-300">Why You'll Love It: </strong>
                  {featured.aiMatchReason}
                </p>
              </div>
            )}

            {/* Overview */}
            <p className="text-sm sm:text-base text-slate-300 line-clamp-2 md:line-clamp-3 max-w-2xl leading-relaxed">
              {featured.overview}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="primary"
            size="lg"
            icon={<Info className="w-5 h-5" />}
            onClick={() => navigate(`/movie/${featured.id}`)}
          >
            Explore Movie
          </Button>

          <Button
            variant={isSaved ? 'amber' : 'secondary'}
            size="lg"
            icon={<Bookmark className={`w-5 h-5 ${isSaved ? 'fill-amber-400' : ''}`} />}
            onClick={() => toggleWatchlist(featured)}
          >
            {isSaved ? 'In Watchlist' : 'Add to Watchlist'}
          </Button>

          <Button
            variant="outline"
            size="lg"
            icon={<Sparkles className="w-4 h-4 text-amber-400" />}
            onClick={() => setQuickViewMovie(featured)}
          >
            Quick View
          </Button>
        </div>

        {/* Large Natural Language Search Bar Embedded */}
        <div className="pt-8 space-y-3">
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-amber-400">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>AI Natural Language Search</span>
          </div>

          <SearchBar />

          {/* Quick Mood Chips */}
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pt-1">
            <span className="text-xs font-medium text-slate-400 shrink-0 mr-1">Quick Moods:</span>
            {MOOD_CHIPS.slice(0, 5).map((chip) => (
              <MoodChip
                key={chip.id}
                label={chip.label}
                onClick={() => navigate(`/search?q=${encodeURIComponent(chip.keyword || chip.id)}`)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Hero;
