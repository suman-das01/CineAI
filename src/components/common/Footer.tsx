import React from 'react';
import { Link } from 'react-router-dom';
import { Film, Heart, Search, Bookmark } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto bg-slate-950 border-t border-slate-800/80 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
                <Film className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl text-white tracking-tight">
                Cine<span className="text-amber-400">AI</span>
              </span>
            </Link>
            <p className="text-slate-400 text-xs max-w-sm leading-relaxed">
              AI-assisted movie discovery and recommendations using TMDB data and Gemini.
            </p>
          </div>

          {/* Quick Navigation Links */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Navigation</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Film className="w-3.5 h-3.5" /> Home
                </Link>
              </li>
              <li>
                <Link to="/search" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Search className="w-3.5 h-3.5" /> AI Search & Filters
                </Link>
              </li>
              <li>
                <Link to="/watchlist" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Bookmark className="w-3.5 h-3.5" /> My Watchlist
                </Link>
              </li>
              <li>
                <Link to="/favorites" className="hover:text-amber-400 transition-colors flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5" /> Favorite Movies
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Settings */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider">Account</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/profile" className="hover:text-amber-400 transition-colors">
                  User Profile & Activity
                </Link>
              </li>
              <li>
                <Link to="/settings" className="hover:text-amber-400 transition-colors">
                  Settings & OTT Providers
                </Link>
              </li>
              <li>
                <Link to="/404" className="hover:text-amber-400 transition-colors">
                  404 Cinematic Page
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-800/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CineAI Platform. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
