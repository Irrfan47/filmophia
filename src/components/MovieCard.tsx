import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, Calendar } from 'lucide-react';
import { posterUrl, type Movie } from '@/lib/tmdb';
import { useFavorites } from '@/hooks/use-favorites';
import { cn } from '@/lib/utils';

interface MovieCardProps {
  movie: Movie;
  index?: number;
  showDate?: boolean;
  onClick?: () => void;
  className?: string;
}

export function MovieCard({ movie, index = 0, showDate, onClick, className }: MovieCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(movie.id);

  // TMDB uses 'name' for TV and 'title' for movies.
  const title = movie.title || movie.name || 'Untitled';
  const date = movie.release_date || movie.first_air_date;
  const isTv = !!movie.first_air_date || movie.media_type === 'tv';
  const linkPath = isTv ? `/tv/${movie.id}` : `/movie/${movie.id}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className={cn("group relative flex-shrink-0", className)}
    >
      <Link to={linkPath} onClick={onClick} className="block">
        <div className="relative overflow-hidden rounded-xl card-glow border border-white/5">
          <img
            src={posterUrl(movie.poster_path, 'w342')}
            alt={title}
            loading="lazy"
            className="w-full aspect-[2/3] object-cover transition-transform duration-500 group-hover:scale-110"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {showDate && date && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-md glass text-[10px] font-bold text-foreground z-10 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-primary" />
              {date.slice(0, 10)}
            </div>
          )}

          <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <p className="text-xs font-black truncate text-foreground uppercase tracking-tight">{title}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-primary text-primary" />
              <span className="text-[10px] text-white font-bold">{movie.vote_average.toFixed(1)}</span>
              <span className="text-[10px] text-muted-foreground ml-1 font-medium italic">
                {date?.slice(0, 4)}
              </span>
            </div>
          </div>
        </div>
      </Link>
      <button
        onClick={(e) => { e.preventDefault(); toggleFavorite(movie.id); }}
        className="absolute top-2 right-2 p-1.5 rounded-full glass opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-10 shadow-xl border border-white/10"
      >
        <Heart className={`w-4 h-4 transition-colors ${fav ? 'fill-primary text-primary' : 'text-foreground'}`} />
      </button>
    </motion.div>
  );
}
