import { useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Calendar, Play, Heart, ArrowLeft, Tv, Globe, Instagram, Twitter, Facebook, ExternalLink, Info } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Navbar } from '@/components/Navbar';
import { MovieRow } from '@/components/MovieRow';
import { TrailerModal } from '@/components/TrailerModal';
import { PersonModal } from '@/components/PersonModal';
import { MovieGallery } from '@/components/MovieGallery';
import { TvSeasonModal } from '@/components/TvSeasonModal';
import { DetailSkeleton } from '@/components/Skeletons';
import { 
  useTvDetails, 
  useTvCredits, 
  useTvVideos, 
  useSimilarTv, 
  useTvReviews, 
  useTvKeywords, 
  useTvWatchProviders, 
  useTvSocial 
} from '@/hooks/use-movies';
import { useRecentlyViewed, useFavorites } from '@/hooks/use-favorites';
import { backdropUrl, posterUrl, IMG_BASE } from '@/lib/tmdb';
import { ChevronLeft, ChevronRight } from 'lucide-react';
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
  const { data: credits } = useTvCredits(tvId);
  const { data: videos } = useTvVideos(tvId);
  const { data: similar } = useSimilarTv(tvId);
  const { data: reviews } = useTvReviews(tvId);
  const { data: keywordsData } = useTvKeywords(tvId);
  const { data: providersData } = useTvWatchProviders(tvId);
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
  const cast = credits?.cast?.slice(0, 15) || [];
  const fav = isFavorite(tvId);

  if (isLoading) return <><Navbar /><DetailSkeleton /></>;
  if (!tv) return <><Navbar /><div className="min-h-screen flex items-center justify-center text-foreground font-display font-bold">TV Show not found</div></>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Backdrop */}
      <div className="relative h-[45vh] md:h-[65vh] min-h-[400px] md:min-h-[500px]">
        <img src={backdropUrl(tv.backdrop_path)} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 to-transparent" />
      </div>

      {/* Content */}
      <div className="w-full max-w-[1920px] mx-auto px-6 md:px-12 -mt-32 md:-mt-64 relative z-10">
        <motion.div 
          initial={{ opacity: 0, y: 30 }} 
          animate={{ opacity: 1, y: 0 }} 
          className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-start"
        >
          {/* Poster Container */}
          <div className="flex-shrink-0 group">
            <div className="relative">
               <img
                  src={posterUrl(tv.poster_path, 'w500')}
                  alt={tv.name}
                  className="w-40 sm:w-56 md:w-72 rounded-3xl shadow-[0_30px_60px_rgba(0,0,0,0.7)] border border-white/10 group-hover:scale-[1.02] transition-transform duration-500"
               />
               <div className="absolute -bottom-4 -right-4 w-20 h-20 bg-primary rounded-2xl flex flex-col items-center justify-center shadow-2xl border-4 border-background rotate-12 group-hover:rotate-0 transition-transform">
                  <span className="text-2xl font-black text-white">{tv.vote_average.toFixed(1)}</span>
                  <span className="text-[10px] font-bold text-white/70 uppercase">Score</span>
               </div>
            </div>
            
            {/* Network Logos */}
            {tv.networks?.length > 0 && (
              <div className="mt-12 flex flex-col gap-3">
                 <span className="text-[10px] uppercase font-black tracking-widest text-muted-foreground ml-2">Network</span>
                 <div className="flex flex-wrap gap-4 items-center">
                    {tv.networks.map(n => (
                       <div key={n.id} className="p-3 bg-white/5 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                          <img 
                            src={`${IMG_BASE}/w92${n.logo_path}`} 
                            alt={n.name} 
                            className="h-5 w-auto brightness-0 invert object-contain" 
                            title={n.name}
                          />
                       </div>
                    ))}
                 </div>
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="flex-1 space-y-8 pt-6 md:pt-16">
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <Link to="/" className="p-2 rounded-xl glass-hover border border-white/5 transition-all">
                  <ArrowLeft className="w-5 h-5 text-primary" />
                </Link>
                <div className="h-0.5 w-12 bg-primary/30 rounded-full" />
                <span className="text-xs font-black uppercase tracking-[0.3em] text-primary">TV Showcase</span>
              </div>
              
              <h1 className="text-3xl sm:text-5xl md:text-8xl font-display font-black tracking-tighter text-foreground leading-[0.9] md:leading-[0.8] drop-shadow-2xl">
                {tv.name}
              </h1>
              {tv.tagline && <p className="text-lg md:text-2xl text-muted-foreground italic font-medium max-w-2xl">"{tv.tagline}"</p>}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-sm font-bold">
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/5 border border-white/10">
                <Calendar className="w-4 h-4 text-primary" />
                <span>{tv.first_air_date?.slice(0, 4)} – {tv.in_production ? 'Present' : tv.last_air_date?.slice(0, 4)}</span>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/5 border border-white/10">
                 <Tv className="w-4 h-4 text-primary" />
                 <span>{tv.number_of_seasons} Seasons • {tv.number_of_episodes} eps</span>
              </div>
              <div className={`px-4 py-2 rounded-2xl border font-black uppercase tracking-widest text-[10px] ${tv.status === 'Ended' ? 'border-red-500/30 text-red-500 bg-red-500/5' : 'border-green-500/30 text-green-500 bg-green-500/5'}`}>
                {tv.status}
              </div>
              {tv.type && (
                <div className="px-4 py-2 rounded-2xl border border-blue-500/30 text-blue-400 bg-blue-500/5 font-black uppercase tracking-widest text-[10px]">
                  {tv.type}
                </div>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {tv.genres.map(g => (
                <span key={g.id} className="px-4 py-1.5 text-xs font-black rounded-xl glass border border-white/10 text-foreground uppercase tracking-tighter">
                  {g.name}
                </span>
              ))}
            </div>

            {/* Watch Providers Expanded */}
            {providersData?.results?.US && (
              <div className="space-y-4 pt-4">
                {providersData.results.US.flatrate && (
                  <div className="flex flex-col gap-3">
                    <span className="text-[10px] uppercase tracking-widest text-muted-foreground font-black flex items-center gap-2">
                      <div className="w-1 h-1 rounded-full bg-primary" /> Stream Now
                    </span>
                    <div className="flex flex-wrap gap-4">
                      {providersData.results.US.flatrate.map(p => (
                        <div key={p.provider_id} className="group relative">
                          <img 
                            src={`${IMG_BASE}/w92${p.logo_path}`} 
                            alt={p.provider_name} 
                            className="w-12 h-12 rounded-2xl shadow-2xl group-hover:scale-110 transition-transform cursor-pointer border border-white/10" 
                          />
                          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-black px-2 py-1 rounded text-[8px] font-black uppercase z-20 whitespace-nowrap pointer-events-none">
                            {p.provider_name}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <p className="text-xl text-foreground/70 leading-relaxed max-w-4xl font-medium line-clamp-6 hover:line-clamp-none transition-all cursor-default">{tv.overview}</p>

            <div className="flex flex-col sm:flex-row flex-wrap gap-4 pt-6 items-start sm:items-center">
              {trailer && (
                <button
                  onClick={() => setShowTrailer(true)}
                  className="group flex items-center justify-center gap-4 px-8 md:px-12 py-4 md:py-5 bg-primary text-primary-foreground rounded-[2rem] font-black shadow-[0_20px_40px_rgba(239,68,68,0.4)] hover:scale-105 active:scale-95 transition-all w-full sm:w-auto"
                >
                  <Play className="w-5 h-5 md:w-6 md:h-6 fill-current group-hover:animate-pulse" /> Watch Trailer
                </button>
              )}
              <button
                onClick={() => toggleFavorite(tvId)}
                className="flex items-center justify-center gap-4 px-8 md:px-10 py-4 md:py-5 glass-hover text-foreground rounded-[2rem] font-black border-2 border-white/5 active:scale-95 transition-all w-full sm:w-auto"
              >
                <Heart className={`w-5 h-5 md:w-6 md:h-6 ${fav ? 'fill-primary text-primary' : ''}`} />
                {fav ? 'On My List' : 'Add to List'}
              </button>

              <div className="flex items-center gap-5 ml-4">
                {social?.imdb_id && (
                  <a href={`https://www.imdb.com/title/${social.imdb_id}`} target="_blank" rel="noreferrer" className="p-3.5 rounded-2xl glass-hover border border-white/10 hover:text-[#f3ce13] transition-all hover:scale-110" title="IMDb View">
                    <span className="text-xs font-black italic">IMDb</span>
                  </a>
                )}
                {social?.instagram_id && (
                  <a href={`https://instagram.com/${social.instagram_id}`} target="_blank" rel="noreferrer" className="p-3.5 rounded-2xl glass-hover border border-white/10 hover:text-[#E4405F] transition-all hover:scale-110">
                    <Instagram className="w-6 h-6" />
                  </a>
                )}
                {social?.twitter_id && (
                  <a href={`https://twitter.com/${social.twitter_id}`} target="_blank" rel="noreferrer" className="p-3.5 rounded-2xl glass-hover border border-white/10 hover:text-[#1DA1F2] transition-all hover:scale-110">
                    <Twitter className="w-6 h-6" />
                  </a>
                )}
                {tv.homepage && (
                  <a href={tv.homepage} target="_blank" rel="noreferrer" className="p-3.5 rounded-2xl glass-hover border border-white/10 hover:text-primary transition-all hover:scale-110">
                    <Globe className="w-6 h-6" />
                  </a>
                )}
              </div>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-12">
               <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-primary">Origin</p>
                  <p className="text-lg font-black text-foreground uppercase">{tv.origin_country?.[0] || 'Unknown'}</p>
               </div>
               <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-primary">Runtime</p>
                  <p className="text-lg font-black text-foreground uppercase">{tv.episode_run_time?.[0] || '45'}m <span className="text-xs opacity-50 font-medium">/ep</span></p>
               </div>
               <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-primary">Languages</p>
                  <p className="text-lg font-black text-foreground uppercase truncate">{tv.spoken_languages?.[0]?.english_name || 'English'}</p>
               </div>
               <div className="p-6 rounded-3xl bg-white/5 border border-white/5 space-y-1">
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest text-primary">Next Air</p>
                  <p className="text-lg font-black text-foreground uppercase">{tv.next_episode_to_air?.air_date || 'N/A'}</p>
               </div>
            </div>
          </div>
        </motion.div>

        {/* Seasons Saga */}
        <section className="mt-32">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
             <div>
                <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-foreground uppercase italic leading-none">
                   Epic Saga
                </h2>
                <p className="text-muted-foreground mt-2 font-medium">Explore all {tv.number_of_seasons} seasons of {tv.name}</p>
             </div>
             <div className="h-px flex-1 bg-white/5 mx-8 mb-4 hidden md:block" />
             <div className="flex items-center gap-2 px-6 py-3 bg-white/5 border border-white/10 rounded-2xl">
                <Info className="w-4 h-4 text-primary" />
                <span className="text-xs font-black uppercase tracking-widest">Click to View Episodes</span>
             </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-8">
            {tv.seasons?.map(season => (
              <motion.div 
                key={season.id} 
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="group cursor-pointer"
                onClick={() => setSelectedSeason(season.season_number)}
              >
                <div className="relative aspect-[2/3] rounded-[2rem] overflow-hidden mb-4 border-2 border-white/5 ring-primary/0 group-hover:ring-8 ring-offset-[12px] ring-offset-background transition-all duration-500 shadow-2xl">
                  <img src={posterUrl(season.poster_path)} alt={season.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60" />
                  <div className="absolute bottom-4 left-4">
                    <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em] drop-shadow-md">{season.episode_count} Episodes</p>
                  </div>
                </div>
                <div className="px-2">
                   <h3 className="text-lg font-black text-foreground truncate uppercase tracking-tighter">{season.name}</h3>
                   <div className="flex items-center justify-between mt-1">
                      <p className="text-xs text-muted-foreground font-bold">{season.air_date?.slice(0, 4)}</p>
                      <div className="w-1.5 h-1.5 rounded-full bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
                   </div>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        {/* Cast & Crew Carousel */}
        {cast.length > 0 && (
          <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-32">
            <div className="flex items-center justify-between mb-12">
               <div>
                  <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-foreground uppercase italic leading-none">
                     Cast
                  </h2>
                  <p className="text-muted-foreground mt-2 font-medium">The faces behind the legends</p>
               </div>
               <div className="flex gap-3">
                 <button onClick={() => scrollCast('left')} className="p-4 rounded-2xl glass-hover border border-white/10 active:scale-95 transition-all shadow-xl"><ChevronLeft className="w-6 h-6 text-foreground" /></button>
                 <button onClick={() => scrollCast('right')} className="p-4 rounded-2xl glass-hover border border-white/10 active:scale-95 transition-all shadow-xl"><ChevronRight className="w-6 h-6 text-foreground" /></button>
               </div>
            </div>
            
            <div ref={castScrollRef} onMouseDown={onMouseDown} onMouseLeave={onMouseLeave} onMouseUp={onMouseUp} onMouseMove={onMouseMove} className={`flex gap-8 overflow-x-auto pb-12 scrollbar-hide scroll-smooth select-none px-4 ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
              {cast.map(person => (
                <div key={person.id} className={isDragging ? 'pointer-events-none' : ''} draggable={false}>
                  <button onClick={() => setSelectedPersonId(person.id)} className="flex flex-col items-center gap-4 group min-w-[140px] hover:scale-105 transition-transform duration-500">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden border-4 border-white/5 group-hover:border-primary transition-all shadow-[0_20px_40px_rgba(0,0,0,0.4)] relative">
                        <img src={posterUrl(person.profile_path, 'w185')} alt={person.name} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" loading="lazy" />
                        <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-black text-foreground truncate w-36 uppercase tracking-tighter">{person.name}</p>
                      <p className="text-[10px] text-primary font-bold truncate w-36 uppercase tracking-widest opacity-80 mt-1">{person.character}</p>
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </motion.section>
        )}

        <MovieGallery movieId={tvId} mediaType="tv" />

        {/* Similar TV Shows */}
        {similar?.results && similar.results.length > 0 && (
          <div className="mt-32 pb-20">
             <div className="mb-8">
                <h2 className="text-4xl md:text-6xl font-display font-black tracking-tighter text-foreground uppercase italic leading-none">
                   Similar Shows
                </h2>
                <div className="h-1 w-24 bg-primary mt-4 rounded-full" />
             </div>
             <MovieRow 
                title="" 
                movies={similar.results.map(s => ({ ...s, media_type: 'tv' }))} 
                isLoading={!similar} 
             />
          </div>
        )}

        {/* Fan Feedback Reviews */}
        {reviews?.results && reviews.results.length > 0 && (
          <motion.section initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="mt-24 pb-32">
            <h2 className="text-4xl font-display font-black tracking-tighter text-foreground mb-12 uppercase italic text-center">
              Fan Feedback
            </h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {reviews.results.slice(0, 4).map((review) => (
                <div key={review.id} className="p-10 rounded-[2.5rem] glass-hover border-2 border-white/5 space-y-6 flex flex-col relative overflow-hidden group hover:border-primary/20 transition-all duration-500">
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform duration-700">
                    <Star className="w-48 h-48 text-primary fill-current" />
                  </div>
                  <div className="flex items-center gap-5 relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center overflow-hidden border-2 border-primary/30 shadow-2xl">
                      {review.author_details.avatar_path ? (
                        <img src={posterUrl(review.author_details.avatar_path, 'w185')} className="w-full h-full object-cover scale-110 active:scale-100 transition-transform" />
                      ) : (
                        <span className="text-3xl text-primary font-black uppercase">{review.author[0]}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-foreground uppercase tracking-tight">{review.author}</h4>
                      <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 w-fit mt-1 shadow-lg">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-sm font-black">{review.author_details.rating || '8'}</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-lg text-foreground/80 leading-relaxed italic relative z-10 font-medium line-clamp-4">"{review.content.replace(/<[^>]*>/g, '')}"</p>
                  <div className="pt-4 border-t border-white/5 relative z-10 flex justify-between items-center">
                     <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{new Date(review.created_at).toLocaleDateString()}</span>
                     <ExternalLink className="w-4 h-4 text-white/20 group-hover:text-primary transition-colors cursor-pointer" />
                  </div>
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
