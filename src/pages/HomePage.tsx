import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Sparkles, TrendingUp, Award, Film, Tv } from 'lucide-react';
import Hero from '../components/home/Hero';
import MovieCarousel from '../components/movies/MovieCarousel';
import MovieGrid from '../components/movies/MovieGrid';
import movieService from '../services/movieService';
import recommendationService from '../services/recommendationService';
import { Movie } from '../types';
import Badge from '../components/ui/Badge';
import { useApp } from '../context/AppContext';

export const HomePage: React.FC = () => {
  const { cacheMovie } = useApp();
  const [isLoading, setIsLoading] = useState(true);
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [topRatedMovies, setTopRatedMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [aiPickMovies, setAiPickMovies] = useState<Movie[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setIsLoading(true);
      try {
        const [trendingData, topRatedData, popularData, aiData] = await Promise.all([
          movieService.getTrending('day', 1).catch(() => ({ results: [] })),
          movieService.getTopRated(1).catch(() => ({ results: [] })),
          movieService.discover(undefined, 'popularity.desc', 1).catch(() => ({ results: [] })),
          recommendationService.getRecommendations({ prompt: 'Popular atmospheric cinematic masterpieces' }).catch(() => ({ recommendations: [] }))
        ]);

        if (isMounted) {
          const tMovies = trendingData.results || [];
          const topMovies = topRatedData.results || [];
          const popMovies = popularData.results || [];
          const aiRecs = (aiData.recommendations || []).map((r: any) => r.movie).filter(Boolean);

          setTrendingMovies(tMovies);
          setTopRatedMovies(topMovies);
          setPopularMovies(popMovies);
          setAiPickMovies(aiRecs.length > 0 ? aiRecs : tMovies.slice(0, 6));

          // Cache all movies in app context
          [...tMovies, ...topMovies, ...popMovies, ...aiRecs].forEach((m) => cacheMovie(m));
        }
      } catch (err) {
        console.error('Error fetching Home page movies:', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadData();
    return () => { isMounted = false; };
  }, [cacheMovie]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="space-y-10 pb-12"
    >
      {/* Hero Spotlight Header */}
      <Hero featuredMovie={trendingMovies[0]} />

      {/* AI Recommended Picks Carousel */}
      <MovieCarousel
        title="AI Recommended For You"
        subtitle="Custom curated based on prompt reasoning for mind-bending sci-fi & atmospheric dramas"
        movies={aiPickMovies}
        isLoading={isLoading}
        icon={<Sparkles className="w-6 h-6 text-amber-400 animate-pulse" />}
      />

      {/* Trending Movies Carousel */}
      <MovieCarousel
        title="Trending Today"
        subtitle="Most searched and discussed films across the global cinephile community"
        movies={trendingMovies}
        isLoading={isLoading}
        icon={<TrendingUp className="w-6 h-6 text-amber-400" />}
      />

      {/* Top Rated Cinema Classics */}
      <MovieCarousel
        title="Top Rated Classics"
        subtitle="Highest critically acclaimed cinematic masterpieces"
        movies={topRatedMovies}
        isLoading={isLoading}
        icon={<Award className="w-6 h-6 text-amber-400" />}
      />

      {/* Popular Movies Grid Section */}
      <div className="space-y-4 pt-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2">
              <Film className="w-6 h-6 text-amber-400" />
              <h3 className="text-xl md:text-2xl font-extrabold text-slate-100">
                Popular Movies
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Explore popular blockbusters and indie gems</p>
          </div>
        </div>

        <MovieGrid movies={popularMovies} isLoading={isLoading} />
      </div>

      {/* OTT Partners Banner */}
      <div className="p-8 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800 rounded-3xl flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center md:text-left">
          <div className="flex items-center justify-center md:justify-start space-x-2">
            <Tv className="w-5 h-5 text-amber-400" />
            <h4 className="text-lg font-bold text-slate-100">Stream Anywhere, Anytime</h4>
          </div>
          <p className="text-xs text-slate-400 max-w-md">
            CineAI integrates watch providers like Netflix, HBO Max, Apple TV+, and Prime Video so you always know where to stream your recommendations.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {['Netflix', 'HBO Max', 'Apple TV+', 'Prime Video', 'Disney+', 'Paramount+'].map((provider) => (
            <Badge key={provider} variant="slate" size="md">
              {provider}
            </Badge>
          ))}
        </div>
      </div>
    </motion.div>
  );
};

export default HomePage;
