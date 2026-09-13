import React from 'react';
import { Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import ErrorBoundary from '../components/common/ErrorBoundary';
import QuickViewModal from '../components/movies/QuickViewModal';
import AIMatchModal from '../components/movies/AIMatchModal';

export const RootLayout: React.FC = () => {
  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-amber-500 selection:text-slate-950">
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#0f172a',
              color: '#f8fafc',
              border: '1px solid #1e293b',
              borderRadius: '0.75rem',
              fontSize: '0.875rem',
            },
            success: {
              iconTheme: {
                primary: '#f59e0b',
                secondary: '#0f172a',
              },
            },
          }}
        />
        <Header />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
        <Footer />

        {/* Global Modals */}
        <QuickViewModal />
        <AIMatchModal />
      </div>
    </ErrorBoundary>
  );
};

export default RootLayout;
