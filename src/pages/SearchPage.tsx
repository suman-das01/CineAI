import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import { Filter, RotateCcw, Sparkles, SlidersHorizontal, Star, Dices, Globe, Calendar, ChevronDown, Loader2 } from 'lucide-react';
import SearchBar from '../components/search/SearchBar';
import MovieGrid from '../components/movies/MovieGrid';
import MoodChip from '../components/search/MoodChip';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import movieService from '../services/movieService';
import { MOOD_CHIPS, GENRES, INDUSTRIES, YEAR_ERAS } from '../data/mockData';
import { Movie, MoodChipOption } from '../types';
import { useApp } from '../context/AppContext';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const { cacheMovie } = useApp();

  const [query, setQuery] = useState(initialQuery);
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [selectedGenre, setSelectedGenre] = useState<number | null>(null);
  const [selectedEra, setSelectedEra] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [sortBy, setSortBy] = useState<string>('popularity.desc');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalResults, setTotalResults] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isRandomMode, setIsRandomMode] = useState(false);

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setQuery(q);
    }
  }, [searchParams]);

  const executeSearch = useCallback(async (
    q: string,
    industryId: string,
    genreId: number | null,
    eraId: string,
    rating: number,
    sort: string,
    random: boolean
  ) => {
    setIsLoading(true);
    setCurrentPage(1);
    try {
      let res;
      const ind = INDUSTRIES.find((i) => i.id === industryId);
      const era = YEAR_ERAS.find((e) => e.id === eraId);

      if (q.trim()) {
        // Standard TMDB Keyword & Person Search (Page 1)
        res = await movieService.search(q, 1);
      } else {
        // Dynamic Multi-Dimensional TMDB Discover (Page 1)
        res = await movieService.discover({
          genres: genreId ? String(genreId) : undefined,
          language: ind?.language,
          region: ind?.region,
          year_gte: era?.yearGte,
          year_lte: era?.yearLte,
          min_rating: rating > 0 ? rating : undefined,
          sort_by: sort,
          page: 1,
          random
        });
      }

      let results = res.results || [];
      if (genreId && q.trim()) {
        results = results.filter((m) => m.genre_ids?.includes(genreId));
      }
      if (rating > 0 && q.trim()) {
        results = results.filter((m) => m.vote_average >= rating);
      }

      setMovies(results);
      setTotalPages(res.total_pages || 1);
      setTotalResults(res.total_results || results.length);
      results.forEach((m) => cacheMovie(m));
    } catch (err) {
      console.error('Search error:', err);
      setMovies([]);
      setTotalPages(1);
      setTotalResults(0);
    } finally {
      setIsLoading(false);
    }
  }, [cacheMovie]);

  useEffect(() => {
    executeSearch(query, selectedIndustry, selectedGenre, selectedEra, minRating, sortBy, isRandomMode);
  }, [query, selectedIndustry, selectedGenre, selectedEra, minRating, sortBy, isRandomMode, executeSearch]);

  const handleLoadMore = async () => {
    if (isLoadingMore || isLoading || currentPage >= totalPages) return;

    setIsLoadingMore(true);
    const nextPage = currentPage + 1;

    try {
      let res;
      const ind = INDUSTRIES.find((i) => i.id === selectedIndustry);
      const era = YEAR_ERAS.find((e) => e.id === selectedEra);

      if (query.trim()) {
        res = await movieService.search(query, nextPage);
      } else {
        res = await movieService.discover({
          genres: selectedGenre ? String(selectedGenre) : undefined,
          language: ind?.language,
          region: ind?.region,
          year_gte: era?.yearGte,
          year_lte: era?.yearLte,
          min_rating: minRating > 0 ? minRating : undefined,
          sort_by: sortBy,
          page: nextPage,
          random: isRandomMode
        });
      }

      let newResults = res.results || [];
      if (selectedGenre && query.trim()) {
        newResults = newResults.filter((m) => m.genre_ids?.includes(selectedGenre));
      }
      if (minRating > 0 && query.trim()) {
        newResults = newResults.filter((m) => m.vote_average >= minRating);
      }

      // Deduplicate against existing movies by id
      setMovies((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const uniqueAppended = newResults.filter((m) => !seen.has(m.id));
        return [...prev, ...uniqueAppended];
      });

      setCurrentPage(nextPage);
      if (res.total_pages) setTotalPages(res.total_pages);
      if (res.total_results) setTotalResults(res.total_results);
      newResults.forEach((m) => cacheMovie(m));
    } catch (err) {
      console.error('Load more error:', err);
    } finally {
      setIsLoadingMore(false);
    }
  };

  const handleSearchSubmit = (newQuery: string) => {
    setIsRandomMode(false);
    setQuery(newQuery);
    setSearchParams({ q: newQuery });
  };

  const handleMoodChipClick = (chip: MoodChipOption) => {
    setIsRandomMode(false);
    const targetQuery = chip.keyword || chip.id;
    setQuery(targetQuery);
    setSearchParams({ q: targetQuery });
    if (chip.genreIds && chip.genreIds.length > 0) {
      setSelectedGenre(chip.genreIds[0]);
    }
  };

  const handleRandomDiscovery = () => {
    setQuery('');
    setSearchParams({});
    setIsRandomMode(true);
    executeSearch('', selectedIndustry, selectedGenre, selectedEra, minRating, sortBy, true);
  };

  const handleResetFilters = () => {
    setQuery('');
    setSelectedIndustry('all');
    setSelectedGenre(null);
    setSelectedEra('all');
    setMinRating(0);
    setSortBy('popularity.desc');
    setIsRandomMode(false);
    setSearchParams({});
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-6 pb-16"
    >
      {/* Search Header */}
      <div className="space-y-3 text-center max-w-3xl mx-auto pt-2">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-400 rounded-full text-xs font-bold">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Global Cinema Discovery Engine</span>
        </div>
        <h1 className="text-3xl md:text-5xl font-extrabold text-slate-100 tracking-tight">
          Explore Any Film, Anywhere
        </h1>
        <p className="text-sm text-slate-400">
          Discover movies across Hollywood, Bollywood, Tollywood, Korean, Anime, and global cinema by actors, genres, eras, or serendipity.
        </p>

        {/* Large Search Bar */}
        <div className="pt-2">
          <SearchBar onSearchSubmit={handleSearchSubmit} autoFocus={true} />
        </div>

        {/* Mood Chips */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
          {MOOD_CHIPS.map((chip) => (
            <MoodChip
              key={chip.id}
              label={chip.label}
              isSelected={query.toLowerCase() === (chip.keyword || chip.id).toLowerCase()}
              onClick={() => handleMoodChipClick(chip)}
            />
          ))}
        </div>
      </div>

      {/* Industry / Cinema Region Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 backdrop-blur-md space-y-3">
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
          <span className="text-xs font-bold uppercase text-amber-400 tracking-wider flex items-center gap-1.5">
            <Globe className="w-3.5 h-3.5" /> Cinema & Industry:
          </span>
          <button
            onClick={handleRandomDiscovery}
            className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-xl transition-all shadow-md shadow-amber-500/10 cursor-pointer"
          >
            <Dices className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
            <span>🎲 Surprise Me / Random</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {INDUSTRIES.map((ind) => {
            const isSelected = selectedIndustry === ind.id;
            return (
              <button
                key={ind.id}
                onClick={() => {
                  setSelectedIndustry(ind.id);
                  if (query) setQuery('');
                }}
                className={`px-3 py-1.5 text-xs rounded-xl border font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
                    : 'bg-slate-800/80 border-slate-700/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                {ind.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Filter Toolbar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 backdrop-blur-md space-y-3">
        {/* Genres */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
          <span className="text-xs font-bold uppercase text-slate-400 tracking-wider mr-1 flex items-center gap-1 shrink-0">
            <Filter className="w-3.5 h-3.5" /> Genres:
          </span>
          <button
            onClick={() => setSelectedGenre(null)}
            className={`px-2.5 py-1 text-xs rounded-lg border font-semibold shrink-0 cursor-pointer ${
              selectedGenre === null
                ? 'bg-amber-500 text-slate-950 border-amber-400'
                : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            All
          </button>
          {GENRES.map((g) => (
            <button
              key={g.id}
              onClick={() => setSelectedGenre(selectedGenre === g.id ? null : g.id)}
              className={`px-2.5 py-1 text-xs rounded-lg border font-semibold shrink-0 cursor-pointer ${
                selectedGenre === g.id
                  ? 'bg-amber-500 text-slate-950 border-amber-400'
                  : 'bg-slate-800 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        {/* Era, Rating, Sort & Reset Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-3">
            {/* Era / Year */}
            <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              <select
                value={selectedEra}
                onChange={(e) => setSelectedEra(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
              >
                {YEAR_ERAS.map((era) => (
                  <option key={era.id} value={era.id} className="bg-slate-900">
                    {era.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Rating */}
            <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <select
                value={minRating}
                onChange={(e) => setMinRating(Number(e.target.value))}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value={0} className="bg-slate-900">Any Rating</option>
                <option value={7.0} className="bg-slate-900">7.0+ Rated</option>
                <option value={7.5} className="bg-slate-900">7.5+ High Rated</option>
                <option value={8.0} className="bg-slate-900">8.0+ Masterpiece</option>
              </select>
            </div>

            {/* Sort Order */}
            <div className="flex items-center space-x-1.5 bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
              <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-slate-200 focus:outline-none cursor-pointer"
              >
                <option value="popularity.desc" className="bg-slate-900">Most Popular</option>
                <option value="vote_average.desc" className="bg-slate-900">Highest Rated</option>
                <option value="primary_release_date.desc" className="bg-slate-900">Newest Releases</option>
                <option value="revenue.desc" className="bg-slate-900">Box Office Gross</option>
              </select>
            </div>
          </div>

          {(query || selectedIndustry !== 'all' || selectedGenre !== null || selectedEra !== 'all' || minRating > 0 || isRandomMode) && (
            <Button variant="ghost" size="sm" icon={<RotateCcw className="w-3.5 h-3.5" />} onClick={handleResetFilters}>
              Reset Filters
            </Button>
          )}
        </div>
      </div>

      {/* Header result stats */}
      <div className="flex items-center justify-between px-1">
        <h3 className="text-lg font-bold text-slate-200 flex flex-wrap items-center gap-2">
          {isRandomMode ? (
            <span>🎲 Random Discovery Picks</span>
          ) : query ? (
            <span>Search results for &ldquo;{query}&rdquo;</span>
          ) : (
            <span>
              {INDUSTRIES.find((i) => i.id === selectedIndustry)?.name || 'Discovered Cinema'}
              {selectedGenre ? ` • ${GENRES.find((g) => g.id === selectedGenre)?.name}` : ''}
              {selectedEra !== 'all' ? ` (${YEAR_ERAS.find((e) => e.id === selectedEra)?.label})` : ''}
            </span>
          )}
          <span className="text-xs font-semibold text-slate-400">
            ({movies.length} loaded{totalResults > movies.length ? ` • ${totalResults.toLocaleString()} total films found` : ' verified films'})
          </span>
        </h3>
      </div>

      {/* Grid or Empty State */}
      {movies.length === 0 && !isLoading ? (
        <EmptyState
          icon="search"
          title="No movies found"
          description={`We couldn't find any films matching the selected criteria. Try selecting another industry, adjusting filters, or clearing search.`}
          actionLabel="Clear All Filters"
          onAction={handleResetFilters}
        />
      ) : (
        <div className="space-y-8">
          <MovieGrid movies={movies} isLoading={isLoading} />

          {/* Pagination / Load More Button */}
          {!isLoading && movies.length > 0 && currentPage < totalPages && (
            <div className="flex flex-col items-center justify-center pt-4 space-y-2">
              <Button
                variant="primary"
                size="lg"
                onClick={handleLoadMore}
                disabled={isLoadingMore}
                icon={isLoadingMore ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronDown className="w-4 h-4" />}
                className="px-8 py-3 rounded-xl shadow-lg shadow-amber-500/10 font-bold"
              >
                {isLoadingMore
                  ? 'Fetching More Real Films...'
                  : `Load More Movies (${movies.length} of ${totalResults.toLocaleString()})`}
              </Button>
              <p className="text-xs text-slate-500">
                Page {currentPage} of {totalPages.toLocaleString()}
              </p>
            </div>
          )}

          {!isLoading && movies.length > 0 && currentPage >= totalPages && totalPages > 1 && (
            <div className="text-center pt-6 text-xs text-slate-500">
              ✓ All {movies.length.toLocaleString()} verified films loaded.
            </div>
          )}
        </div>
      )}
    </motion.div>
  );
};

export default SearchPage;
