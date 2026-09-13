import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Film, Sparkles, Search, Bookmark, Heart, User, Settings, Menu, LogIn, UserPlus } from 'lucide-react';
import { SignedIn, SignedOut, UserButton } from '@clerk/clerk-react';
import { useApp } from '../../context/AppContext';
import Drawer from '../ui/Drawer';
import Badge from '../ui/Badge';
import { env } from '../../config/env';

const isClerkActive = Boolean(
  env.clerkPublishableKey &&
  (env.clerkPublishableKey.startsWith('pk_test_') || env.clerkPublishableKey.startsWith('pk_live_')) &&
  env.clerkPublishableKey !== 'pk_test_...' &&
  !env.clerkPublishableKey.includes('YOUR_CLERK')
);

const ClerkAuthControls: React.FC = () => {
  return (
    <>
      <SignedIn>
        <div className="flex items-center gap-2">
          <Link
            to="/profile"
            className="p-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-white transition-colors"
            title="User Profile"
          >
            <User className="w-4 h-4 text-amber-400" />
          </Link>
          <UserButton
            fallback={<div className="w-7 h-7 rounded-full bg-slate-800 animate-pulse" />}
            appearance={{
              elements: {
                avatarBox: 'w-7 h-7 rounded-full border border-amber-500/40 shadow-sm',
              },
            }}
          />
        </div>
      </SignedIn>
      <SignedOut>
        <div className="flex items-center gap-2">
          <Link
            to="/sign-in"
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-all cursor-pointer"
          >
            Sign In
          </Link>
          <Link
            to="/sign-up"
            className="px-3 py-1.5 rounded-full text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 shadow-sm shadow-amber-500/10 transition-all cursor-pointer"
          >
            Sign Up
          </Link>
        </div>
      </SignedOut>
    </>
  );
};

const FallbackAuthControls: React.FC = () => {
  return (
    <div className="flex items-center gap-2">
      <Link
        to="/sign-in"
        className="px-3 py-1.5 rounded-full text-xs font-semibold text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition-all cursor-pointer"
      >
        Sign In
      </Link>
      <Link
        to="/sign-up"
        className="px-3 py-1.5 rounded-full text-xs font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 shadow-sm shadow-amber-500/10 transition-all cursor-pointer"
      >
        Sign Up
      </Link>
      <Link
        to="/profile"
        className="p-1.5 rounded-full bg-slate-900 border border-slate-800 hover:border-amber-500/40 text-slate-300 hover:text-white transition-colors"
        title="User Profile"
      >
        <User className="w-4 h-4 text-amber-400" />
      </Link>
    </div>
  );
};

export const Header: React.FC = () => {
  const location = useLocation();
  const { watchlist, favorites, setIsAIMatchOpen } = useApp();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { label: 'Home', path: '/', icon: Film },
    { label: 'Search', path: '/search', icon: Search },
    { label: 'Watchlist', path: '/watchlist', icon: Bookmark, badge: watchlist.length },
    { label: 'Favorites', path: '/favorites', icon: Heart, badge: favorites.length },
    { label: 'Profile', path: '/profile', icon: User },
    { label: 'Settings', path: '/settings', icon: Settings }
  ];

  return (
    <>
      <header className="sticky top-0 z-40 bg-slate-950/85 backdrop-blur-xl border-b border-slate-800/80 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Brand */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 via-rose-500 to-indigo-500 p-0.5 shadow-lg shadow-amber-500/10 group-hover:shadow-amber-500/25 transition-all">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Film className="w-5 h-5 text-amber-400 group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-xl tracking-tight text-white">
                Cine<span className="text-amber-400">AI</span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-md">
                PRO
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-900/80 p-1 rounded-full border border-slate-800">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-slate-800 text-amber-400 shadow-sm border border-slate-700/60'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="ml-0.5 px-1.5 py-0.2 text-[10px] bg-amber-500 text-slate-950 font-extrabold rounded-full">
                      {item.badge}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2.5">
            {/* AI Matchmaker Trigger Button */}
            <button
              onClick={() => setIsAIMatchOpen(true)}
              className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/15 via-rose-500/10 to-indigo-500/15 border border-amber-500/40 hover:border-amber-400 text-amber-300 text-xs font-bold hover:shadow-lg hover:shadow-amber-500/20 transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">AI Matchmaker</span>
            </button>

            {/* Authentication Controls */}
            {isClerkActive ? <ClerkAuthControls /> : <FallbackAuthControls />}

            {/* Mobile Menu Drawer Button */}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Menu Drawer */}
      <Drawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        title="CineAI Navigation"
        position="right"
      >
        <div className="space-y-2 py-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                    : 'text-slate-300 hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <Badge variant="amber" size="sm">
                    {item.badge}
                  </Badge>
                )}
              </Link>
            );
          })}

          <div className="pt-3 pb-1 border-t border-slate-800 flex items-center gap-2">
            <Link
              to="/sign-in"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-200 text-xs font-semibold"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
            <Link
              to="/sign-up"
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex-1 flex items-center justify-center space-x-2 py-2.5 px-3 rounded-xl bg-amber-500 text-slate-950 text-xs font-bold"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </Link>
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                setIsMobileMenuOpen(false);
                setIsAIMatchOpen(true);
              }}
              className="w-full flex items-center justify-center space-x-2 py-3 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold text-sm shadow-lg shadow-amber-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>Launch AI Matchmaker</span>
            </button>
          </div>
        </div>
      </Drawer>
    </>
  );
};

export default Header;
