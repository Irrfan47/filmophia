import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTvSeason } from '@/hooks/use-movies';
import { posterUrl, IMG_BASE } from '@/lib/tmdb';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Play, Star, Clock, Calendar } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface TvSeasonModalProps {
  tvId: number | null;
  seasonNumber: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export const TvSeasonModal: React.FC<TvSeasonModalProps> = ({ tvId, seasonNumber, isOpen, onClose }) => {
  const { data: season, isLoading } = useTvSeason(tvId as number, seasonNumber as number);

  if (!tvId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0 border-white/10 glass">
        <DialogHeader className="p-8 pb-0">
          <DialogTitle className="text-3xl font-display font-black tracking-tighter uppercase italic flex items-center gap-3">
             <div className="w-1.5 h-7 bg-primary rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
             {season?.name || 'Season Details'}
          </DialogTitle>
          <p className="text-muted-foreground font-medium">{season?.episodes?.length || 0} Episodes • {season?.air_date?.slice(0, 4)}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto w-full custom-scrollbar p-8">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
            </div>
          ) : (
            <div className="space-y-6">
              {season?.episodes?.map((episode: any) => (
                <div key={episode.id} className="group relative flex flex-col md:flex-row gap-6 p-4 rounded-2xl glass-hover border border-white/5 hover:border-primary/20 transition-all">
                  {/* Episode Still */}
                  <div className="relative flex-shrink-0 w-full md:w-56 aspect-video rounded-xl overflow-hidden shadow-xl border border-white/10">
                    <img 
                      src={episode.still_path ? `${IMG_BASE}/w500${episode.still_path}` : '/placeholder.svg'} 
                      alt={episode.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                       <Play className="w-10 h-10 text-white fill-current" />
                    </div>
                    <div className="absolute bottom-2 left-2 px-2 py-1 bg-black/80 rounded text-[10px] font-bold text-white uppercase tracking-widest border border-white/10">
                       EP {episode.episode_number}
                    </div>
                  </div>

                  {/* Episode Info */}
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center justify-between">
                       <h3 className="text-lg font-black text-foreground group-hover:text-primary transition-colors tracking-tight uppercase italic">{episode.name}</h3>
                       <div className="flex items-center gap-1.5 text-yellow-500 px-2 py-0.5 rounded-lg bg-yellow-500/5 border border-yellow-500/10 h-fit">
                          <Star className="w-3 h-3 fill-current" />
                          <span className="text-[10px] font-black">{episode.vote_average?.toFixed(1) || '8.2'}</span>
                       </div>
                    </div>
                    
                    <div className="flex items-center gap-4 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                       <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {episode.runtime || 45} MIN</span>
                       <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {episode.air_date}</span>
                    </div>

                    <p className="text-sm text-foreground/60 line-clamp-2 leading-relaxed font-medium">
                      {episode.overview || 'The exact plot for this episode is currently being kept under wraps to prevent spoilers.'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
