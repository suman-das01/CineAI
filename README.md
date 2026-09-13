# CineAI

CineAI is an AI-assisted movie discovery platform. It combines natural-language recommendation prompts with TMDB movie data so users can discover films, inspect details, and manage a personal watchlist and favorites.

## Features

- Trending and top-rated movie browsing
- TMDB search by title, keyword, person, genre, language, and industry
- Discovery filters for genre, region, era, rating, sorting, and random selection
- Movie details, trailers, cast, and watch-provider information from TMDB
- Gemini-assisted recommendations with explanations and candidate validation
- Clerk sign-in and sign-up
- Protected watchlist, favorites, profile, settings, and history pages
- MongoDB persistence when configured, with an in-memory development fallback
- Responsive movie grids, carousels, mobile navigation, loading states, empty states, and error handling

## Tech Stack

- React and TypeScript
- Vite
- Tailwind CSS
- Express and Node.js
- MongoDB
- Google Gemini through `@google/genai`
- TMDB API
- Clerk Authentication

## Architecture

```text
React/Vite
  -> server.ts
  -> Express
  -> src/server/routes.ts
  -> TMDB / Gemini / MongoDB
  -> Clerk token verification for protected routes
```

The active backend is Express. The unused FastAPI implementation has been removed.

## AI and External Services

Gemini receives a user's movie request and a candidate pool gathered from TMDB. The server asks Gemini to select candidate IDs and validate the returned recommendation data before sending results to the frontend.

TMDB supplies movie search, discovery, metadata, videos, cast, and watch-provider data. API failures are represented as empty or unavailable results for movie-specific resources rather than data from another movie.

MongoDB stores user-related watchlist, favorites, and recommendation history data when a valid connection is available. Without MongoDB, development uses process-memory storage, which is lost when the server restarts.

Clerk provides the frontend authentication UI and tokens. Express verifies bearer tokens with the Clerk backend SDK and uses only the verified Clerk subject for protected user data.

## Local Setup

Prerequisites:

- Node.js
- A TMDB API key for live movie data
- A Gemini API key for live Gemini recommendations
- Clerk keys for authentication
- MongoDB connection details for persistent storage

Install dependencies:

```bash
npm install
```

Create a root `.env` file with the required variable names. Use placeholder values locally and never commit real credentials:

```env
GEMINI_API_KEY=your_gemini_api_key
TMDB_API_KEY=your_tmdb_api_key
MONGODB_URI=your_mongodb_connection_string
MONGODB_DB_NAME=cineai_db
CLERK_SECRET_KEY=your_clerk_secret_key
VITE_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
VITE_API_BASE_URL=/api/v1
PORT=3000
HOST=localhost
APP_URL=http://localhost:3000
```

Run the development server:

```bash
npm run dev
```

Run validation:

```bash
npm run lint
npm run build
```

## Known Limitations

- MongoDB is optional for local development; in-memory data does not survive restart.
- Live Gemini, TMDB, Clerk, and MongoDB behavior depends on valid service configuration.
- The production build reports a large main JavaScript chunk warning.
