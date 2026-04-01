import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { tmdb, posterUrl, type Movie } from '@/lib/tmdb';

interface SearchBarProps {
  onSelect?: () => void;
}

export function SearchBar({ onSelect }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Movie[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  const handleItemClick = (movieId: number) => {
    navigate(`/movie/${movieId}`);
    setOpen(false);
    setQuery('');
    onSelect?.();
  };

  const handleAllResultsClick = () => {
    navigate(`/search?q=${encodeURIComponent(query)}`);
    setOpen(false);
    onSelect?.();
  };

  useEffect(() => {
    if (query.length < 2) { setResults([]); return; }
    setLoading(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      try {
        const data = await tmdb.search(query);
        setResults(data.results.slice(0, 8));
      } catch { setResults([]); }
      setLoading(false);
    }, 200);
    return () => clearTimeout(timerRef.current);
  }, [query]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleAllResultsClick();
    }
  };

  return (
    <div ref={ref} className="relative">
      <form onSubmit={handleSubmit} className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          placeholder="Search movies..."
          className="w-full pl-10 pr-10 py-2.5 bg-secondary/50 border border-border rounded-xl text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(''); setResults([]); }} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X className="w-4 h-4 text-muted-foreground hover:text-foreground transition-colors" />
          </button>
        )}
      </form>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 w-full glass rounded-xl overflow-hidden z-50 shadow-2xl"
          >
            {loading && <div className="p-3 text-center text-sm text-muted-foreground">Searching...</div>}
            {results.map(movie => (
              <button
                key={movie.id}
                onClick={() => handleItemClick(movie.id)}
                className="flex items-center gap-3 w-full p-3 hover:bg-secondary/50 transition-colors text-left"
              >
                <img src={posterUrl(movie.poster_path, 'w92')} alt="" className="w-10 h-14 rounded object-cover" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">{movie.title}</p>
                  <p className="text-xs text-muted-foreground">{movie.release_date?.slice(0, 4)} · ⭐ {movie.vote_average.toFixed(1)}</p>
                </div>
              </button>
            ))}
            <button
              onClick={handleAllResultsClick}
              className="w-full p-3 text-center text-sm text-primary hover:bg-secondary/50 transition-colors border-t border-border"
            >
              View all results
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
