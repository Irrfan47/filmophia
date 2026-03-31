import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { TrailerModal } from '@/components/TrailerModal';
import { DetailSkeleton } from '@/components/Skeletons';
import { useMovieDetails, useMovieCredits, useMovieVideos, useSimilarMovies } from '@/hooks/use-movies';
import { useRecentlyViewed, useFavorites } from '@/hooks/use-favorites';
import { backdropUrl, posterUrl } from '@/lib/tmdb';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = Number(id);
  const [showTrailer, setShowTrailer] = useState(false);

  const { data: movie, isLoading } = useMovieDetails(movieId);
  const { data: credits } = useMovieCredits(movieId);
  const { data: videos } = useMovieVideos(movieId);
  const { data: similar } = useSimilarMovies(movieId);
  const { addRecent } = useRecentlyViewed();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (movieId) addRecent(movieId);
  }, [movieId, addRecent]);

  const trailer = videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = credits?.cast.slice(0, 12) || [];
  const fav = isFavorite(movieId);

  if (isLoading) return <><Navbar /><DetailSkeleton /></>;
  if (!movie) return <><Navbar /><div className="min-h-screen flex items-center justify-center text-foreground">Movie not found</div></>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Backdrop */}
      <div className="relative h-[60vh] min-h-[400px]">
        <img src={backdropUrl(movie.backdrop_path)} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-6 -mt-48 relative z-10">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={posterUrl(movie.poster_path, 'w500')}
              alt={movie.title}
              className="w-48 md:w-64 rounded-2xl shadow-2xl"
            />
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <h1 className="text-3xl md:text-5xl font-display font-bold text-foreground">{movie.title}</h1>
            {movie.tagline && <p className="text-muted-foreground italic">"{movie.tagline}"</p>}

            <div className="flex flex-wrap items-center gap-4 text-sm">
              <span className="flex items-center gap-1 text-foreground">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                {movie.vote_average.toFixed(1)} ({movie.vote_count.toLocaleString()})
              </span>
              {movie.runtime > 0 && (
                <span className="flex items-center gap-1 text-muted-foreground">
                  <Clock className="w-4 h-4" />
                  {Math.floor(movie.runtime / 60)}h {movie.runtime % 60}m
                </span>
              )}
              <span className="flex items-center gap-1 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {movie.release_date}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {movie.genres.map(g => (
                <span key={g.id} className="px-3 py-1 text-xs font-medium rounded-full glass text-foreground">
                  {g.name}
                </span>
              ))}
            </div>

            <p className="text-muted-foreground leading-relaxed max-w-2xl">{movie.overview}</p>

            <div className="flex gap-3 pt-2">
              {trailer && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-semibold hover:bg-primary/90 transition-colors"
                >
                  <Play className="w-4 h-4 fill-current" /> Watch Trailer
                </button>
              )}
              <button
                onClick={() => toggleFavorite(movieId)}
                className={`flex items-center gap-2 px-6 py-3 glass-hover font-semibold text-foreground`}
              >
                <Heart className={`w-4 h-4 ${fav ? 'fill-primary text-primary' : ''}`} />
                {fav ? 'Saved' : 'Favorite'}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Cast */}
        {cast.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-12"
          >
            <h2 className="text-xl font-display font-bold text-foreground mb-4">Cast</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {cast.map(person => (
                <div key={person.id} className="flex-shrink-0 w-28 text-center">
                  <img
                    src={posterUrl(person.profile_path, 'w185')}
                    alt={person.name}
                    className="w-20 h-20 rounded-full object-cover mx-auto mb-2 border-2 border-border"
                    loading="lazy"
                  />
                  <p className="text-xs font-medium text-foreground truncate">{person.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{person.character}</p>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Similar */}
        {similar && similar.results.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 pb-20"
          >
            <h2 className="text-xl font-display font-bold text-foreground mb-4">Similar Movies</h2>
            <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
              {similar.results.slice(0, 10).map((m, i) => (
                <MovieCard key={m.id} movie={m} index={i} />
              ))}
            </div>
          </motion.section>
        )}
      </div>

      {showTrailer && trailer && (
        <TrailerModal videoKey={trailer.key} onClose={() => setShowTrailer(false)} />
      )}
    </div>
  );
};

export default MovieDetail;
