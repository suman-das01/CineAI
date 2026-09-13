import React from 'react';
import { ClerkProvider, useAuth } from '@clerk/clerk-react';
import AppRoutes from './routes/AppRoutes';
import { env } from './config/env';

function ClerkTokenSync() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  React.useEffect(() => {
    let cancelled = false;

    const syncToken = async () => {
      if (!isLoaded) return;

      if (!isSignedIn) {
        localStorage.removeItem('cineai_token');
        return;
      }

      try {
        const token = await getToken();
        if (!cancelled && token) {
          localStorage.setItem('cineai_token', token);
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('cineai_token');
        }
      }
    };

    syncToken();

    return () => {
      cancelled = true;
    };
  }, [getToken, isLoaded, isSignedIn]);

  return null;
}

export default function App() {
  const clerkPubKey = env.clerkPublishableKey;
  const isValidClerkKey = Boolean(
    clerkPubKey &&
    (clerkPubKey.startsWith('pk_test_') || clerkPubKey.startsWith('pk_live_')) &&
    clerkPubKey !== 'pk_test_...' &&
    !clerkPubKey.includes('YOUR_CLERK')
  );

  if (isValidClerkKey) {
    return (
      <ClerkProvider publishableKey={clerkPubKey}>
        <ClerkTokenSync />
        <AppRoutes clerkEnabled={true} />
      </ClerkProvider>
    );
  }

  return <AppRoutes clerkEnabled={false} />;
}
