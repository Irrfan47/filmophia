import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { MovieCardSkeleton } from '@/components/Skeletons';
import { useFavorites } from '@/hooks/use-favorites';
import { tmdb, type Movie } from '@/lib/tmdb';

const FavoritesPage = () => {
  const { favorites } = useFavorites();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (favorites.length === 0) { setMovies([]); setLoading(false); return; }
    setLoading(true);
    Promise.all(favorites.slice(0, 40).map(id => tmdb.details(id).catch(() => null)))
      .then(results => {
        setMovies(results.filter(Boolean) as Movie[]);
        setLoading(false);
      });
  }, [favorites]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 px-6 md:px-12 max-w-7xl mx-auto pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-8">
            <Heart className="w-6 h-6 text-primary fill-primary" />
            <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">My Favorites</h1>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {Array.from({ length: 6 }).map((_, i) => <MovieCardSkeleton key={i} className="w-full" />)}
            </div>
          ) : movies.length === 0 ? (
            <div className="text-center py-20">
              <Heart className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground text-lg">No favorites yet</p>
              <p className="text-sm text-muted-foreground mt-1">Click the heart icon on any movie to save it here</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {movies.map((movie, i) => <MovieCard key={movie.id} movie={movie} index={i} className="w-full" />)}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default FavoritesPage;
