import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { tmdb } from '@/lib/tmdb';

export function useTrending() {
  return useQuery({
    queryKey: ['trending'],
    queryFn: () => tmdb.trending(),
  });
}

export function usePopular() {
  return useQuery({
    queryKey: ['popular'],
    queryFn: () => tmdb.popular(),
  });
}

export function useTopRated() {
  return useQuery({
    queryKey: ['topRated'],
    queryFn: () => tmdb.topRated(),
  });
}

export function useUpcoming() {
  return useQuery({
    queryKey: ['upcoming'],
    queryFn: () => tmdb.upcoming(),
  });
}

export function useMovieDetails(id: number) {
  return useQuery({
    queryKey: ['movie', id],
    queryFn: () => tmdb.details(id),
    enabled: !!id,
  });
}

export function useMovieCredits(id: number) {
  return useQuery({
    queryKey: ['credits', id],
    queryFn: () => tmdb.credits(id),
    enabled: !!id,
  });
}

export function useMovieVideos(id: number) {
  return useQuery({
    queryKey: ['videos', id],
    queryFn: () => tmdb.videos(id),
    enabled: !!id,
  });
}

export function useSimilarMovies(id: number) {
  return useQuery({
    queryKey: ['similar', id],
    queryFn: () => tmdb.similar(id),
    enabled: !!id,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ['genres'],
    queryFn: () => tmdb.genres(),
  });
}

export function useSearchMovies(query: string) {
  return useInfiniteQuery({
    queryKey: ['search', query],
    queryFn: ({ pageParam = 1 }) => tmdb.search(query, pageParam as number),
    getNextPageParam: (last) => last.page < last.total_pages ? last.page + 1 : undefined,
    initialPageParam: 1,
    enabled: query.length >= 2,
  });
}

export function useDiscoverMovies(params: Record<string, string>) {
  const key = JSON.stringify(params);
  return useInfiniteQuery({
    queryKey: ['discover', key],
    queryFn: ({ pageParam = 1 }) => tmdb.discover(params, pageParam as number),
    getNextPageParam: (last) => last.page < last.total_pages ? last.page + 1 : undefined,
    initialPageParam: 1,
  });
}
