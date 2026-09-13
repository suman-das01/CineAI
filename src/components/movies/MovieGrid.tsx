import React from 'react';
import { Movie } from '../../types';
import MovieCard from './MovieCard';
import Skeleton from '../ui/Skeleton';

interface MovieGridProps {
  movies: Movie[];
  isLoading?: boolean;
  emptyMessage?: string;
}

export const MovieGrid: React.FC<MovieGridProps> = ({ movies, isLoading = false }) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
        {Array.from({ length: 12 }).map((_, idx) => (
          <div key={idx} className="flex flex-col space-y-3">
            <Skeleton className="w-full aspect-[2/3] rounded-2xl" />
            <Skeleton className="w-3/4 h-4" variant="text" />
            <Skeleton className="w-1/2 h-3" variant="text" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
};

export default MovieGrid;
