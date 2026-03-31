import { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { MovieCardSkeleton } from './Skeletons';
import type { Movie } from '@/lib/tmdb';

interface MovieRowProps {
  title: string;
  movies?: Movie[];
  isLoading?: boolean;
  showDate?: boolean;
}

export function MovieRow({ title, movies, isLoading, showDate }: MovieRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -600 : 600;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5 }}
      className="relative py-6"
    >
      <div className="flex items-center justify-between px-6 md:px-12 mb-4">
        <h2 className="text-xl md:text-2xl font-display font-bold text-foreground">{title}</h2>
        <div className="flex gap-2">
          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-full glass-hover"
          >
            <ChevronLeft className="w-4 h-4 text-foreground" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-full glass-hover"
          >
            <ChevronRight className="w-4 h-4 text-foreground" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto px-6 md:px-12 pb-4 scrollbar-hide"
      >
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <MovieCardSkeleton key={i} />)
          : movies?.map((movie, i) => (
              <MovieCard key={movie.id} movie={movie} index={i} showDate={showDate} />
            ))
        }
      </div>
    </motion.section>
  );
}
