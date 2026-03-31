const API_KEY = import.meta.env.VITE_TMDB_API_KEY || '';
const BASE_URL = 'https://api.themoviedb.org/3';
export const IMG_BASE = 'https://image.tmdb.org/t/p';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  vote_count: number;
  release_date: string;
  genre_ids: number[];
  popularity: number;
  original_language: string;
  adult: boolean;
}

export interface MovieDetail extends Movie {
  genres: { id: number; name: string }[];
  runtime: number;
  tagline: string;
  budget: number;
  revenue: number;
  status: string;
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

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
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
};

export function posterUrl(path: string | null, size = 'w500') {
  return path ? `${IMG_BASE}/${size}${path}` : '/placeholder.svg';
}

export function backdropUrl(path: string | null, size = 'original') {
  return path ? `${IMG_BASE}/${size}${path}` : '';
}
