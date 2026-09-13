import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import { useAuth } from '@clerk/clerk-react';
import RootLayout from '../layouts/RootLayout';
import { AppProvider } from '../context/AppContext';

const HomePage = lazy(() => import('../pages/HomePage'));
const SearchPage = lazy(() => import('../pages/SearchPage'));
const MovieDetailsPage = lazy(() => import('../pages/MovieDetailsPage'));
const WatchlistPage = lazy(() => import('../pages/WatchlistPage'));
const FavoritesPage = lazy(() => import('../pages/FavoritesPage'));
const ProfilePage = lazy(() => import('../pages/ProfilePage'));
const SettingsPage = lazy(() => import('../pages/SettingsPage'));
const SignInPage = lazy(() => import('../pages/SignInPage'));
const SignUpPage = lazy(() => import('../pages/SignUpPage'));
const NotFoundPage = lazy(() => import('../pages/NotFoundPage'));

const PageLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-3">
    <div className="w-10 h-10 border-4 border-amber-500/30 border-t-amber-400 rounded-full animate-spin" />
    <p className="text-xs text-slate-400 font-medium">Loading CineAI Experience...</p>
  </div>
);

const ClerkProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) return <PageLoader />;
  return isSignedIn ? <>{children}</> : <Navigate to="/sign-in" replace />;
};

export const AppRoutes: React.FC<{ clerkEnabled?: boolean }> = ({ clerkEnabled = false }) => {
  const protect = (element: React.ReactNode) =>
    clerkEnabled ? <ClerkProtectedRoute>{element}</ClerkProtectedRoute> : <Navigate to="/sign-in" replace />;

  return (
    <AppProvider>
      <BrowserRouter>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<RootLayout />}>
              <Route index element={<HomePage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="movie/:id" element={<MovieDetailsPage />} />
              <Route path="watchlist" element={protect(<WatchlistPage />)} />
              <Route path="favorites" element={protect(<FavoritesPage />)} />
              <Route path="profile" element={protect(<ProfilePage />)} />
              <Route path="settings" element={protect(<SettingsPage />)} />
              <Route path="sign-in/*" element={<SignInPage />} />
              <Route path="sign-up/*" element={<SignUpPage />} />
              <Route path="404" element={<NotFoundPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </Suspense>
      </BrowserRouter>
    </AppProvider>
  );
};

export default AppRoutes;
