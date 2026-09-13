import React, { useState } from 'react';
import { Sparkles, Loader2, Bookmark, Globe } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import MoodChip from '../search/MoodChip';
import Badge from '../ui/Badge';
import { MOOD_CHIPS, GENRES, INDUSTRIES } from '../../data/mockData';
import { useApp } from '../../context/AppContext';
import { Movie } from '../../types';
import { useNavigate } from 'react-router-dom';
import recommendationService from '../../services/recommendationService';

export const AIMatchModal: React.FC = () => {
  const navigate = useNavigate();
  const { isAIMatchOpen, setIsAIMatchOpen, addSearchHistory, toggleWatchlist, isInWatchlist, setQuickViewMovie, cacheMovie } = useApp();

  const [prompt, setPrompt] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('all');
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [engine, setEngine] = useState<string>('');
  const [hasSearched, setHasSearched] = useState(false);

  const handleMoodSelect = (moodId: string, moodPrompt: string) => {
    if (selectedMood === moodId) {
      setSelectedMood(null);
    } else {
      setSelectedMood(moodId);
      setPrompt(moodPrompt);
    }
  };

  const toggleGenre = (genreName: string) => {
    setSelectedGenres((prev) =>
      prev.includes(genreName) ? prev.filter((g) => g !== genreName) : [...prev, genreName]
    );
  };

  const handleRunAiMatch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!prompt.trim() && !selectedMood && selectedGenres.length === 0 && selectedIndustry === 'all') return;

    setIsLoading(true);
    setHasSearched(true);

    try {
      const moodLabel = MOOD_CHIPS.find((m) => m.id === selectedMood)?.label;
      const targetLang = selectedIndustry !== 'all' ? INDUSTRIES.find((i) => i.id === selectedIndustry)?.language : undefined;

      const res = await recommendationService.getRecommendations({
        prompt: prompt || (selectedIndustry !== 'all' ? `Popular ${INDUSTRIES.find((i) => i.id === selectedIndustry)?.name} films` : 'Mind-bending cinematic masterpiece'),
        mood: moodLabel,
        language: targetLang,
        preferred_genres: selectedGenres
      });

      const recs = res.recommendations || [];
      setResults(recs);
      setEngine(res.engine || 'gemini');

      recs.forEach((r: any) => {
        if (r.movie) cacheMovie(r.movie);
      });

      addSearchHistory(prompt || moodLabel || 'AI Match Search', moodLabel, recs.length);
    } catch (err) {
      console.error('Error generating AI matches:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setPrompt('');
    setSelectedIndustry('all');
    setSelectedMood(null);
    setSelectedGenres([]);
    setResults([]);
    setEngine('');
    setHasSearched(false);
  };

  return (
    <Modal
      isOpen={isAIMatchOpen}
      onClose={() => setIsAIMatchOpen(false)}
      maxWidth="3xl"
      title={
        <div className="flex items-center space-x-2 text-amber-400">
          <Sparkles className="w-5 h-5 animate-pulse" />
          <span className="font-extrabold text-slate-100">CineAI Matchmaker</span>
        </div>
      }
      subtitle="AI-assisted movie recommendations"
    >
      <div className="space-y-6">
        <form onSubmit={handleRunAiMatch} className="space-y-4">
          <div className="relative">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              rows={3}
              placeholder="Describe your ideal movie night vibe, story elements, or emotional tone..."
              className="w-full bg-slate-950 border border-slate-700/80 focus:border-amber-500 rounded-xl p-4 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-amber-400" />
              <span>Cinema & Industry Focus</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {INDUSTRIES.map((ind) => {
                const isSelected = selectedIndustry === ind.id;
                return (
                  <button
                    key={ind.id}
                    type="button"
                    onClick={() => setSelectedIndustry(ind.id)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold shadow-sm shadow-amber-500/20'
                        : 'bg-slate-850 border-slate-750 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {ind.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Select Quick Mood Vibe
            </label>
            <div className="flex flex-wrap gap-2">
              {MOOD_CHIPS.map((chip) => (
                <MoodChip
                  key={chip.id}
                  label={chip.label}
                  isSelected={selectedMood === chip.id}
                  onClick={() => handleMoodSelect(chip.id, chip.prompt)}
                />
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Filter Preferred Genres
            </label>
            <div className="flex flex-wrap gap-1.5">
              {GENRES.slice(0, 10).map((g) => {
                const isSelected = selectedGenres.includes(g.name);
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => toggleGenre(g.name)}
                    className={`px-2.5 py-1 text-xs rounded-lg border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-semibold'
                        : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {g.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            {hasSearched ? (
              <button
                type="button"
                onClick={handleReset}
                className="text-xs text-slate-400 hover:text-amber-400 underline transition-colors cursor-pointer"
              >
                Reset Search
              </button>
            ) : <div />}

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={isLoading}
              icon={isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            >
              {isLoading ? 'Synthesizing Recommendations...' : 'Generate AI Matches'}
            </Button>
          </div>
        </form>

        {hasSearched && (
          <div className="border-t border-slate-800 pt-6 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-amber-400 flex items-center space-x-2">
                <Sparkles className="w-4 h-4" />
                <span>Verified Match Results</span>
              </h4>
              {engine && (
                <span className="text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-slate-400">
                  Engine: {engine === 'gemini' ? '✨ Gemini AI' : '🎯 TMDB Semantic'}
                </span>
              )}
            </div>

            {isLoading ? (
              <div className="p-8 text-center space-y-3">
                <Loader2 className="w-8 h-8 text-amber-500 animate-spin mx-auto" />
                <p className="text-sm text-slate-400">Analyzing plot themes, atmospheric scores, and narrative pacing...</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                {results.map((item: any, idx: number) => {
                  const movie: Movie = item.movie;
                  if (!movie) return null;
                  const isSaved = isInWatchlist(movie.id);
                  return (
                    <div
                      key={movie.id || idx}
                      className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-slate-950/60 border border-slate-800 hover:border-amber-500/40 rounded-xl gap-4 transition-all"
                    >
                      <div className="flex items-center space-x-3">
                        <img
                          src={movie.poster_path || ''}
                          alt={movie.title}
                          className="w-12 h-18 object-cover rounded-lg shrink-0"
                        />
                        <div>
                          <div className="flex items-center space-x-2">
                            <h5 className="font-bold text-slate-100 text-sm hover:text-amber-400 transition-colors cursor-pointer" onClick={() => { setIsAIMatchOpen(false); navigate(`/movie/${movie.id}`); }}>
                              {movie.title}
                            </h5>
                            <Badge variant="amber" size="sm">
                              {Math.round((item.confidence || 0.95) * 100)}% Match
                            </Badge>
                          </div>
                          <p className="text-xs text-amber-200/80 mt-1 line-clamp-2">
                            {item.reason}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 shrink-0 self-end sm:self-center">
                        <Button
                          variant={isSaved ? 'amber' : 'secondary'}
                          size="sm"
                          icon={<Bookmark className={`w-3.5 h-3.5 ${isSaved ? 'fill-amber-400' : ''}`} />}
                          onClick={() => toggleWatchlist(movie)}
                        >
                          {isSaved ? 'Saved' : 'Save'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setQuickViewMovie(movie)}
                        >
                          Quick Details
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
};

export default AIMatchModal;
