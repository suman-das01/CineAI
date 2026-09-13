import React, { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { Bookmark, Search, CheckCircle2, Trash2, Eye, SlidersHorizontal, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import EmptyState from '../components/ui/EmptyState';

export const WatchlistPage: React.FC = () => {
  const navigate = useNavigate();
  const { watchlist, toggleWatchlist, toggleWatched, setQuickViewMovie } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterTab, setFilterTab] = useState<'all' | 'unwatched' | 'watched'>('all');
  const [sortBy, setSortBy] = useState<'addedAt' | 'vote_average' | 'title'>('addedAt');

  const filteredWatchlist = useMemo(() => {
    let list = [...watchlist];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((item) => item.movie.title.toLowerCase().includes(q));
    }

    // Tab filter
    if (filterTab === 'unwatched') {
      list = list.filter((item) => !item.watched);
    } else if (filterTab === 'watched') {
      list = list.filter((item) => item.watched);
    }

    // Sort
    list.sort((a, b) => {
      if (sortBy === 'vote_average') return b.movie.vote_average - a.movie.vote_average;
      if (sortBy === 'title') return a.movie.title.localeCompare(b.movie.title);
      return new Date(b.addedAt).getTime() - new Date(a.addedAt).getTime();
    });

    return list;
  }, [watchlist, searchQuery, filterTab, sortBy]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <div className="flex items-center space-x-2 text-amber-400">
            <Bookmark className="w-6 h-6" />
            <h1 className="text-3xl font-extrabold text-slate-100">My Watchlist</h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Organize films you plan to view or track what you have already enjoyed.
          </p>
        </div>

        {/* Tab Filters */}
        <div className="flex items-center space-x-2 bg-slate-900 p-1 rounded-2xl border border-slate-800 self-start">
          <button
            onClick={() => setFilterTab('all')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filterTab === 'all'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({watchlist.length})
          </button>
          <button
            onClick={() => setFilterTab('unwatched')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filterTab === 'unwatched'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Unwatched ({watchlist.filter((w) => !w.watched).length})
          </button>
          <button
            onClick={() => setFilterTab('watched')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              filterTab === 'watched'
                ? 'bg-amber-500 text-slate-950 shadow-md'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Watched ({watchlist.filter((w) => w.watched).length})
          </button>
        </div>
      </div>

      {/* Toolbar: Search & Sort */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search inside Watchlist */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved movies..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-amber-500/50"
          />
        </div>

        {/* Sort option */}
        <div className="flex items-center space-x-2 text-xs text-slate-400 self-end">
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-slate-200 focus:outline-none cursor-pointer"
          >
            <option value="addedAt">Date Saved</option>
            <option value="vote_average">Rating</option>
            <option value="title">Title</option>
          </select>
        </div>
      </div>

      {/* Grid List */}
      {filteredWatchlist.length === 0 ? (
        <EmptyState
          icon="bookmark"
          title={searchQuery ? 'No matching saved movies' : 'Your Watchlist is empty'}
          description={
            searchQuery
              ? `No saved movies matching "${searchQuery}".`
              : 'Start exploring movies and click the Watchlist button to save them here!'
          }
          actionLabel="Explore Trending Movies"
          onAction={() => navigate('/search')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredWatchlist.map(({ movie, addedAt, watched }) => (
            <div
              key={movie.id}
              className="flex bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 rounded-2xl overflow-hidden shadow-lg p-3.5 gap-4 transition-all"
            >
              {/* Poster */}
              <div
                className="w-24 aspect-[2/3] shrink-0 rounded-xl overflow-hidden bg-slate-950 cursor-pointer"
                onClick={() => navigate(`/movie/${movie.id}`)}
              >
                <img
                  src={movie.poster_path || ''}
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Info Column */}
              <div className="flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-1">
                    <h3
                      onClick={() => navigate(`/movie/${movie.id}`)}
                      className="font-bold text-slate-100 text-sm hover:text-amber-400 transition-colors line-clamp-1 cursor-pointer"
                    >
                      {movie.title}
                    </h3>
                    {watched ? (
                      <Badge variant="emerald" size="sm">Watched</Badge>
                    ) : (
                      <Badge variant="amber" size="sm">Plan to Watch</Badge>
                    )}
                  </div>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">{movie.overview}</p>
                </div>

                {/* Actions Row */}
                <div className="pt-2 flex items-center justify-between border-t border-slate-800/80 mt-2">
                  <button
                    onClick={() => toggleWatched(movie.id)}
                    className={`flex items-center space-x-1 text-xs font-semibold cursor-pointer transition-colors ${
                      watched ? 'text-emerald-400 hover:text-emerald-300' : 'text-slate-400 hover:text-amber-400'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{watched ? 'Watched' : 'Mark Watched'}</span>
                  </button>

                  <div className="flex items-center space-x-1">
                    <button
                      onClick={() => setQuickViewMovie(movie)}
                      className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg"
                      title="Quick Details"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => toggleWatchlist(movie)}
                      className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg"
                      title="Remove from Watchlist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default WatchlistPage;
