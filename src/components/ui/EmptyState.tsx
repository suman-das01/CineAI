import React from 'react';
import { Film, Search, Bookmark, Heart } from 'lucide-react';
import Button from './Button';

interface EmptyStateProps {
  icon?: 'film' | 'search' | 'bookmark' | 'heart';
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon = 'film',
  title,
  description,
  actionLabel,
  onAction
}) => {
  const renderIcon = () => {
    switch (icon) {
      case 'search':
        return <Search className="w-10 h-10 text-slate-500" />;
      case 'bookmark':
        return <Bookmark className="w-10 h-10 text-slate-500" />;
      case 'heart':
        return <Heart className="w-10 h-10 text-slate-500" />;
      default:
        return <Film className="w-10 h-10 text-slate-500" />;
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-12 text-center bg-slate-900/40 border border-slate-800/80 rounded-2xl my-6">
      <div className="p-4 bg-slate-800/50 rounded-2xl mb-4 text-amber-500 border border-slate-700/50">
        {renderIcon()}
      </div>
      <h3 className="text-xl font-bold text-slate-200 mb-2">{title}</h3>
      <p className="text-sm text-slate-400 max-w-md mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
};

export default EmptyState;
