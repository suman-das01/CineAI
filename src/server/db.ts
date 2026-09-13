import dns from 'dns';
import { MongoClient, Db, Collection } from 'mongodb';

// Ensure Node c-ares DNS resolver can resolve Atlas SRV records on Windows
try {
  const currentServers = dns.getServers();
  if (currentServers.length === 0 || currentServers.includes('127.0.0.1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }
} catch {
  // Ignore DNS configuration errors in environments where setServers is restricted
}

let cachedDb: Db | null = null;

export interface UserDoc {
  _id?: string;
  clerkId: string;
  email: string;
  firstName?: string;
  lastName?: string;
  avatarUrl?: string;
  preferredGenres: string[];
  favoriteMovies: number[];
  createdAt: string;
  updatedAt: string;
}

export interface WatchlistDoc {
  _id?: string;
  userId: string;
  movieId: number;
  movie: any;
  watched: boolean;
  addedAt: string;
}

export interface HistoryDoc {
  _id?: string;
  userId: string;
  prompt: string;
  mood?: string;
  recommendedMovieIds: number[];
  timestamp: string;
}

/**
 * Returns active MongoDB Atlas connection or null if unconfigured
 */
export async function getDatabase(): Promise<Db | null> {
  if (cachedDb) return cachedDb;

  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<username>') || uri.includes('localhost:27017')) {
    console.log('MongoDB Atlas URI unconfigured. Operating with in-memory persistence layer.');
    return null;
  }

  try {
    const client = new MongoClient(uri);
    await client.connect();
    const dbName = process.env.MONGODB_DB_NAME || 'cineai_db';
    cachedDb = client.db(dbName);
    console.log(`Connected to MongoDB Atlas database: ${dbName}`);
    return cachedDb;
  } catch (error) {
    console.error('Failed to connect to MongoDB Atlas:', error);
    return null;
  }
}

// In-memory fallback stores when MongoDB is unconfigured
export const inMemoryStore = {
  users: new Map<string, UserDoc>(),
  watchlists: new Map<string, WatchlistDoc[]>(),
  favorites: new Map<string, number[]>(),
  histories: new Map<string, HistoryDoc[]>(),
};
