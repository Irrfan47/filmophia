import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Play, Info, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import { backdropUrl, type Movie } from '@/lib/tmdb';
import { HeroSkeleton } from './Skeletons';
import { useMovieVideos } from '@/hooks/use-movies';
import { TrailerModal } from './TrailerModal';

interface HeroSliderProps {
  movies?: Movie[];
  isLoading?: boolean;
}

export function HeroSlider({ movies, isLoading }: HeroSliderProps) {
  const [current, setCurrent] = useState(0);
  const [showTrailer, setShowTrailer] = useState(false);
  const items = movies?.slice(0, 6) || [];
  
  const movie = items[current];
  const { data: videos } = useMovieVideos(movie?.id);
  const trailer = videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  const next = useCallback(() => {
    setCurrent(prev => (prev + 1) % items.length);
  }, [items.length]);

  const prev = useCallback(() => {
    setCurrent(prev => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  useEffect(() => {
    if (items.length === 0) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, items.length]);

  if (isLoading || items.length === 0) return <HeroSkeleton />;

  return (
    <div className="relative h-[70vh] min-h-[500px] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0"
        >
          <img
            src={backdropUrl(movie.backdrop_path)}
            alt={movie.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/30" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-16 md:bottom-20 left-6 md:left-12 z-10 max-w-xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-bold text-foreground mb-3 leading-tight">
              {movie.title}
            </h1>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-medium text-foreground">{movie.vote_average.toFixed(1)}</span>
              </div>
              <span className="text-sm text-muted-foreground">{movie.release_date?.slice(0, 4)}</span>
            </div>
            <p className="text-sm md:text-base text-muted-foreground line-clamp-3 mb-6 max-w-md">
              {movie.overview}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowTrailer(true)}
                disabled={!trailer}
                className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play className="w-4 h-4 fill-current" />
                {trailer ? 'Watch Trailer' : 'No Trailer'}
              </button>
              <Link
                to={`/movie/${movie.id}`}
                className="flex items-center gap-2 px-6 py-3 glass-hover font-semibold text-foreground"
              >
                <Info className="w-4 h-4" />
                More Info
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Nav arrows */}
      <button onClick={prev} className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-full glass-hover z-10">
        <ChevronLeft className="w-5 h-5 text-foreground" />
      </button>
      <button onClick={next} className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-full glass-hover z-10">
        <ChevronRight className="w-5 h-5 text-foreground" />
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 z-10">
        {items.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              i === current ? 'w-8 bg-primary' : 'w-3 bg-muted-foreground/40'
            }`}
          />
        ))}
      </div>

      {showTrailer && trailer && (
        <TrailerModal videoKey={trailer.key} onClose={() => setShowTrailer(false)} />
      )}
    </div>
  );
}
