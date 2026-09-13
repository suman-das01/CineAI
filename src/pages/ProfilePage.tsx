import React from 'react';
import { motion } from 'motion/react';
import { User, Bookmark, Heart, Sparkles, Clock, History, Activity, Trash2, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { userProfile, watchlist, favorites, searchHistory, clearSearchHistory } = useApp();

  const watchedCount = watchlist.filter((w) => w.watched).length;
  const estimatedHours = watchlist.reduce((acc, curr) => acc + (curr.movie.runtime || 120), 0) / 60;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="space-y-8 pb-12"
    >
      {/* Profile Header Banner */}
      <div className="relative p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl shadow-2xl flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="relative">
          {userProfile.avatarUrl ? (
            <img
              src={userProfile.avatarUrl}
              alt="User Avatar"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-4 border-amber-500/30 shadow-xl"
            />
          ) : (
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-slate-800 border-4 border-amber-500/30 shadow-xl flex items-center justify-center">
              <User className="w-10 h-10 text-slate-500" />
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 bg-amber-500 text-slate-950 p-1.5 rounded-full shadow-md">
            <Sparkles className="w-4 h-4" />
          </div>
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">
              {userProfile.firstName} {userProfile.lastName}
            </h1>
          </div>
          <p className="text-xs text-slate-400">{userProfile.email}</p>

          {/* Preferred Genres */}
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 pt-2">
            <span className="text-xs text-slate-400 mr-1">Favorite Genres:</span>
            {userProfile.preferredGenres.map((genre) => (
              <Badge key={genre} variant="slate" size="sm">
                {genre}
              </Badge>
            ))}
          </div>
        </div>

        <Button variant="outline" size="sm" onClick={() => navigate('/settings')}>
          Edit Settings
        </Button>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl border border-amber-500/20">
            <Bookmark className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-100">{watchlist.length}</div>
            <div className="text-xs text-slate-400">Watchlist Saved</div>
          </div>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <Heart className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-100">{favorites.length}</div>
            <div className="text-xs text-slate-400">Favorite Movies</div>
          </div>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-100">{searchHistory.length}</div>
            <div className="text-xs text-slate-400">AI Prompt Runs</div>
          </div>
        </div>

        <div className="p-5 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center space-x-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-slate-100">{estimatedHours.toFixed(0)}h</div>
            <div className="text-xs text-slate-400">Hours Logged</div>
          </div>
        </div>
      </div>

      {/* AI Search History */}
      <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 text-amber-400">
            <History className="w-5 h-5" />
            <h3 className="text-lg font-bold text-slate-100">AI Search Prompt History</h3>
          </div>
          {searchHistory.length > 0 && (
            <button
              onClick={clearSearchHistory}
              className="text-xs text-slate-400 hover:text-rose-400 transition-colors flex items-center space-x-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {searchHistory.length === 0 ? (
          <p className="text-xs text-slate-500 italic py-4">No AI prompts recorded yet.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            {searchHistory.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center justify-between p-3.5 bg-slate-950/80 border border-slate-800 hover:border-amber-500/40 rounded-xl gap-4 transition-all"
              >
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <p className="text-xs font-semibold text-slate-200">"{entry.prompt}"</p>
                    {entry.mood && <Badge variant="amber" size="sm">{entry.mood}</Badge>}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    {new Date(entry.timestamp).toLocaleString()} • {entry.resultCount} recommendations
                  </p>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  icon={<ArrowUpRight className="w-3.5 h-3.5" />}
                  onClick={() => navigate(`/search?q=${encodeURIComponent(entry.prompt)}`)}
                >
                  Rerun
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity Timeline */}
      <div className="p-6 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-4">
        <div className="flex items-center space-x-2 text-amber-400">
          <Activity className="w-5 h-5" />
          <h3 className="text-lg font-bold text-slate-100">Recent CineAI Activity</h3>
        </div>

        <p className="text-xs text-slate-500 italic py-4">Recent activity is not available.</p>
      </div>
    </motion.div>
  );
};

export default ProfilePage;
