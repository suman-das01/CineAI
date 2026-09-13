import React from 'react';
import { motion } from 'motion/react';

interface MoodChipProps {
  label: string;
  isSelected?: boolean;
  onClick: () => void;
}

export const MoodChip: React.FC<MoodChipProps> = ({ label, isSelected, onClick }) => {
  return (
    <motion.button
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      onClick={onClick}
      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer backdrop-blur-md whitespace-nowrap border ${
        isSelected
          ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-md shadow-amber-500/20'
          : 'bg-slate-800/80 hover:bg-slate-700/90 text-slate-300 hover:text-slate-100 border-slate-700/60 hover:border-slate-600'
      }`}
    >
      {label}
    </motion.button>
  );
};

export default MoodChip;
