import React from 'react';
import { motion, HTMLMotionProps } from 'motion/react';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'amber';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  children?: React.ReactNode;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  icon,
  children,
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap select-none';

  const variantStyles = {
    primary: 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-semibold shadow-lg shadow-amber-500/25 border border-amber-400/30',
    secondary: 'bg-slate-800/90 hover:bg-slate-700 text-slate-100 border border-slate-700/60 shadow-md backdrop-blur-sm',
    outline: 'bg-transparent border border-slate-700 hover:border-amber-500/50 hover:bg-slate-800/50 text-slate-200 hover:text-amber-400',
    ghost: 'bg-transparent hover:bg-slate-800/60 text-slate-300 hover:text-slate-100',
    danger: 'bg-red-600/90 hover:bg-red-500 text-white font-medium border border-red-500/40 shadow-lg shadow-red-900/30',
    amber: 'bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 text-amber-400'
  };

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs space-x-1.5 min-h-[36px]',
    md: 'px-4 py-2.5 text-sm space-x-2 min-h-[42px]',
    lg: 'px-6 py-3 text-base space-x-2.5 min-h-[50px]'
  };

  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      {children && <span>{children}</span>}
    </motion.button>
  );
};

export default Button;
