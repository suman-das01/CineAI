import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { Film, Home, Sparkles, Compass } from 'lucide-react';
import Button from '../components/ui/Button';
import { MOCK_MOVIES } from '../data/mockData';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  const handleRandomMovie = () => {
    const random = MOCK_MOVIES[Math.floor(Math.random() * MOCK_MOVIES.length)];
    navigate(`/movie/${random.id}`);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center min-h-[65vh] text-center space-y-6 px-4"
    >
      <div className="relative">
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-2xl shadow-amber-500/20">
          <Film className="w-12 h-12 sm:w-16 sm:h-16 animate-pulse" />
        </div>
        <div className="absolute -top-2 -right-2 px-3 py-1 bg-amber-500 text-slate-950 font-black text-xs rounded-full shadow-lg">
          404
        </div>
      </div>

      <div className="space-y-2 max-w-md">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          Lost in Cinematic Space
        </h1>
        <p className="text-sm text-slate-400 leading-relaxed">
          The scene or page you are looking for has been cut from the final reel or does not exist.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
        <Button variant="primary" size="md" icon={<Home className="w-4 h-4" />} onClick={() => navigate('/')}>
          Return to Home
        </Button>

        <Button variant="outline" size="md" icon={<Sparkles className="w-4 h-4 text-amber-400" />} onClick={handleRandomMovie}>
          Surprise Me With a Movie
        </Button>
      </div>
    </motion.div>
  );
};

export default NotFoundPage;
