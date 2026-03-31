import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star, Heart, Calendar } from 'lucide-react';
import { posterUrl, type Movie } from '@/lib/tmdb';
import { useFavorites } from '@/hooks/use-favorites';
import { format, parseISO } from 'date-fns';

interface MovieCardProps {
  movie: Movie;
  index?: number;
  showDate?: boolean;
}

export function MovieCard({ movie, index = 0, showDate }: MovieCardProps) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const fav = isFavorite(movie.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.4 }}
      className="group relative flex-shrink-0 w-[180px] sm:w-[200px] md:w-[220px]"
    >
      <Link to={`/movie/${movie.id}`} className="block">
        <div className="relative overflow-hidden rounded-xl card-glow">
          <img
            src={posterUrl(movie.poster_path, 'w342')}
            alt={movie.title}
            loading="lazy"
            className="w-full aspect-[2/3] object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {showDate && movie.release_date && (
            <div className="absolute top-2 left-2 flex items-center gap-1 px-2 py-1 rounded-md glass text-xs font-medium text-foreground z-10">
              <Calendar className="w-3 h-3 text-primary" />
              {format(parseISO(movie.release_date), 'MMM d, yyyy')}
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <p className="text-sm font-semibold truncate text-foreground">{movie.title}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-muted-foreground">{movie.vote_average.toFixed(1)}</span>
              <span className="text-xs text-muted-foreground ml-1">
                {movie.release_date?.slice(0, 4)}
              </span>
            </div>
          </div>
        </div>
      </Link>
      <button
        onClick={(e) => { e.preventDefault(); toggleFavorite(movie.id); }}
        className="absolute top-2 right-2 p-1.5 rounded-full glass opacity-0 group-hover:opacity-100 transition-all duration-300 hover:scale-110 z-10"
      >
        <Heart className={`w-4 h-4 transition-colors ${fav ? 'fill-primary text-primary' : 'text-foreground'}`} />
      </button>
    </motion.div>
  );
}
