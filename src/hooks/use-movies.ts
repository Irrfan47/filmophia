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

export function useMoviesByGenre(genreId: number) {
  return useQuery({
    queryKey: ['genre-movies', genreId],
    queryFn: () => tmdb.discover({ with_genres: String(genreId) }),
    enabled: !!genreId,
  });
}

export function useAnimeMovies() {
  return useQuery({
    queryKey: ['anime-movies'],
    queryFn: () => tmdb.discover({ with_genres: '16', with_origin_country: 'JP' }),
  });
}

export function usePersonDetails(id: number) {
  return useQuery({
    queryKey: ['person', id],
    queryFn: () => tmdb.personDetails(id),
    enabled: !!id,
  });
}

export function usePersonMovieCredits(id: number) {
  return useQuery({
    queryKey: ['person-credits', id],
    queryFn: () => tmdb.personMovieCredits(id),
    enabled: !!id,
  });
}

export function useMovieImages(id: number) {
  return useQuery({
    queryKey: ['images', id],
    queryFn: () => tmdb.images(id),
    enabled: !!id,
  });
}

export function useMovieReviews(id: number) {
  return useQuery({
    queryKey: ['reviews', id],
    queryFn: () => tmdb.reviews(id),
    enabled: !!id,
  });
}

export function useMovieKeywords(id: number) {
  return useQuery({
    queryKey: ['keywords', id],
    queryFn: () => tmdb.keywords(id),
    enabled: !!id,
  });
}

export function useWatchProviders(id: number) {
  return useQuery({
    queryKey: ['watch-providers', id],
    queryFn: () => tmdb.watchProviders(id),
    enabled: !!id,
  });
}

// TV Hooks
export function useTrendingTv() {
  return useQuery({
    queryKey: ['trending-tv'],
    queryFn: () => tmdb.trendingTv(),
  });
}

export function usePopularTv() {
  return useQuery({
    queryKey: ['popular-tv'],
    queryFn: () => tmdb.popularTv(),
  });
}

export function useTopRatedTv() {
  return useQuery({
    queryKey: ['top-rated-tv'],
    queryFn: () => tmdb.topRatedTv(),
  });
}

export function useTvDetails(id: number) {
  return useQuery({
    queryKey: ['tv-details', id],
    queryFn: () => tmdb.tvDetails(id),
    enabled: !!id,
  });
}

export function useTvCredits(id: number) {
  return useQuery({
    queryKey: ['tv-credits', id],
    queryFn: () => tmdb.tvCredits(id),
    enabled: !!id,
  });
}

export function useTvVideos(id: number) {
  return useQuery({
    queryKey: ['tv-videos', id],
    queryFn: () => tmdb.tvVideos(id),
    enabled: !!id,
  });
}

export function useSimilarTv(id: number) {
  return useQuery({
    queryKey: ['similar-tv', id],
    queryFn: () => tmdb.tvSimilar(id),
    enabled: !!id,
  });
}

export function useTvImages(id: number) {
  return useQuery({
    queryKey: ['tv-images', id],
    queryFn: () => tmdb.tvImages(id),
    enabled: !!id,
  });
}

export function useTvReviews(id: number) {
  return useQuery({
    queryKey: ['tv-reviews', id],
    queryFn: () => tmdb.tvReviews(id),
    enabled: !!id,
  });
}

export function useTvKeywords(id: number) {
  return useQuery({
    queryKey: ['tv-keywords', id],
    queryFn: () => tmdb.tvKeywords(id),
    enabled: !!id,
  });
}

export function useTvWatchProviders(id: number) {
  return useQuery({
    queryKey: ['tv-watch-providers', id],
    queryFn: () => tmdb.tvWatchProviders(id),
    enabled: !!id,
  });
}

// Deep Analytics & External Data
export function useMovieSocial(id: number) {
  return useQuery({
    queryKey: ['movie-social', id],
    queryFn: () => tmdb.movieExternalIds(id),
    enabled: !!id,
  });
}

export function useTvSocial(id: number) {
  return useQuery({
    queryKey: ['tv-social', id],
    queryFn: () => tmdb.tvExternalIds(id),
    enabled: !!id,
  });
}

export function usePersonSocial(id: number) {
  return useQuery({
    queryKey: ['person-social', id],
    queryFn: () => tmdb.personExternalIds(id),
    enabled: !!id,
  });
}

export function useCollection(id: number) {
  return useQuery({
    queryKey: ['collection', id],
    queryFn: () => tmdb.collection(id),
    enabled: !!id,
  });
}

export function useTvSeason(id: number, seasonNumber: number) {
  return useQuery({
    queryKey: ['tv-season', id, seasonNumber],
    queryFn: () => tmdb.tvSeasonDetails(id, seasonNumber),
    enabled: !!id && seasonNumber !== undefined,
  });
}
