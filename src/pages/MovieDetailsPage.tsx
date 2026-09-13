import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Star, Clock, Sparkles, Bookmark, Heart, Share2, Play, ArrowLeft, Tv, Users, Award } from 'lucide-react';
import { useApp } from '../context/AppContext';
import MovieCarousel from '../components/movies/MovieCarousel';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import ErrorState from '../components/ui/ErrorState';
import movieService, { CastMember, WatchProvider } from '../services/movieService';
import { Movie } from '../types';
import toast from 'react-hot-toast';

export const MovieDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isInWatchlist, isFavorite, toggleWatchlist, toggleFavorite, getMovieById, cacheMovie } = useApp();

  const movieId = Number(id);
  const cached = getMovieById(movieId);

  const [movie, setMovie] = useState<Movie | null>(cached || null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [providers, setProviders] = useState<WatchProvider[]>([]);
  const [videos, setVideos] = useState<any[]>([]);
  const [recommendations, setRecommendations] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(!cached);
  const [hasLoadError, setHasLoadError] = useState(!Number.isInteger(movieId) || movieId <= 0);
  const [isTrailerOpen, setIsTrailerOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;
    if (!Number.isInteger(movieId) || movieId <= 0) return;

    const loadDetails = async () => {
      setIsLoading(true);
      try {
        const [movieData, castData, providerData, videoData, similarData] = await Promise.all([
          movieService.getDetails(movieId).catch(() => cached || null),
          movieService.getCredits(movieId).catch(() => []),
          movieService.getProviders(movieId).catch(() => []),
          movieService.getVideos(movieId).catch(() => []),
          movieService.discover(undefined, 'popularity.desc', 1).catch(() => ({ results: [] }))
        ]);

        if (isMounted) {
          if (movieData) {
            setMovie(movieData);
            cacheMovie(movieData);
            setHasLoadError(false);
          } else {
            setHasLoadError(true);
          }
          setCast(castData);
          setProviders(providerData);
          setVideos(videoData);
          setRecommendations((similarData.results || []).filter((m: Movie) => m.id !== movieId));
        }
      } catch (err) {
        console.error('Error fetching movie details:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadDetails();
    return () => { isMounted = false; };
  }, [movieId, cacheMovie]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-4 text-center">
        <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
        <p className="text-slate-400 font-medium text-sm">Loading cinematic details from TMDB & CineAI...</p>
      </div>
    );
  }

  if (!movie || hasLoadError) {
    return <ErrorState title="Movie unavailable" message="This movie could not be found or its details are currently unavailable." />;
  }

  const isSaved = isInWatchlist(movie.id);
  const isFav = isFavorite(movie.id);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';

  const formatRuntime = (mins?: number) => {
    if (!mins) return 'N/A';
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h}h ${m}m`;
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Movie link copied to clipboard!');
    }
  };

  const trailerKey = videos.find((v) => v.type === 'Trailer' && v.key)?.key || videos.find((v) => v.key)?.key;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-10 pb-16"
    >
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center space-x-2 text-xs font-bold text-slate-400 hover:text-amber-400 transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Discovery</span>
      </button>

      {/* Hero Backdrop Banner */}
      <div className="relative w-full rounded-3xl overflow-hidden bg-slate-950 border border-slate-800 shadow-2xl min-h-[480px] md:min-h-[560px] flex items-end">
        <div className="absolute inset-0 z-0">
          <img
            src={movie.backdrop_path || movie.poster_path || ''}
            alt={movie.title}
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/70 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/80 to-transparent" />
        </div>

        {/* Hero Content Grid */}
        <div className="relative z-10 p-6 sm:p-10 md:p-12 w-full flex flex-col md:flex-row gap-8 items-start md:items-end">
          <div className="shrink-0 w-36 sm:w-52 md:w-64 aspect-[2/3] rounded-2xl overflow-hidden border-2 border-slate-700/80 shadow-2xl bg-slate-950">
            <img src={movie.poster_path || ''} alt={movie.title} className="w-full h-full object-cover" />
          </div>

          <div className="flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="amber" size="md" icon={<Sparkles className="w-3.5 h-3.5" />}>
                96% AI Vibe Match
              </Badge>
              {movie.status && <Badge variant="slate" size="md">{movie.status}</Badge>}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight leading-tight">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="text-sm sm:text-base italic text-amber-300/80 font-serif">"{movie.tagline}"</p>
            )}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 font-medium">
              <span className="flex items-center space-x-1.5 text-amber-400 font-bold bg-amber-500/10 border border-amber-500/30 px-3 py-1 rounded-xl">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{movie.vote_average.toFixed(1)}</span>
                <span className="text-slate-400 font-normal">({movie.vote_count.toLocaleString()} votes)</span>
              </span>

              <span>{releaseYear}</span>

              <span className="flex items-center space-x-1.5 text-slate-400">
                <Clock className="w-4 h-4" />
                <span>{formatRuntime(movie.runtime)}</span>
              </span>
            </div>

            {/* Action Toolbar */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              {trailerKey && (
                <Button
                  variant="primary"
                  size="md"
                  icon={<Play className="w-4 h-4 fill-slate-950" />}
                  onClick={() => setIsTrailerOpen(true)}
                >
                  Watch Trailer
                </Button>
              )}

              <Button
                variant={isSaved ? 'amber' : 'secondary'}
                size="md"
                icon={<Bookmark className={`w-4 h-4 ${isSaved ? 'fill-amber-400' : ''}`} />}
                onClick={() => toggleWatchlist(movie)}
              >
                {isSaved ? 'Saved in Watchlist' : 'Add to Watchlist'}
              </Button>

              <Button
                variant={isFav ? 'danger' : 'outline'}
                size="md"
                icon={<Heart className={`w-4 h-4 ${isFav ? 'fill-white' : ''}`} />}
                onClick={() => toggleFavorite(movie)}
              >
                {isFav ? 'Favorited' : 'Favorite'}
              </Button>

              <Button
                variant="ghost"
                size="md"
                icon={<Share2 className="w-4 h-4" />}
                onClick={handleShare}
              >
                Share
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8 space-y-3">
            <h3 className="text-xl font-extrabold text-slate-100">Overview</h3>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              {movie.overview}
            </p>
          </div>

          {cast && cast.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Users className="w-5 h-5 text-amber-400" />
                <h3 className="text-xl font-extrabold text-slate-100">Top Cast</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {cast.slice(0, 8).map((actor) => (
                  <div key={actor.id} className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl flex flex-col items-center text-center space-y-2">
                    <img
                      src={actor.profile_path || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop'}
                      alt={actor.name}
                      className="w-16 h-16 rounded-full object-cover border border-slate-700"
                    />
                    <div>
                      <h4 className="font-bold text-slate-200 text-xs">{actor.name}</h4>
                      <p className="text-[11px] text-slate-400">{actor.character}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
            <div className="flex items-center space-x-2 text-amber-400">
              <Tv className="w-5 h-5" />
              <h3 className="text-lg font-bold text-slate-100">Where to Watch</h3>
            </div>

            <div className="space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                  Stream On
                </span>
                <div className="flex flex-wrap gap-2">
                  {providers.length > 0 ? (
                    providers.map((p) => (
                      <Badge key={p.provider_id} variant="amber" size="md">
                        {p.provider_name}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">No provider data available.</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-3">
            <div className="flex items-center space-x-2 text-amber-400">
              <Award className="w-5 h-5" />
              <h3 className="text-lg font-bold text-slate-100">Film Information</h3>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Release Date</span>
                <span className="text-slate-200 font-semibold">{movie.release_date || 'N/A'}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-800">
                <span className="text-slate-400">Rating</span>
                <span className="text-slate-200 font-semibold">{movie.vote_average.toFixed(1)} / 10</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <MovieCarousel
        title="More Like This"
        subtitle="Similar atmospheric films discovered via TMDB"
        movies={recommendations}
      />

      <Modal isOpen={isTrailerOpen} onClose={() => setIsTrailerOpen(false)} maxWidth="4xl" title={`${movie.title} - Official Trailer`}>
        <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
            title={movie.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      </Modal>
    </motion.div>
  );
};

export default MovieDetailsPage;
