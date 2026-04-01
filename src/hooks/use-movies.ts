import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { tmdb, getTMDBLanguage } from '@/lib/tmdb';

export function useTrending() {
  return useQuery({
    queryKey: ['trending', getTMDBLanguage()],
    queryFn: () => tmdb.trending(),
  });
}

export function usePopular() {
  return useQuery({
    queryKey: ['popular', getTMDBLanguage()],
    queryFn: () => tmdb.popular(),
  });
}

export function useTopRated() {
  return useQuery({
    queryKey: ['topRated', getTMDBLanguage()],
    queryFn: () => tmdb.topRated(),
  });
}

export function useUpcoming() {
  return useQuery({
    queryKey: ['upcoming', getTMDBLanguage()],
    queryFn: () => tmdb.upcoming(),
  });
}

export function useMovieDetails(id: number) {
  return useQuery({
    queryKey: ['movie', id, getTMDBLanguage()],
    queryFn: () => tmdb.details(id),
    enabled: !!id,
  });
}

export function useMovieCredits(id: number) {
  return useQuery({
    queryKey: ['credits', id, getTMDBLanguage()],
    queryFn: () => tmdb.credits(id),
    enabled: !!id,
  });
}

export function useMovieVideos(id: number) {
  return useQuery({
    queryKey: ['videos', id, getTMDBLanguage()],
    queryFn: () => tmdb.videos(id),
    enabled: !!id,
  });
}

export function useSimilarMovies(id: number) {
  return useQuery({
    queryKey: ['similar', id, getTMDBLanguage()],
    queryFn: () => tmdb.similar(id),
    enabled: !!id,
  });
}

export function useGenres() {
  return useQuery({
    queryKey: ['genres', getTMDBLanguage()],
    queryFn: () => tmdb.genres(),
  });
}

export function useSearchMovies(query: string) {
  return useInfiniteQuery({
    queryKey: ['search', query, getTMDBLanguage()],
    queryFn: ({ pageParam = 1 }) => tmdb.search(query, pageParam as number),
    getNextPageParam: (last) => last.page < last.total_pages ? last.page + 1 : undefined,
    initialPageParam: 1,
    enabled: query.length >= 2,
  });
}

export function useDiscoverMovies(params: Record<string, string>) {
  const key = JSON.stringify(params);
  return useInfiniteQuery({
    queryKey: ['discover', key, getTMDBLanguage()],
    queryFn: ({ pageParam = 1 }) => tmdb.discover(params, pageParam as number),
    getNextPageParam: (last) => last.page < last.total_pages ? last.page + 1 : undefined,
    initialPageParam: 1,
  });
}

export function useMoviesByGenre(genreId: number) {
  return useQuery({
    queryKey: ['genre-movies', genreId, getTMDBLanguage()],
    queryFn: () => tmdb.discover({ with_genres: String(genreId) }),
    enabled: !!genreId,
  });
}

export function useAnimeMovies() {
  return useQuery({
    queryKey: ['anime-movies', getTMDBLanguage()],
    queryFn: () => tmdb.discover({ with_genres: '16', with_origin_country: 'JP' }),
  });
}

export function usePersonDetails(id: number) {
  return useQuery({
    queryKey: ['person', id, getTMDBLanguage()],
    queryFn: () => tmdb.personDetails(id),
    enabled: !!id,
  });
}

export function usePersonMovieCredits(id: number) {
  return useQuery({
    queryKey: ['person-credits', id, getTMDBLanguage()],
    queryFn: () => tmdb.personMovieCredits(id),
    enabled: !!id,
  });
}

export function useMovieImages(id: number) {
  return useQuery({
    queryKey: ['images', id, getTMDBLanguage()],
    queryFn: () => tmdb.images(id),
    enabled: !!id,
  });
}

export function useMovieReviews(id: number) {
  return useQuery({
    queryKey: ['reviews', id, getTMDBLanguage()],
    queryFn: () => tmdb.reviews(id),
    enabled: !!id,
  });
}

export function useMovieKeywords(id: number) {
  return useQuery({
    queryKey: ['keywords', id, getTMDBLanguage()],
    queryFn: () => tmdb.keywords(id),
    enabled: !!id,
  });
}

export function useWatchProviders(id: number) {
  return useQuery({
    queryKey: ['watch-providers', id, getTMDBLanguage()],
    queryFn: () => tmdb.watchProviders(id),
    enabled: !!id,
  });
}

// TV Hooks
export function useTrendingTv() {
  return useQuery({
    queryKey: ['trending-tv', getTMDBLanguage()],
    queryFn: () => tmdb.trendingTv(),
  });
}

export function usePopularTv() {
  return useQuery({
    queryKey: ['popular-tv', getTMDBLanguage()],
    queryFn: () => tmdb.popularTv(),
  });
}

export function useTopRatedTv() {
  return useQuery({
    queryKey: ['top-rated-tv', getTMDBLanguage()],
    queryFn: () => tmdb.topRatedTv(),
  });
}

export function useTvDetails(id: number) {
  return useQuery({
    queryKey: ['tv-details', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvDetails(id),
    enabled: !!id,
  });
}

export function useTvCredits(id: number) {
  return useQuery({
    queryKey: ['tv-credits', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvCredits(id),
    enabled: !!id,
  });
}

export function useTvVideos(id: number) {
  return useQuery({
    queryKey: ['tv-videos', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvVideos(id),
    enabled: !!id,
  });
}

export function useSimilarTv(id: number) {
  return useQuery({
    queryKey: ['similar-tv', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvSimilar(id),
    enabled: !!id,
  });
}

export function useTvImages(id: number) {
  return useQuery({
    queryKey: ['tv-images', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvImages(id),
    enabled: !!id,
  });
}

export function useTvReviews(id: number) {
  return useQuery({
    queryKey: ['tv-reviews', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvReviews(id),
    enabled: !!id,
  });
}

export function useTvKeywords(id: number) {
  return useQuery({
    queryKey: ['tv-keywords', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvKeywords(id),
    enabled: !!id,
  });
}

export function useTvWatchProviders(id: number) {
  return useQuery({
    queryKey: ['tv-watch-providers', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvWatchProviders(id),
    enabled: !!id,
  });
}

// Deep Analytics & External Data
export function useMovieSocial(id: number) {
  return useQuery({
    queryKey: ['movie-social', id, getTMDBLanguage()],
    queryFn: () => tmdb.movieExternalIds(id),
    enabled: !!id,
  });
}

export function useTvSocial(id: number) {
  return useQuery({
    queryKey: ['tv-social', id, getTMDBLanguage()],
    queryFn: () => tmdb.tvExternalIds(id),
    enabled: !!id,
  });
}

export function usePersonSocial(id: number) {
  return useQuery({
    queryKey: ['person-social', id, getTMDBLanguage()],
    queryFn: () => tmdb.personExternalIds(id),
    enabled: !!id,
  });
}

export function useCollection(id: number) {
  return useQuery({
    queryKey: ['collection', id, getTMDBLanguage()],
    queryFn: () => tmdb.collection(id),
    enabled: !!id,
  });
}

export function useTvSeason(id: number, seasonNumber: number) {
  return useQuery({
    queryKey: ['tv-season', id, seasonNumber, getTMDBLanguage()],
    queryFn: () => tmdb.tvSeasonDetails(id, seasonNumber),
    enabled: !!id && seasonNumber !== undefined,
  });
}
