import React from 'react';

interface SkeletonProps {
  className?: string;
  variant?: 'rectangular' | 'circular' | 'text';
}

export const Skeleton: React.FC<SkeletonProps> = ({ className = '', variant = 'rectangular' }) => {
  const baseStyle = 'animate-pulse bg-slate-800/80 rounded';
  const variantStyles = {
    rectangular: 'rounded-xl',
    circular: 'rounded-full',
    text: 'h-4 rounded'
  };

  return <div className={`${baseStyle} ${variantStyles[variant]} ${className}`} />;
};

export default Skeleton;
