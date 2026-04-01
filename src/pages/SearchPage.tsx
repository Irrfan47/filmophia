import { useSearchParams } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Filter, X } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { MovieCardSkeleton } from '@/components/Skeletons';
import { useSearchMovies, useDiscoverMovies, useGenres } from '@/hooks/use-movies';

const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
];

const SORT_OPTIONS = [
  { value: 'popularity.desc', label: 'Most Popular' },
  { value: 'vote_average.desc', label: 'Highest Rated' },
  { value: 'release_date.desc', label: 'Newest' },
  { value: 'revenue.desc', label: 'Highest Revenue' },
];

const SearchPage = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [showFilters, setShowFilters] = useState(false);
  const [genre, setGenre] = useState('');
  const [year, setYear] = useState('');
  const [rating, setRating] = useState('');
  const [lang, setLang] = useState('');
  const [sort, setSort] = useState('popularity.desc');

  const { data: genreData } = useGenres();

  const discoverParams: Record<string, string> = { sort_by: sort };
  if (genre) discoverParams.with_genres = genre;
  if (year) discoverParams.primary_release_year = year;
  if (rating) discoverParams['vote_average.gte'] = rating;
  if (lang) discoverParams.with_original_language = lang;

  const searchResults = useSearchMovies(query);
  const discoverResults = useDiscoverMovies(discoverParams);
  const isSearchMode = query.length >= 2;
  const results = isSearchMode ? searchResults : discoverResults;

  const allMovies = results.data?.pages.flatMap(p => p.results) || [];
  const observerRef = useRef<HTMLDivElement>(null);

  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    if (entries[0].isIntersecting && results.hasNextPage && !results.isFetchingNextPage) {
      results.fetchNextPage();
    }
  }, [results]);

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, { threshold: 0.5 });
    if (observerRef.current) observer.observe(observerRef.current);
    return () => observer.disconnect();
  }, [handleObserver]);

  const clearFilters = () => { setGenre(''); setYear(''); setRating(''); setLang(''); setSort('popularity.desc'); };
  const hasFilters = genre || year || rating || lang || sort !== 'popularity.desc';
  const years = Array.from({ length: 30 }, (_, i) => String(new Date().getFullYear() - i));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 px-6 md:px-12 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">
            {isSearchMode ? `Results for "${query}"` : 'Explore Movies'}
          </h1>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              showFilters ? 'bg-primary text-primary-foreground' : 'glass-hover text-foreground'
            }`}
          >
            <Filter className="w-4 h-4" />
            Filters {hasFilters && '·'}
          </button>
        </div>

        {/* Filters */}
        {showFilters && !isSearchMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="glass rounded-2xl p-6 mb-8"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-foreground">Filter Movies</h3>
              {hasFilters && (
                <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-primary hover:underline">
                  <X className="w-3 h-3" /> Clear all
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Genre</label>
                <select value={genre} onChange={e => setGenre(e.target.value)} className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="">All</option>
                  {genreData?.genres.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Year</label>
                <select value={year} onChange={e => setYear(e.target.value)} className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="">All</option>
                  {years.map(y => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Min Rating</label>
                <select value={rating} onChange={e => setRating(e.target.value)} className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="">Any</option>
                  {[9,8,7,6,5,4].map(r => <option key={r} value={r}>{r}+</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Language</label>
                <select value={lang} onChange={e => setLang(e.target.value)} className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  <option value="">All</option>
                  {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Sort By</label>
                <select value={sort} onChange={e => setSort(e.target.value)} className="w-full px-3 py-2 bg-secondary/50 border border-border rounded-lg text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50">
                  {SORT_OPTIONS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Results Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
          {results.isLoading
            ? Array.from({ length: 18 }).map((_, i) => <MovieCardSkeleton key={i} className="w-full" />)
            : allMovies.map((movie, i) => <MovieCard key={`${movie.id}-${i}`} movie={movie} index={i} className="w-full" />)
          }
        </div>

        {allMovies.length === 0 && !results.isLoading && (
          <div className="text-center py-20">
            <p className="text-muted-foreground text-lg">No movies found</p>
          </div>
        )}

        {/* Infinite scroll trigger */}
        <div ref={observerRef} className="h-20 flex items-center justify-center">
          {results.isFetchingNextPage && (
            <div className="flex gap-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="w-2 h-2 rounded-full bg-primary animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
