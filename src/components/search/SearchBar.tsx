import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Search, X, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  onSearchSubmit?: (query: string) => void;
  autoFocus?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Describe any movie vibe, plot twist, or actors (e.g. "Mind-bending sci-fi with cosmic music")...',
  className = '',
  onSearchSubmit,
  autoFocus = false
}) => {
  const navigate = useNavigate();
  const { setIsAIMatchOpen } = useApp();
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (onSearchSubmit) {
      onSearchSubmit(query.trim());
    } else {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleClear = () => {
    setQuery('');
  };

  return (
    <form onSubmit={handleSubmit} className={`relative w-full group ${className}`}>
      <div className="relative flex items-center bg-slate-900/90 border border-slate-700/80 hover:border-amber-500/50 focus-within:border-amber-500 rounded-2xl shadow-2xl backdrop-blur-xl transition-all duration-300 p-1.5 overflow-hidden focus-within:ring-2 focus-within:ring-amber-500/20">
        <div className="pl-3.5 pr-2 text-amber-400">
          <Sparkles className="w-5 h-5 animate-pulse" />
        </div>

        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          autoFocus={autoFocus}
          className="w-full bg-transparent py-2.5 px-2 text-slate-100 placeholder-slate-400 text-sm md:text-base focus:outline-none"
        />

        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 text-slate-400 hover:text-slate-200 transition-colors mr-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        <button
          type="button"
          onClick={() => setIsAIMatchOpen(true)}
          className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-400 text-xs font-semibold rounded-xl mr-1.5 transition-colors"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Matchmaker</span>
        </button>

        <button
          type="submit"
          className="p-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl transition-colors font-semibold flex items-center justify-center shrink-0 shadow-lg shadow-amber-500/20 cursor-pointer"
        >
          <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
        </button>
      </div>
    </form>
  );
};

export default SearchBar;
