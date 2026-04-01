import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { MovieRow } from '@/components/MovieRow';
import { TrailerModal } from '@/components/TrailerModal';
import { PersonModal } from '@/components/PersonModal';
import { MovieGallery } from '@/components/MovieGallery';
import { DetailSkeleton } from '@/components/Skeletons';
import { useMovieDetails, useMovieCredits, useMovieVideos, useSimilarMovies, useMovieReviews, useMovieKeywords, useWatchProviders, useMovieSocial, useCollection } from '@/hooks/use-movies';
import { useRecentlyViewed, useFavorites } from '@/hooks/use-favorites';
import { backdropUrl, posterUrl, IMG_BASE } from '@/lib/tmdb';
import { ChevronLeft, ChevronRight, Instagram, Facebook, Twitter, Globe, Share2 } from 'lucide-react';
import { useDraggableScroll } from '@/hooks/use-draggable-scroll';

const MovieDetail = () => {
  const { id } = useParams<{ id: string }>();
  const movieId = Number(id);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedPersonId, setSelectedPersonId] = useState<number | null>(null);
  const { ref: castScrollRef, onMouseDown, onMouseLeave, onMouseUp, onMouseMove, isDragging } = useDraggableScroll();

  const scrollCast = (direction: 'left' | 'right') => {
    if (castScrollRef.current) {
      const amount = direction === 'left' ? -400 : 400;
      castScrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const { data: movie, isLoading } = useMovieDetails(movieId);
  const { data: credits } = useMovieCredits(movieId);
  const { data: videos } = useMovieVideos(movieId);
  const { data: similar } = useSimilarMovies(movieId);
  const { data: reviews } = useMovieReviews(movieId);
  const { data: keywordsData } = useMovieKeywords(movieId);
  const { data: providersData } = useWatchProviders(movieId);
  const { data: social } = useMovieSocial(movieId);
  const { data: collection } = useCollection(movie?.belongs_to_collection?.id || 0);
  const { addRecent } = useRecentlyViewed();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (movieId) {
      addRecent(movieId);
      window.scrollTo(0, 0);
    }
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
      <div className="relative h-[45vh] md:h-[60vh] min-h-[350px] md:min-h-[400px]">
        <img src={backdropUrl(movie.backdrop_path)} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/80 to-transparent" />
      </div>

      {/* Content */}
      <div className="w-full max-w-[1920px] mx-auto px-6 md:px-12 -mt-32 md:-mt-64 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start"
        >
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={posterUrl(movie.poster_path, 'w500')}
              alt={movie.title}
              className="w-32 sm:w-48 md:w-64 rounded-2xl shadow-2xl"
            />
          </div>

          {/* Info */}
          <div className="flex-1 space-y-4">
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="w-4 h-4" /> Back
            </Link>
            <h1 className="text-2xl sm:text-3xl md:text-5xl font-display font-bold text-foreground leading-tight">{movie.title}</h1>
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
                <span key={g.id} className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/20 text-white border border-primary/30">
                  {g.name}
                </span>
              ))}
              {keywordsData?.keywords?.slice(0, 5).map(k => (
                <span key={k.id} className="px-3 py-1 text-xs font-medium rounded-full glass text-muted-foreground hover:text-foreground transition-colors cursor-default">
                  #{k.name}
                </span>
              ))}
            </div>

            {/* Watch Providers */}
            {providersData?.results?.US?.flatrate && (
              <div className="flex flex-col gap-2 pt-2">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-bold">Stream On</span>
                <div className="flex flex-wrap gap-3">
                  {providersData.results.US.flatrate.map(p => (
                    <div key={p.provider_id} className="group relative">
                      <img 
                        src={`${IMG_BASE}/w92${p.logo_path}`} 
                        alt={p.provider_name} 
                        className="w-8 h-8 rounded-lg shadow-lg group-hover:scale-110 transition-transform cursor-pointer" 
                      />
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black/80 px-2 py-0.5 rounded text-[8px] whitespace-nowrap z-20 pointer-events-none">
                        {p.provider_name}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="text-muted-foreground leading-relaxed max-w-2xl">{movie.overview}</p>
            
            {/* Production Logos */}
            {movie.production_companies?.some(c => c.logo_path) && (
              <div className="flex flex-wrap gap-6 pt-4 items-center opacity-60 hover:opacity-100 transition-opacity">
                {movie.production_companies.filter(c => c.logo_path).slice(0, 4).map(company => (
                  <img
                    key={company.id}
                    src={`${IMG_BASE}/w154${company.logo_path}`}
                    alt={company.name}
                    className="h-6 md:h-8 w-auto brightness-0 invert object-contain"
                    title={company.name}
                  />
                ))}
              </div>
            )}

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-4 items-start sm:items-center">
              {trailer && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center justify-center gap-3 px-8 md:px-10 py-3 md:py-4 bg-primary text-primary-foreground rounded-2xl font-black shadow-[0_10px_30px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95 transition-all w-full sm:w-auto"
                >
                  <Play className="w-5 h-5 fill-current" /> Watch Trailer
                </button>
              )}
              <button
                onClick={() => toggleFavorite(movieId)}
                className="flex items-center justify-center gap-3 px-8 md:px-8 py-3 md:py-4 glass-hover text-foreground rounded-2xl font-bold border border-white/10 active:scale-95 transition-all w-full sm:w-auto"
              >
                <Heart className={`w-5 h-5 ${fav ? 'fill-primary text-primary' : ''}`} />
                {fav ? 'On My List' : 'Add to List'}
              </button>

              <div className="flex items-center gap-4 ml-2">
                {social?.imdb_id && (
                  <a href={`https://www.imdb.com/title/${social.imdb_id}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-[#f3ce13] transition-colors" title="IMDb">
                    <span className="text-[10px] font-black italic">IMDb</span>
                  </a>
                )}
                {social?.instagram_id && (
                  <a href={`https://instagram.com/${social.instagram_id}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-[#E4405F] transition-colors">
                    <Instagram className="w-5 h-5" />
                  </a>
                )}
                {social?.twitter_id && (
                  <a href={`https://twitter.com/${social.twitter_id}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-[#1DA1F2] transition-colors">
                    <Twitter className="w-5 h-5" />
                  </a>
                )}
                {movie.homepage && (
                  <a href={movie.homepage} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-primary transition-colors">
                    <Globe className="w-5 h-5" />
                  </a>
                )}
              </div>
            </div>
            
            {/* Studio Logos Area */}
            {movie.production_companies?.some(c => c.logo_path) && (
              <div className="flex flex-wrap gap-8 pt-8 items-center opacity-40 hover:opacity-80 transition-opacity">
                {movie.production_companies.filter(c => c.logo_path).slice(0, 3).map(company => (
                  <img key={company.id} src={`${IMG_BASE}/w154${company.logo_path}`} alt={company.name} className="h-8 w-auto brightness-0 invert object-contain" />
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Saga Collection (Sagas) */}
        {collection && (
          <section className="mt-20">
            <h2 className="text-2xl font-display font-black tracking-tighter text-foreground mb-8 uppercase italic flex items-center gap-3">
               <div className="w-1.5 h-7 bg-primary rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
               Part of the {collection.name}
            </h2>
            <div className="relative rounded-3xl overflow-hidden border border-white/5 bg-white/[0.02]">
              <div className="absolute inset-0 opacity-20">
                <img src={backdropUrl(collection.backdrop_path)} className="w-full h-full object-cover blur-sm" />
              </div>
              <div className="relative p-8 md:p-12 flex flex-col md:flex-row gap-8 items-center">
                 <img src={posterUrl(collection.poster_path)} className="w-40 md:w-48 rounded-xl shadow-2xl border border-white/10" />
                 <div className="flex-1 space-y-4">
                    <h3 className="text-3xl md:text-5xl font-black text-white italic tracking-tighter uppercase">{collection.name}</h3>
                    <p className="text-white/70 font-medium leading-relaxed max-w-2xl">{collection.overview || `Explored all films in the ${collection.name} franchise. See the evolution of this cinematic saga.`}</p>
                    <div className="flex flex-wrap gap-4 pt-4">
                       {collection.parts.map((p: any) => (
                          <Link key={p.id} to={`/movie/${p.id}`} className="block group">
                            <div className="relative w-[100px] md:w-[130px] aspect-[2/3] rounded-lg overflow-hidden border border-white/10 group-hover:scale-105 transition-transform duration-300">
                               <img src={posterUrl(p.poster_path)} className="w-full h-full object-cover" />
                               <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                            <p className="text-[10px] text-white/50 font-bold mt-2 truncate w-full text-center group-hover:text-primary transition-colors">{p.title}</p>
                          </Link>
                       ))}
                    </div>
                 </div>
              </div>
            </div>
          </section>
        )}

        {/* Cast */}
        {cast.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-12"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-display font-bold text-foreground">Cast</h2>
              <div className="flex gap-2">
                <button onClick={() => scrollCast('left')} className="p-2 rounded-full glass-hover border border-white/5 active:scale-95 transition-all">
                  <ChevronLeft className="w-4 h-4 text-foreground/70" />
                </button>
                <button onClick={() => scrollCast('right')} className="p-2 rounded-full glass-hover border border-white/5 active:scale-95 transition-all">
                  <ChevronRight className="w-4 h-4 text-foreground/70" />
                </button>
              </div>
            </div>
            
            <div 
              ref={castScrollRef} 
              onMouseDown={onMouseDown}
              onMouseLeave={onMouseLeave}
              onMouseUp={onMouseUp}
              onMouseMove={onMouseMove}
              className={`flex gap-4 overflow-x-auto pb-4 scrollbar-hide scroll-smooth select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              {cast.map(person => (
                <div key={person.id} className={isDragging ? 'pointer-events-none' : ''} draggable={false}>
                  <button
                    onClick={() => setSelectedPersonId(person.id)}
                    className="flex flex-col items-center gap-2 group min-w-[100px] hover:scale-105 transition-transform"
                  >
                    <div className="w-16 h-16 md:w-20 md:w-20 rounded-full overflow-hidden border-2 border-white/5 group-hover:border-primary/50 transition-colors shadow-xl">
                      <img
                        src={posterUrl(person.profile_path, 'w185')}
                        alt={person.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        draggable={false}
                      />
                    </div>
                    <div className="text-center">
                      <p className="text-xs font-semibold text-foreground truncate w-24">{person.name}</p>
                      <p className="text-[10px] text-muted-foreground truncate w-24">{person.character}</p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        <MovieGallery movieId={movieId} />

        {/* User Reviews */}
        {reviews?.results && reviews.results.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-16"
          >
            <h2 className="text-xl font-display font-bold text-foreground mb-6 flex items-center gap-2">
              User Reviews
              <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-[10px] font-bold">
                {reviews.results.length}
              </span>
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.results.slice(0, 4).map((review) => (
                <div key={review.id} className="p-6 rounded-2xl glass-hover border border-white/5 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden border border-primary/20">
                      {review.author_details.avatar_path ? (
                        <img 
                          src={posterUrl(review.author_details.avatar_path, 'w185')} 
                          className="w-full h-full object-cover"
                          alt={review.author}
                        />
                      ) : (
                        <span className="text-primary font-bold uppercase">{review.author[0]}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-foreground">{review.author}</h4>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 fill-yellow-500 text-yellow-500" />
                        <span className="text-[10px] text-muted-foreground font-bold">
                          {review.author_details.rating ? `${review.author_details.rating}/10` : 'N/A'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-4 leading-relaxed italic">
                    "{review.content.replace(/<[^>]*>/g, '')}"
                  </p>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        {/* Similar */}
        {similar?.results && similar.results.length > 0 && (
          <div className="pb-20 mt-16">
            <MovieRow 
              title="Similar Movies" 
              movies={similar.results} 
              isLoading={!similar} 
            />
          </div>
        )}
      </div>

      {showTrailer && trailer && (
        <TrailerModal videoKey={trailer.key} onClose={() => setShowTrailer(false)} />
      )}

      <PersonModal 
        personId={selectedPersonId} 
        isOpen={selectedPersonId !== null} 
        onClose={() => setSelectedPersonId(null)} 
      />
    </div>
  );
};

export default MovieDetail;
