/**
 * Environment configuration for CineAI Frontend
 */

export const env = {
  apiBaseUrl: (import.meta as unknown as { env: Record<string, string> }).env?.VITE_API_BASE_URL || '/api/v1',
  clerkPublishableKey: (import.meta as unknown as { env: Record<string, string> }).env?.VITE_CLERK_PUBLISHABLE_KEY || '',
  isProduction: (import.meta as unknown as { env: Record<string, boolean> }).env?.PROD || false,
  isDev: (import.meta as unknown as { env: Record<string, boolean> }).env?.DEV || true,
};
