import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft, Tv } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieCard } from '@/components/MovieCard';
import { MovieRow } from '@/components/MovieRow';
import { TrailerModal } from '@/components/TrailerModal';
import { PersonModal } from '@/components/PersonModal';
import { MovieGallery } from '@/components/MovieGallery';
import { TvSeasonModal } from '@/components/TvSeasonModal';
import { DetailSkeleton } from '@/components/Skeletons';
import { useTvDetails, useMovieCredits, useMovieVideos, useSimilarMovies, useMovieReviews, useMovieKeywords, useWatchProviders, useTvSocial } from '@/hooks/use-movies';
import { useRecentlyViewed, useFavorites } from '@/hooks/use-favorites';
import { backdropUrl, posterUrl, IMG_BASE } from '@/lib/tmdb';
import { ChevronLeft, ChevronRight, Instagram, Twitter, Facebook } from 'lucide-react';
import { useDraggableScroll } from '@/hooks/use-draggable-scroll';

const TvDetail = () => {
  const { id } = useParams<{ id: string }>();
  const tvId = Number(id);
  const [showTrailer, setShowTrailer] = useState(false);
  const [selectedPersonId, setSelectedPersonId] = useState<number | null>(null);
  const [selectedSeason, setSelectedSeason] = useState<number | null>(null);
  const { ref: castScrollRef, onMouseDown, onMouseLeave, onMouseUp, onMouseMove, isDragging } = useDraggableScroll();

  const scrollCast = (direction: 'left' | 'right') => {
    if (castScrollRef.current) {
      const amount = direction === 'left' ? -400 : 400;
      castScrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const { data: tv, isLoading } = useTvDetails(tvId);
  const { data: credits } = useMovieCredits(tvId);
  const { data: videos } = useMovieVideos(tvId);
  const { data: reviews } = useMovieReviews(tvId);
  const { data: keywordsData } = useMovieKeywords(tvId);
  const { data: providersData } = useWatchProviders(tvId);
  const { data: social } = useTvSocial(tvId);
  const { addRecent } = useRecentlyViewed();
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (tvId) {
      addRecent(tvId);
      window.scrollTo(0, 0);
    }
  }, [tvId, addRecent]);

  const trailer = videos?.results?.find(v => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = credits?.cast?.slice(0, 12) || [];
  const fav = isFavorite(tvId);

  if (isLoading) return <><Navbar /><DetailSkeleton /></>;
  if (!tv) return <><Navbar /><div className="min-h-screen flex items-center justify-center text-foreground">TV Show not found</div></>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Backdrop */}
      <div className="relative h-[65vh] min-h-[500px]">
        <img src={backdropUrl(tv.backdrop_path)} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 to-transparent" />
      </div>

      {/* Content */}
      <div className="w-full max-w-[1920px] mx-auto px-6 md:px-12 -mt-64 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start"
        >
          {/* Poster */}
          <div className="flex-shrink-0">
            <img
              src={posterUrl(tv.poster_path, 'w500')}
              alt={tv.name}
              className="w-56 md:w-72 rounded-2xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/10"
            />
          </div>

          {/* Info */}
          <div className="flex-1 space-y-6 pt-12 md:pt-24">
            <div className="space-y-2">
              <Link to="/" className="inline-flex items-center gap-1 text-sm text-primary hover:underline transition-all font-bold">
                <ArrowLeft className="w-4 h-4" /> Back to Home
              </Link>
              <h1 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-foreground drop-shadow-lg">
                {tv.name}
              </h1>
              {tv.tagline && <p className="text-xl text-primary/80 italic font-medium leading-tight">"{tv.tagline}"</p>}
            </div>

            <div className="flex flex-wrap items-center gap-5 text-sm font-bold">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/10 text-yellow-500 border border-yellow-500/20">
                <Star className="w-4 h-4 fill-current" />
                {tv.vote_average.toFixed(1)}
              </span>
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 uppercase tracking-widest text-[10px]">
                <Tv className="w-4 h-4" />
                {tv.number_of_seasons} Seasons
              </span>
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Calendar className="w-4 h-4" />
                {tv.first_air_date?.slice(0, 4)}
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] border ${tv.status === 'Ended' ? 'border-red-500/50 text-red-500' : 'border-green-500/50 text-green-500'} bg-white/5`}>
                {tv.status.toUpperCase()}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {tv.genres.map(g => (
                <span key={g.id} className="px-3 py-1 text-xs font-black rounded-full bg-white/5 text-foreground border border-white/10 hover:bg-white/10 transition-colors uppercase">
                  {g.name}
                </span>
              ))}
              {keywordsData?.keywords?.slice(0, 4).map(k => (
                <span key={k.id} className="px-3 py-1 text-xs font-semibold rounded-full bg-primary/5 text-primary/70 border border-primary/10 italic">
                  #{k.name}
                </span>
              ))}
            </div>

            {/* Watch Providers */}
            {providersData?.results?.US?.flatrate && (
              <div className="flex flex-col gap-2 pt-2">
                <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-black">Available on</span>
                <div className="flex flex-wrap gap-3">
                  {providersData.results.US.flatrate.map(p => (
                    <img key={p.provider_id} src={`${IMG_BASE}/w92${p.logo_path}`} alt={p.provider_name} title={p.provider_name} className="w-10 h-10 rounded-xl shadow-xl hover:scale-110 transition-transform cursor-pointer border border-white/10" />
                  ))}
                </div>
              </div>
            )}

            <p className="text-lg text-foreground/80 leading-relaxed max-w-3xl font-medium">{tv.overview}</p>

            <div className="flex gap-4 pt-4 items-center">
              {trailer && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="flex items-center gap-3 px-10 py-4 bg-primary text-primary-foreground rounded-2xl font-black shadow-[0_10px_30px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95 transition-all"
                >
                  <Play className="w-5 h-5 fill-current" /> Watch Trailer
                </button>
              )}
              <button
                onClick={() => toggleFavorite(tvId)}
                className="flex items-center gap-3 px-8 py-4 glass-hover text-foreground rounded-2xl font-bold border border-white/10 active:scale-95 transition-all"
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
              </div>
            </div>
            
            {/* Studio Logos */}
            {tv.production_companies?.some(c => c.logo_path) && (
              <div className="flex flex-wrap gap-8 pt-8 items-center opacity-40 hover:opacity-80 transition-opacity">
                {tv.production_companies.filter(c => c.logo_path).slice(0, 3).map(company => (
                  <img key={company.id} src={`${IMG_BASE}/w154${company.logo_path}`} alt={company.name} className="h-8 w-auto brightness-0 invert object-contain" />
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Seasons Row */}
        <section className="mt-20">
          <h2 className="text-2xl font-display font-black tracking-tighter text-foreground mb-8 uppercase italic flex items-center gap-3">
             <div className="w-1.5 h-7 bg-primary rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
             Seasons
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
            {tv.seasons.map(season => (
              <div 
                key={season.id} 
                className="group cursor-pointer"
                onClick={() => setSelectedSeason(season.season_number)}
              >
                <div className="relative aspect-[2/3] rounded-xl overflow-hidden mb-3 border border-white/5 ring-primary/0 group-hover:ring-4 ring-offset-4 ring-offset-background transition-all">
                  <img src={posterUrl(season.poster_path)} alt={season.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-2">
                    <p className="text-[10px] font-black text-primary uppercase tracking-widest">{season.episode_count} Episodes</p>
                  </div>
                </div>
                <h3 className="text-sm font-bold text-foreground truncate">{season.name}</h3>
                <p className="text-[10px] text-muted-foreground font-medium">{season.air_date?.slice(0, 4)}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Cast */}
        {cast.length > 0 && (
          <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-20">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-display font-black tracking-tighter text-foreground uppercase italic flex items-center gap-3">
                 <div className="w-1.5 h-7 bg-primary rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
                 Special Cast
              </h2>
              <div className="flex gap-2">
                <button onClick={() => scrollCast('left')} className="p-3 rounded-xl glass-hover border border-white/5 active:scale-95 transition-all"><ChevronLeft className="w-5 h-5 text-foreground/70" /></button>
                <button onClick={() => scrollCast('right')} className="p-3 rounded-xl glass-hover border border-white/5 active:scale-95 transition-all"><ChevronRight className="w-5 h-5 text-foreground/70" /></button>
              </div>
            </div>
            <div ref={castScrollRef} onMouseDown={onMouseDown} onMouseLeave={onMouseLeave} onMouseUp={onMouseUp} onMouseMove={onMouseMove} className={`flex gap-6 overflow-x-auto pb-4 scrollbar-hide scroll-smooth select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
              {cast.map(person => (
                <div key={person.id} className={isDragging ? 'pointer-events-none' : ''} draggable={false}>
                  <button onClick={() => setSelectedPersonId(person.id)} className="flex flex-col items-center gap-3 group min-w-[120px] hover:scale-105 transition-transform duration-300">
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-4 border-white/5 group-hover:border-primary/50 transition-all shadow-2xl relative">
                        <img src={posterUrl(person.profile_path, 'w185')} alt={person.name} className="w-full h-full object-cover" loading="lazy" />
                        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-center group-hover:-translate-y-1 transition-transform">
                      <p className="text-sm font-black text-foreground truncate w-28 uppercase tracking-tighter">{person.name}</p>
                      <p className="text-[10px] text-primary font-bold truncate w-28 uppercase tracking-widest opacity-80">{person.character}</p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        <MovieGallery movieId={tvId} />

        {/* User Reviews */}
        {reviews?.results && reviews.results.length > 0 && (
          <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-20">
            <h2 className="text-2xl font-display font-black tracking-tighter text-foreground mb-8 uppercase italic flex items-center gap-3">
              <div className="w-1.5 h-7 bg-primary rounded-full" />
              Fan Feedback
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {reviews.results.slice(0, 4).map((review) => (
                <div key={review.id} className="p-8 rounded-3xl glass-hover border border-white/5 space-y-6 flex flex-col relative overflow-hidden group">
                  <div className="absolute bottom-0 right-0 p-2 opacity-5">
                    <Star className="w-24 h-24 text-primary fill-current" />
                  </div>
                  <div className="flex items-center gap-4 relative z-10">
                    <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-primary/30">
                      {review.author_details.avatar_path ? (
                        <img src={posterUrl(review.author_details.avatar_path, 'w185')} className="w-full h-full object-cover scale-110 active:scale-100 transition-transform" />
                      ) : (
                        <span className="text-2xl text-primary font-black uppercase">{review.author[0]}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-lg font-black text-foreground uppercase tracking-tighter">{review.author}</h4>
                      <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 w-fit mt-1">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-xs font-black">{review.author_details.rating || '8'}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-base text-foreground/70 leading-relaxed italic relative z-10 font-medium">"{review.content.replace(/<[^>]*>/g, '').slice(0, 300)}..."</p>
                </div>
              ))}
            </div>
          </motion.section>
        )}
      </div>

      {showTrailer && trailer && (
        <TrailerModal videoKey={trailer.key} onClose={() => setShowTrailer(false)} />
      )}

      <PersonModal personId={selectedPersonId} isOpen={selectedPersonId !== null} onClose={() => setSelectedPersonId(null)} />
      
      <TvSeasonModal 
        tvId={tvId} 
        seasonNumber={selectedSeason} 
        isOpen={selectedSeason !== null} 
        onClose={() => setSelectedSeason(null)} 
      />
      <div className="h-20" />
    </div>
  );
};

export default TvDetail;
