import { Movie, Genre, MoodChipOption } from '../types';

export const GENRES: Genre[] = [
  { id: 28, name: 'Action' },
  { id: 12, name: 'Adventure' },
  { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' },
  { id: 80, name: 'Crime' },
  { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' },
  { id: 10751, name: 'Family' },
  { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' },
  { id: 27, name: 'Horror' },
  { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' },
  { id: 10749, name: 'Romance' },
  { id: 878, name: 'Sci-Fi' },
  { id: 10770, name: 'TV Movie' },
  { id: 53, name: 'Thriller' },
  { id: 10752, name: 'War' },
  { id: 37, name: 'Western' }
];

export const INDUSTRIES: { id: string; name: string; language?: string; region?: string; badge?: string }[] = [
  { id: 'all', name: '🌍 All Cinema' },
  { id: 'hollywood', name: '🎬 Hollywood', language: 'en', region: 'US' },
  { id: 'bollywood', name: '🇮🇳 Bollywood', language: 'hi', region: 'IN' },
  { id: 'bengali', name: '🐯 Bengali / Tollywood', language: 'bn', region: 'IN' },
  { id: 'tamil', name: '🔥 Tamil / Kollywood', language: 'ta', region: 'IN' },
  { id: 'telugu', name: '⚡ Telugu / Tollywood', language: 'te', region: 'IN' },
  { id: 'malayalam', name: '🌴 Malayalam / Mollywood', language: 'ml', region: 'IN' },
  { id: 'kannada', name: '👑 Kannada / Sandalwood', language: 'kn', region: 'IN' },
  { id: 'korean', name: '🇰🇷 Korean Cinema', language: 'ko', region: 'KR' },
  { id: 'japanese', name: '🇯🇵 Japanese & Anime', language: 'ja', region: 'JP' },
  { id: 'spanish', name: '🇪🇸 Cine Español', language: 'es', region: 'ES' },
  { id: 'french', name: '🇫🇷 French Cinema', language: 'fr', region: 'FR' },
];

export const YEAR_ERAS = [
  { id: 'all', label: 'All Eras' },
  { id: 'latest', label: '2024–2026 (Latest)', yearGte: '2024-01-01', yearLte: '2026-12-31' },
  { id: '2020s', label: '2020s', yearGte: '2020-01-01', yearLte: '2029-12-31' },
  { id: '2010s', label: '2010s', yearGte: '2010-01-01', yearLte: '2019-12-31' },
  { id: '2000s', label: '2000s', yearGte: '2000-01-01', yearLte: '2009-12-31' },
  { id: '1990s', label: '1990s', yearGte: '1990-01-01', yearLte: '1999-12-31' },
  { id: '1980s', label: '1980s', yearGte: '1980-01-01', yearLte: '1989-12-31' },
  { id: 'classic', label: 'Golden Classics (Pre-1980)', yearLte: '1979-12-31' }
];

export const MOOD_CHIPS: MoodChipOption[] = [
  { id: 'spooky', label: '👻 Supernatural & Spooky', prompt: 'Eerie haunted supernatural films and chilling ghost stories', genreIds: [27, 9648], keyword: 'supernatural' },
  { id: 'mind-bending', label: '🧠 Mind Bending', prompt: 'Mind-bending psychological thrillers with shocking plot twists', genreIds: [878, 9648, 53], keyword: 'thriller' },
  { id: 'action', label: '⚡ High Octane Action', prompt: 'Fast-paced action movies with incredible stunts and explosive sequences', genreIds: [28, 12], keyword: 'action' },
  { id: 'emotional', label: '😭 Deep Emotional', prompt: 'Deeply moving dramas that resonate with intense human emotional depth', genreIds: [18], keyword: 'drama' },
  { id: 'scifi', label: '🌌 Cosmic Sci-Fi', prompt: 'Epic sci-fi sagas featuring space exploration, time travel, and futuristic worlds', genreIds: [878], keyword: 'sci-fi' },
  { id: 'mystery', label: '🕵 Gripping Mystery', prompt: 'Tense neo-noir detective mysteries and suspenseful whodunit plots', genreIds: [9648, 53], keyword: 'mystery' },
  { id: 'romantic', label: '💖 Romantic & Warm', prompt: 'Heartwarming romantic comedies and captivating love stories', genreIds: [10749, 35], keyword: 'romance' },
  { id: 'feelgood', label: '☕ Feel-Good & Comforting', prompt: 'Comforting, feel-good films with heartwarming storylines and beautiful scoring', genreIds: [35, 10751], keyword: 'comedy' },
  { id: 'weekend', label: '🍿 Weekend Chill', prompt: 'Fun, engaging crowd-pleaser movies perfect for a weekend movie night', genreIds: [28, 35, 12], keyword: 'adventure' },
  { id: 'drama', label: '🎭 Cinematic Drama', prompt: 'Critically acclaimed cinematic dramas with Oscar-worthy performances', genreIds: [18], keyword: 'drama' }
];

export const MOCK_MOVIES: Movie[] = [
  {
    id: 157336,
    title: 'Interstellar',
    original_title: 'Interstellar',
    overview: 'The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.',
    poster_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1600&auto=format&fit=crop',
    release_date: '2014-11-05',
    vote_average: 8.4,
    vote_count: 34520,
    popularity: 148.5,
    genre_ids: [12, 18, 878],
    genres: [
      { id: 12, name: 'Adventure' },
      { id: 18, name: 'Drama' },
      { id: 878, name: 'Sci-Fi' }
    ],
    runtime: 169,
    tagline: 'Mankind was born on Earth. It was never meant to die here.',
    status: 'Released',
    director: 'Christopher Nolan',
    aiMatchReason: 'Matches your interest in grand cosmic scale, father-daughter bond, and atmospheric Hans Zimmer scores.',
    aiMatchScore: 98,
    moodTags: ['Cosmic Sci-Fi', 'Emotional', 'Mind Bending'],
    cast: [
      { id: 10296, name: 'Matthew McConaughey', character: 'Cooper', profile_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop' },
      { id: 1813, name: 'Anne Hathaway', character: 'Brand', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' },
      { id: 3895, name: 'Jessica Chastain', character: 'Murph', profile_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop' },
      { id: 3896, name: 'Michael Caine', character: 'Professor Brand', profile_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' },
      { id: 526, name: 'Jonathan Nolan', job: 'Screenplay', department: 'Writing' },
      { id: 947, name: 'Hans Zimmer', job: 'Original Music Composer', department: 'Sound' }
    ],
    videos: [
      { id: 'v1', key: 'zSWdZVtXT7E', name: 'Interstellar Official Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 8, provider_name: 'Paramount+', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' },
        { provider_id: 9, provider_name: 'Prime Video', logo_path: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=100&auto=format&fit=crop' }
      ],
      rent: [
        { provider_id: 3, provider_name: 'Apple TV', logo_path: 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 27205,
    title: 'Inception',
    original_title: 'Inception',
    overview: 'Cobb, a skilled thief who steals corporate secrets through dream-sharing technology, is given the inverse task of planting an idea into the mind of a C.E.O.',
    poster_path: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?q=80&w=1600&auto=format&fit=crop',
    release_date: '2010-07-15',
    vote_average: 8.4,
    vote_count: 36200,
    popularity: 135.2,
    genre_ids: [28, 878, 12],
    genres: [
      { id: 28, name: 'Action' },
      { id: 878, name: 'Sci-Fi' },
      { id: 12, name: 'Adventure' }
    ],
    runtime: 148,
    tagline: 'Your mind is the scene of the crime.',
    status: 'Released',
    director: 'Christopher Nolan',
    aiMatchReason: 'Matches your demand for multi-layered cerebral storytelling, adrenaline heist pacing, and dream logic.',
    aiMatchScore: 96,
    moodTags: ['Mind Bending', 'Action', 'Mystery'],
    cast: [
      { id: 6193, name: 'Leonardo DiCaprio', character: 'Dom Cobb', profile_path: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop' },
      { id: 24045, name: 'Joseph Gordon-Levitt', character: 'Arthur', profile_path: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=300&auto=format&fit=crop' },
      { id: 27578, name: 'Elliot Page', character: 'Ariadne', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' },
      { id: 2524, name: 'Tom Hardy', character: 'Eames', profile_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v2', key: 'YoHD9XEInc0', name: 'Inception Official Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 8, provider_name: 'Netflix', logo_path: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 335984,
    title: 'Blade Runner 2049',
    original_title: 'Blade Runner 2049',
    overview: 'Thirty years after the events of the first film, a new blade runner, LAPD Officer K, unearths a long-buried secret that has the potential to plunge what\'s left of society into chaos.',
    poster_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1600&auto=format&fit=crop',
    release_date: '2017-10-04',
    vote_average: 7.6,
    vote_count: 13400,
    popularity: 110.4,
    genre_ids: [878, 18, 9648],
    genres: [
      { id: 878, name: 'Sci-Fi' },
      { id: 18, name: 'Drama' },
      { id: 9648, name: 'Mystery' }
    ],
    runtime: 164,
    tagline: 'There\'s still a page left to be written.',
    status: 'Released',
    director: 'Denis Villeneuve',
    aiMatchReason: 'Matches breathtaking Roger Deakins cinematography, neo-noir mystery, and philosophical synth ambiance.',
    aiMatchScore: 94,
    moodTags: ['Cyberpunk', 'Cosmic Sci-Fi', 'Gripping Mystery'],
    cast: [
      { id: 30614, name: 'Ryan Gosling', character: 'Officer K', profile_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop' },
      { id: 1245, name: 'Harrison Ford', character: 'Rick Deckard', profile_path: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&auto=format&fit=crop' },
      { id: 1279267, name: 'Ana de Armas', character: 'Joi', profile_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 137427, name: 'Denis Villeneuve', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v3', key: 'gCcx85zbxz4', name: 'Blade Runner 2049 Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 9, provider_name: 'HBO Max', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 438631,
    title: 'Dune: Part Two',
    original_title: 'Dune: Part Two',
    overview: 'Follow the mythic journey of Paul Atreides as he unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.',
    poster_path: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1600&auto=format&fit=crop',
    release_date: '2024-02-27',
    vote_average: 8.3,
    vote_count: 5200,
    popularity: 210.8,
    genre_ids: [878, 12],
    genres: [
      { id: 878, name: 'Sci-Fi' },
      { id: 12, name: 'Adventure' }
    ],
    runtime: 166,
    tagline: 'Long live the fighters.',
    status: 'Released',
    director: 'Denis Villeneuve',
    aiMatchReason: 'Masterpiece scale, visceral desert cinematography, and intense political desert warfare.',
    aiMatchScore: 97,
    moodTags: ['Epic', 'Cosmic Sci-Fi', 'Action'],
    cast: [
      { id: 1190668, name: 'Timothée Chalamet', character: 'Paul Atreides', profile_path: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&auto=format&fit=crop' },
      { id: 505710, name: 'Zendaya', character: 'Chani', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' },
      { id: 93210, name: 'Rebecca Ferguson', character: 'Lady Jessica', profile_path: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 137427, name: 'Denis Villeneuve', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v4', key: 'Way9Dexny3w', name: 'Dune: Part Two Official Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 9, provider_name: 'HBO Max', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 872585,
    title: 'Oppenheimer',
    original_title: 'Oppenheimer',
    overview: 'The story of J. Robert Oppenheimer\'s role in the development of the atomic bomb during World War II.',
    poster_path: 'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1600&auto=format&fit=crop',
    release_date: '2023-07-19',
    vote_average: 8.1,
    vote_count: 8900,
    popularity: 165.4,
    genre_ids: [18, 36],
    genres: [
      { id: 18, name: 'Drama' },
      { id: 36, name: 'History' }
    ],
    runtime: 180,
    tagline: 'The world forever changes.',
    status: 'Released',
    director: 'Christopher Nolan',
    aiMatchReason: 'Matches preference for historical weight, Ludwig Göransson soundscapes, and gripping moral dilemmas.',
    aiMatchScore: 93,
    moodTags: ['Cinematic Drama', 'Emotional'],
    cast: [
      { id: 2038, name: 'Cillian Murphy', character: 'J. Robert Oppenheimer', profile_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop' },
      { id: 5081, name: 'Emily Blunt', character: 'Katherine Oppenheimer', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' },
      { id: 2232, name: 'Matt Damon', character: 'Leslie Groves', profile_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v5', key: 'uYPbbksJxIg', name: 'Oppenheimer Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 8, provider_name: 'Peacock', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 324857,
    title: 'Spider-Man: Into the Spider-Verse',
    original_title: 'Spider-Man: Into the Spider-Verse',
    overview: 'Teen Miles Morales becomes the Spider-Man of his universe and must join with five spider-powered individuals from other dimensions to stop a threat for all realities.',
    poster_path: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?q=80&w=1600&auto=format&fit=crop',
    release_date: '2018-12-06',
    vote_average: 8.4,
    vote_count: 15400,
    popularity: 115.0,
    genre_ids: [16, 28, 12, 878],
    genres: [
      { id: 16, name: 'Animation' },
      { id: 28, name: 'Action' },
      { id: 12, name: 'Adventure' },
      { id: 878, name: 'Sci-Fi' }
    ],
    runtime: 117,
    tagline: 'With great power comes great responsibility.',
    status: 'Released',
    director: 'Bob Persichetti, Peter Ramsey, Rodney Rothman',
    aiMatchReason: 'Innovative groundbreaking comic book visual animation, vibrant hip-hop soundtrack, and heartfelt coming-of-age journey.',
    aiMatchScore: 95,
    moodTags: ['Weekend Chill', 'High Octane Action'],
    cast: [
      { id: 58750, name: 'Shameik Moore', character: 'Miles Morales (voice)', profile_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop' },
      { id: 13014, name: 'Hailee Steinfeld', character: 'Gwen Stacy (voice)', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 58750, name: 'Phil Lord', job: 'Writer', department: 'Writing' }
    ],
    videos: [
      { id: 'v6', key: 'g4Hbz2jLXvQ', name: 'Spider-Verse Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 8, provider_name: 'Disney+', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 155,
    title: 'The Dark Knight',
    original_title: 'The Dark Knight',
    overview: 'Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets.',
    poster_path: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?q=80&w=1600&auto=format&fit=crop',
    release_date: '2008-07-16',
    vote_average: 8.5,
    vote_count: 32000,
    popularity: 130.0,
    genre_ids: [18, 28, 80, 53],
    genres: [
      { id: 18, name: 'Drama' },
      { id: 28, name: 'Action' },
      { id: 80, name: 'Crime' },
      { id: 53, name: 'Thriller' }
    ],
    runtime: 152,
    tagline: 'Welcome to a world without rules.',
    status: 'Released',
    director: 'Christopher Nolan',
    aiMatchReason: 'Legendary Heath Ledger Joker performance, unmatched crime thriller tension, and timeless direction.',
    aiMatchScore: 99,
    moodTags: ['Action', 'Gripping Mystery', 'Mind Bending'],
    cast: [
      { id: 3894, name: 'Christian Bale', character: 'Bruce Wayne / Batman', profile_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop' },
      { id: 1810, name: 'Heath Ledger', character: 'Joker', profile_path: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 525, name: 'Christopher Nolan', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v7', key: 'EXeTwQWrcwY', name: 'The Dark Knight Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 9, provider_name: 'HBO Max', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  },
  {
    id: 545611,
    title: 'Everything Everywhere All at Once',
    original_title: 'Everything Everywhere All at Once',
    overview: 'An aging Chinese immigrant is swept up in an insane adventure, where she alone can save the world by exploring other universes connecting with the lives she could have led.',
    poster_path: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1000&auto=format&fit=crop',
    backdrop_path: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?q=80&w=1600&auto=format&fit=crop',
    release_date: '2022-03-24',
    vote_average: 7.9,
    vote_count: 6500,
    popularity: 98.6,
    genre_ids: [28, 12, 878, 35],
    genres: [
      { id: 28, name: 'Action' },
      { id: 12, name: 'Adventure' },
      { id: 878, name: 'Sci-Fi' },
      { id: 35, name: 'Comedy' }
    ],
    runtime: 139,
    tagline: 'The universe is much bigger than you think.',
    status: 'Released',
    director: 'Daniel Kwan, Daniel Scheinert',
    aiMatchReason: 'Oscar-winning multiverse existential comedy with heart-wrenching mother-daughter emotional resolution.',
    aiMatchScore: 92,
    moodTags: ['Mind Bending', 'Emotional', 'Weekend Chill'],
    cast: [
      { id: 1620, name: 'Michelle Yeoh', character: 'Evelyn Wang', profile_path: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&auto=format&fit=crop' },
      { id: 2154, name: 'Ke Huy Quan', character: 'Waymond Wang', profile_path: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&auto=format&fit=crop' }
    ],
    crew: [
      { id: 1000, name: 'Daniels', job: 'Director', department: 'Directing' }
    ],
    videos: [
      { id: 'v8', key: 'wxN1T1uxQ2g', name: 'EEAAO Trailer', site: 'YouTube', type: 'Trailer' }
    ],
    providers: {
      flatrate: [
        { provider_id: 8, provider_name: 'Showtime', logo_path: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100&auto=format&fit=crop' }
      ]
    }
  }
];
