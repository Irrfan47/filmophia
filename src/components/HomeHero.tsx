import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Info, Volume2, VolumeX, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTrending, useMovieVideos } from '@/hooks/use-movies';
import { backdropUrl, posterUrl } from '@/lib/tmdb';

export function HomeHero() {
  const navigate = useNavigate();
  const { data: trending } = useTrending();
  const movies = trending?.results.slice(0, 5) || []; // Top 5 movies for the slider
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [showVideo, setShowVideo] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.matchMedia('(max-width: 768px)').matches);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  
  const currentMovie = movies[currentIndex];
  const { data: videos } = useMovieVideos(currentMovie?.id || 0);
  const trailer = videos?.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');

  // Reset video state when switching movies
  useEffect(() => {
    setShowVideo(false);
    
    // Check if we are on desktop
    const isDesktop = window.matchMedia('(min-width: 768px)').matches;
    if (!isDesktop) return;

    const timer = setTimeout(() => {
      if (trailer) setShowVideo(true);
    }, 2000);
    return () => clearTimeout(timer);
  }, [currentIndex, trailer]);

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % movies.length);
  }, [movies.length]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + movies.length) % movies.length);
  }, [movies.length]);

  // Auto-slide every 10 seconds if no video is playing
  useEffect(() => {
    if (showVideo) return;
    const interval = setInterval(handleNext, 8000);
    return () => clearInterval(interval);
  }, [handleNext, showVideo]);

  if (!currentMovie) return <div className="h-[80vh] bg-background animate-pulse" />;

  return (
    <div className="relative h-[90vh] w-full overflow-hidden">
      {/* Background/Video Layer */}
      <div className="absolute inset-0">
        <AnimatePresence mode="wait">
          {showVideo && trailer ? (
            <motion.div
              key={`video-${currentMovie.id}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <iframe
                src={`https://www.youtube.com/embed/${trailer.key}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${trailer.key}&rel=0&modestbranding=1&showinfo=0&iv_load_policy=3&disablekb=1&fs=0`}
                className="w-full h-full scale-[1.5] pointer-events-none"
                allow="autoplay; encrypted-media"
                title={currentMovie.title}
              />
            </motion.div>
          ) : (
            <motion.img
              key={`img-${currentMovie.id}`}
              src={isMobile 
                ? posterUrl(currentMovie.poster_path, 'w780') 
                : backdropUrl(currentMovie.backdrop_path, 'original')
              }
              alt={currentMovie.title}
              className="w-full h-full object-cover"
              initial={{ opacity: 0, scale: 1.1 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.8 }}
            />
          )}
        </AnimatePresence>
        
        {/* Overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-transparent to-transparent" />
      </div>

      {/* Navigation Arrows */}
      <div className="absolute top-1/2 -translate-y-1/2 left-4 md:left-8 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={handlePrev}
          className="p-3 rounded-full glass-hover hover:bg-white/20 transition-all border border-white/10"
        >
          <ChevronLeft className="w-6 h-6 text-white" />
        </button>
      </div>
      <div className="absolute top-1/2 -translate-y-1/2 right-4 md:right-8 z-30 opacity-0 group-hover:opacity-100 transition-opacity">
        <button 
          onClick={handleNext}
          className="p-3 rounded-full glass-hover hover:bg-white/20 transition-all border border-white/10"
        >
          <ChevronRight className="w-6 h-6 text-white" />
        </button>
      </div>

      {/* Content */}
      <div className="relative h-full w-full max-w-[1920px] mx-auto px-6 md:px-12 flex flex-col justify-center translate-y-8">
        <motion.div
           key={`content-${currentMovie.id}`}
           initial={{ opacity: 0, x: -50 }}
           animate={{ opacity: 1, x: 0 }}
           transition={{ duration: 0.6 }}
           className="max-w-xl space-y-6"
        >
          <div className="flex items-center gap-3">
            <span className="w-12 h-1 bg-primary rounded-full shadow-[0_0_10px_rgba(239,68,68,0.5)]" />
            <span className="text-xs font-black uppercase tracking-widest text-primary drop-shadow-md">
              Top Trending · {currentIndex + 1}/5
            </span>
          </div>
          
          <h1 className="text-5xl md:text-8xl font-display font-black tracking-tighter text-foreground drop-shadow-2xl leading-[0.9]">
            {currentMovie.title}
          </h1>
          
          <p className="text-lg text-foreground/80 line-clamp-3 leading-relaxed max-w-lg drop-shadow-xl font-medium">
            {currentMovie.overview}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <button 
              onClick={() => navigate(`/movie/${currentMovie.id}`)}
              className="flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-xl font-black shadow-2xl hover:scale-105 active:scale-95 transition-all group"
            >
              <Play className="w-5 h-5 fill-current" /> Play Now
            </button>
            <button 
              onClick={() => navigate(`/movie/${currentMovie.id}`)}
              className="flex items-center gap-2 px-8 py-4 glass text-foreground rounded-xl font-black shadow-2xl hover:bg-white/10 active:scale-95 transition-all"
            >
              <Info className="w-5 h-5" /> Details
            </button>
            
            <div className="flex-1" />

            <div className="flex items-center gap-3 pr-4">
              {showVideo && trailer && (
                <button 
                  onClick={() => setIsMuted(!isMuted)}
                  className="p-4 glass rounded-full hover:bg-white/10 active:scale-90 transition-all border border-white/10 shadow-xl"
                >
                  {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Progress Dots */}
      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 flex gap-3 z-30">
        {movies.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-primary' : 'w-2 bg-white/30'}`}
          />
        ))}
      </div>

      {/* Hero Fade Bottom */}
      <div className="absolute bottom-0 w-full h-32 bg-gradient-to-t from-background to-transparent z-20" />
    </div>
  );
}
