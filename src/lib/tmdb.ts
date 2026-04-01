const API_KEY = import.meta.env.VITE_TMDB_API_KEY || '';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  popularity: number;
  original_language: string;
  adult: boolean;
  media_type?: 'movie' | 'tv';
}

export interface MovieDetail extends Movie {
  genres: { id: number; name: string }[];
  runtime: number;
  tagline: string;
  budget: number;
  revenue: number;
  status: string;
  homepage: string;
  belongs_to_collection: { id: number; name: string; poster_path: string | null; backdrop_path: string | null } | null;
  spoken_languages: { english_name: string; iso_639_1: string }[];
  production_companies: { id: number; name: string; logo_path: string | null }[];
}

export interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
}

export interface Genre {
  id: number;
  name: string;
}

export const LANGUAGES = [
  { name: 'English', code: 'en-US' },
  { name: 'Burmese', code: 'my-MM' },
  { name: 'Japanese', code: 'ja-JP' },
  { name: 'Chinese', code: 'zh-CN' },
  { name: 'Spanish', code: 'es-ES' },
];

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

let currentLanguage = localStorage.getItem('filmophia_lang') || 'en-US';

export function setTMDBLanguage(lang: string) {
  currentLanguage = lang;
  localStorage.setItem('filmophia_lang', lang);
  // Reloading or invalidating cache would be needed here in a real app, 
  // but for now we'll just update the variable.
}

export function getTMDBLanguage() {
  return currentLanguage;
}

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  url.searchParams.set('language', currentLanguage);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB API error: ${res.status}`);
  return res.json();
}

export const tmdb = {
  trending: (page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/trending/movie/week', { page: String(page) }),

  popular: (page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/movie/popular', { page: String(page) }),

  topRated: (page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/movie/top_rated', { page: String(page) }),

  upcoming: (page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/movie/upcoming', { page: String(page) }),

  search: (query: string, page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/search/movie', { query, page: String(page) }),

  details: (id: number) =>
    fetchTMDB<MovieDetail>(`/movie/${id}`),

  credits: (id: number) =>
    fetchTMDB<{ cast: Cast[] }>(`/movie/${id}/credits`),

  videos: (id: number) =>
    fetchTMDB<{ results: Video[] }>(`/movie/${id}/videos`),

  similar: (id: number) =>
    fetchTMDB<TMDBResponse<Movie>>(`/movie/${id}/similar`),

  genres: () =>
    fetchTMDB<{ genres: Genre[] }>('/genre/movie/list'),

  discover: (params: Record<string, string> = {}, page = 1) =>
    fetchTMDB<TMDBResponse<Movie>>('/discover/movie', { ...params, page: String(page) }),

  personDetails: (id: number) =>
    fetchTMDB<any>(`/person/${id}`),

  personMovieCredits: (id: number) =>
    fetchTMDB<{ cast: Movie[] }>(`/person/${id}/movie_credits`),

  images: (id: number) =>
    fetchTMDB<{ backdrops: any[]; posters: any[]; logos: any[] }>(`/movie/${id}/images`),

  reviews: (id: number) =>
    fetchTMDB<{ results: any[] }>(`/movie/${id}/reviews`),

  keywords: (id: number) =>
    fetchTMDB<{ keywords: any[] }>(`/movie/${id}/keywords`),

  watchProviders: (id: number) =>
    fetchTMDB<{ results: Record<string, any> }>(`/movie/${id}/watch/providers`),

  // TV Shows
  trendingTv: () => fetchTMDB<{ results: any[] }>('/trending/tv/day'),
  popularTv: () => fetchTMDB<{ results: any[] }>('/tv/popular'),
  topRatedTv: () => fetchTMDB<{ results: any[] }>('/tv/top_rated'),
  tvDetails: (id: number) => fetchTMDB<any>(`/tv/${id}`),
  tvCredits: (id: number) => fetchTMDB<{ cast: Cast[] }>(`/tv/${id}/credits`),
  tvSeason: (id: number, season: number) => fetchTMDB<any>(`/tv/${id}/season/${season}`),
  tvVideos: (id: number) => fetchTMDB<{ results: Video[] }>(`/tv/${id}/videos`),
  tvSimilar: (id: number) => fetchTMDB<TMDBResponse<Movie>>(`/tv/${id}/similar`),
  tvImages: (id: number) => fetchTMDB<{ backdrops: any[]; posters: any[]; logos: any[] }>(`/tv/${id}/images`),
  tvReviews: (id: number) => fetchTMDB<{ results: any[] }>(`/tv/${id}/reviews`),
  tvKeywords: (id: number) => fetchTMDB<{ results: any[] }>(`/tv/${id}/keywords`),
  tvWatchProviders: (id: number) => fetchTMDB<{ results: Record<string, any> }>(`/tv/${id}/watch/providers`),
  searchTv: (query: string) => fetchTMDB<{ results: any[] }>(`/search/tv?query=${encodeURIComponent(query)}`),

  // External IDs & Links
  movieExternalIds: (id: number) => fetchTMDB<any>(`/movie/${id}/external_ids`),
  tvExternalIds: (id: number) => fetchTMDB<any>(`/tv/${id}/external_ids`),
  personExternalIds: (id: number) => fetchTMDB<any>(`/person/${id}/external_ids`),

  // Collections (Sagas)
  collection: (id: number) => fetchTMDB<any>(`/collection/${id}`),

  // TV Season Details (Episodes)
  tvSeasonDetails: (id: number, season: number) => fetchTMDB<any>(`/tv/${id}/season/${season}`),
};

export function posterUrl(path: string | null, size = 'w500') {
  return path ? `${IMG_BASE}/${size}${path}` : '/placeholder.svg';
}

export function backdropUrl(path: string | null, size = 'original') {
  return path ? `${IMG_BASE}/${size}${path}` : '';
}
