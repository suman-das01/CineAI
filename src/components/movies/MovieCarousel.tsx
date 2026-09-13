import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Movie } from '../../types';
import MovieCard from './MovieCard';
import Skeleton from '../ui/Skeleton';

interface MovieCarouselProps {
  title: string;
  subtitle?: string;
  movies: Movie[];
  isLoading?: boolean;
  icon?: React.ReactNode;
}

export const MovieCarousel: React.FC<MovieCarouselProps> = ({
  title,
  subtitle,
  movies,
  isLoading = false,
  icon
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  return (
    <div className="relative py-4 my-2">
      {/* Header Section */}
      <div className="flex items-center justify-between mb-4 px-1">
        <div>
          <div className="flex items-center space-x-2">
            {icon && <span className="text-amber-400">{icon}</span>}
            <h3 className="text-xl md:text-2xl font-extrabold text-slate-100 tracking-tight">
              {title}
            </h3>
          </div>
          {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
        </div>

        {/* Navigation Arrow Controls */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer shadow-md"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800 text-slate-300 hover:text-white transition-colors cursor-pointer shadow-md"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Carousel Track */}
      <div
        ref={scrollRef}
        className="flex space-x-4 sm:space-x-5 overflow-x-auto scrollbar-none scroll-smooth pb-4 pt-1 px-1 -mx-1"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {isLoading
          ? Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="shrink-0 w-40 sm:w-48 md:w-56 space-y-3">
                <Skeleton className="w-full aspect-[2/3] rounded-2xl" />
                <Skeleton className="w-3/4 h-4" variant="text" />
              </div>
            ))
          : movies.map((movie) => (
              <div key={movie.id} className="shrink-0 w-40 sm:w-48 md:w-56">
                <MovieCard movie={movie} />
              </div>
            ))}
      </div>
    </div>
  );
};

export default MovieCarousel;
