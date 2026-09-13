import React from 'react';
import { SignUp } from '@clerk/clerk-react';
import { motion } from 'motion/react';
import { Film, Sparkles } from 'lucide-react';
import { env } from '../config/env';

export const SignUpPage: React.FC = () => {
  const isClerkConfigured = Boolean(
    env.clerkPublishableKey &&
    (env.clerkPublishableKey.startsWith('pk_test_') || env.clerkPublishableKey.startsWith('pk_live_')) &&
    env.clerkPublishableKey !== 'pk_test_...'
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-8"
    >
      <div className="mb-6 text-center space-y-2">
        <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-500/10 border border-amber-500/25 rounded-full text-amber-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 animate-pulse" />
          <span>Create CineAI Account</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-100">Join CineAI</h1>
        <p className="text-xs text-slate-400 max-w-sm">
          Start exploring AI-curated cinematic gems, track favorites, and personalize recommendations.
        </p>
      </div>

      {isClerkConfigured ? (
        <SignUp
          routing="path"
          path="/sign-up"
          signInUrl="/sign-in"
          fallbackRedirectUrl="/"
          appearance={{
            elements: {
              rootBox: 'mx-auto',
              card: 'bg-slate-900 border border-slate-800 shadow-2xl text-slate-100',
              headerTitle: 'text-slate-100',
              headerSubtitle: 'text-slate-400',
              formButtonPrimary: 'bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold',
              footerActionLink: 'text-amber-400 hover:text-amber-300',
            }
          }}
        />
      ) : (
        <div className="max-w-md w-full p-8 bg-slate-900 border border-slate-800 rounded-3xl text-center space-y-4 shadow-xl">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center mx-auto">
            <Film className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-slate-100">Clerk Authentication</h2>
          <p className="text-xs text-slate-400 leading-relaxed">
            Clerk integration is enabled. Configure a valid Clerk Publishable Key in <code className="text-amber-400">.env</code> to activate live hosted authentication.
          </p>
        </div>
      )}
    </motion.div>
  );
};

export default SignUpPage;
