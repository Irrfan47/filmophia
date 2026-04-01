import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Download, X, Maximize2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useMovieImages, useTvImages } from '@/hooks/use-movies';
import { IMG_BASE } from '@/lib/tmdb';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useDraggableScroll } from '@/hooks/use-draggable-scroll';

interface MovieGalleryProps {
  movieId: number;
  mediaType?: 'movie' | 'tv';
}

export const MovieGallery: React.FC<MovieGalleryProps> = ({ movieId, mediaType = 'movie' }) => {
  const movieImages = useMovieImages(mediaType === 'movie' ? movieId : 0);
  const tvImages = useTvImages(mediaType === 'tv' ? movieId : 0);
  
  const images = mediaType === 'movie' ? movieImages.data : tvImages.data;
  const isLoading = mediaType === 'movie' ? movieImages.isLoading : tvImages.isLoading;
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const { ref: scrollRef, onMouseDown, onMouseLeave, onMouseUp, onMouseMove, isDragging } = useDraggableScroll();

  if (isLoading || !images?.backdrops?.length) return null;

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const amount = direction === 'left' ? -500 : 500;
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
    }
  };

  const handleDownload = async (path: string) => {
    const originalUrl = `${IMG_BASE}/original${path}`;
    setIsDownloading(true);
    
    try {
      const cleanUrl = originalUrl.replace(/^https?:\/\//, '');
      const proxyUrl = `https://images.weserv.nl/?url=${cleanUrl}&output=jpg&download=filmophia-scene.jpg`;
      
      const response = await fetch(proxyUrl);
      if (!response.ok) throw new Error('Proxy fetch failed');
      
      const blob = await response.blob();
      const localUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = localUrl;
      link.download = `filmophia-scene-${movieId}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      window.URL.revokeObjectURL(localUrl);
    } catch (error) {
      console.warn('Proxy download failed, opening in new tab:', error);
      window.open(originalUrl, '_blank');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <section className="mt-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-display font-bold text-foreground tracking-tight">Movie Gallery</h2>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">{images.backdrops.length} scenes</span>
          <div className="flex gap-2">
            <button onClick={() => scroll('left')} className="p-2 rounded-full glass-hover border border-white/5 active:scale-95 transition-all">
              <ChevronLeft className="w-4 h-4 text-foreground/70" />
            </button>
            <button onClick={() => scroll('right')} className="p-2 rounded-full glass-hover border border-white/5 active:scale-95 transition-all">
              <ChevronRight className="w-4 h-4 text-foreground/70" />
            </button>
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        onMouseDown={onMouseDown}
        onMouseLeave={onMouseLeave}
        onMouseUp={onMouseUp}
        onMouseMove={onMouseMove}
        className={`flex gap-4 overflow-x-auto pb-4 scrollbar-hide scroll-smooth select-none ${isDragging ? 'cursor-grabbing' : 'cursor-grab'}`}
      >
        {images.backdrops.slice(0, 12).map((img, i) => (
          <div key={img.file_path} className={isDragging ? 'pointer-events-none' : ''} draggable={false}>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
              className="group relative flex-shrink-0 w-64 md:w-80 aspect-video rounded-xl overflow-hidden cursor-pointer"
              onClick={() => setSelectedImage(img.file_path)}
            >
              <img
                src={`${IMG_BASE}/w500${img.file_path}`}
                alt={`Scene ${i + 1}`}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 will-change-transform transform-gpu"
                loading="lazy"
                draggable={false}
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Maximize2 className="w-8 h-8 text-white/80" />
              </div>
            </motion.div>
          </div>
        ))}
      </div>

      {/* Lightbox / View Modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-5xl p-0 overflow-hidden bg-transparent border-none shadow-none flex flex-col items-center">
          <AnimatePresence>
            {selectedImage && (
              <div className="relative group">
                <img
                  src={`${IMG_BASE}/original${selectedImage}`}
                  className="max-w-full max-h-[80vh] rounded-2xl shadow-2xl object-contain border border-white/10"
                  alt="Movie Scene"
                />
                
                <div className="p-4 flex justify-center gap-4 mt-4">
                  <button
                    onClick={() => handleDownload(selectedImage)}
                    disabled={isDownloading}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-xl font-bold shadow-xl hover:bg-primary/90 transition-all scale-100 hover:scale-105 active:scale-95 disabled:opacity-70"
                  >
                    <Download className={`w-5 h-5 ${isDownloading ? 'animate-bounce' : ''}`} />
                    {isDownloading ? 'Downloading HD Scene...' : 'Download Scene (HD)'}
                  </button>
                  <button
                    onClick={() => setSelectedImage(null)}
                    disabled={isDownloading}
                    className="flex items-center gap-2 px-6 py-3 glass text-foreground rounded-xl font-bold shadow-xl hover:bg-white/10 transition-all h-full"
                  >
                    <X className="w-5 h-5" />
                    Close
                  </button>
                </div>
              </div>
            )}
          </AnimatePresence>
        </DialogContent>
      </Dialog>
    </section>
  );
};
