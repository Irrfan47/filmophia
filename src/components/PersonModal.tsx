import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { usePersonDetails, usePersonMovieCredits, usePersonSocial } from '@/hooks/use-movies';
import { posterUrl } from '@/lib/tmdb';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Calendar, MapPin, Star, User, Instagram, Facebook, Twitter, Globe } from 'lucide-react';
import { MovieCard } from './MovieCard';
import { Skeleton } from './ui/skeleton';

interface PersonModalProps {
  personId: number | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PersonModal: React.FC<PersonModalProps> = ({ personId, isOpen, onClose }) => {
  const { data: person, isLoading: isPersonLoading } = usePersonDetails(personId as number);
  const { data: credits, isLoading: isCreditsLoading } = usePersonMovieCredits(personId as number);
  const { data: social } = usePersonSocial(personId as number);

  if (!personId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col p-0 border-white/10 glass">
        <DialogHeader className="sr-only">
          <DialogTitle>{person?.name || 'Actor Details'}</DialogTitle>
        </DialogHeader>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto w-full custom-scrollbar">
          <div className="p-6 md:p-12 pb-24">
            {isPersonLoading ? (
              <div className="flex flex-col md:flex-row gap-8">
                <Skeleton className="w-48 h-72 rounded-2xl shrink-0" />
                <div className="flex-1 space-y-4">
                  <Skeleton className="h-10 w-64" />
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <div className="space-y-2 pt-4">
                    <Skeleton className="h-32 w-full" />
                  </div>
                </div>
              </div>
            ) : person && (
              <div className="space-y-12">
                <div className="flex flex-col md:flex-row gap-10">
                  {/* Photo */}
                  <div className="flex-shrink-0 mx-auto md:mx-0">
                    <div className="relative group">
                      <img
                        src={posterUrl(person.profile_path, 'h632')}
                        alt={person.name}
                        className="w-56 md:w-64 h-auto rounded-3xl shadow-[0_0_50px_rgba(0,0,0,0.5)] border border-white/5 group-hover:scale-[1.02] transition-transform duration-500"
                      />
                      <div className="absolute inset-0 rounded-3xl ring-inset ring-1 ring-white/10 group-hover:ring-primary/30 transition-all" />
                    </div>
                  </div>

                  {/* Info */}
                  <div className="flex-1 space-y-6">
                    <div className="space-y-2">
                       <h2 className="text-4xl md:text-5xl font-display font-black text-foreground tracking-tighter uppercase italic">{person.name}</h2>
                       
                       <div className="flex flex-wrap gap-4 text-[10px] font-black uppercase tracking-widest">
                          {person.birthday && (
                            <div className="flex items-center gap-1.5 text-primary">
                              <Calendar className="w-4 h-4" />
                              <span>{person.birthday}</span>
                            </div>
                          )}
                          {person.place_of_birth && (
                            <div className="flex items-center gap-1.5 text-muted-foreground">
                              <MapPin className="w-4 h-4" />
                              <span className="truncate max-w-[200px]">{person.place_of_birth}</span>
                            </div>
                          )}
                          <div className="flex items-center gap-1.5 text-yellow-500 px-2 py-0.5 rounded-full bg-yellow-500/10 border border-yellow-500/20">
                            <Star className="w-3.5 h-3.5 fill-current" />
                            <span>{person.popularity?.toFixed(0)} Points</span>
                          </div>
                       </div>
                    </div>

                    {/* Social links */}
                    <div className="flex items-center gap-3 pt-2">
                      {social?.imdb_id && (
                        <a href={`https://www.imdb.com/name/${social.imdb_id}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-[#f3ce13] transition-colors" title="IMDb">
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
                      {social?.facebook_id && (
                        <a href={`https://facebook.com/${social.facebook_id}`} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl glass-hover border border-white/5 hover:text-[#1877F2] transition-colors">
                          <Facebook className="w-5 h-5" />
                        </a>
                      )}
                    </div>
                    
                    <div className="space-y-3">
                       <h3 className="text-xs font-black uppercase tracking-[0.3em] text-primary">Discovery Bio</h3>
                       <p className="text-foreground/80 text-base leading-relaxed font-medium bg-white/[0.02] p-6 rounded-2xl border border-white/5 italic">
                        {person.biography || 'No biography available for this artist.'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Movie Credits */}
                <div className="space-y-6 pt-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <h3 className="text-xl font-display font-bold text-foreground">Known For</h3>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-widest bg-white/5 px-2 py-1 rounded-md">{credits?.cast.length || 0} Movies</span>
                  </div>
                  
                  {isCreditsLoading ? (
                    <div className="flex gap-6 overflow-x-auto pb-4">
                      {[...Array(5)].map((_, i) => <Skeleton key={i} className="w-40 h-60 rounded-xl shrink-0" />)}
                    </div>
                  ) : (
                    <div className="flex gap-6 overflow-x-auto pb-8 scrollbar-hide">
                      {credits?.cast
                        .sort((a, b) => b.vote_count - a.vote_count)
                        .slice(0, 15)
                        .map((movie, i) => (
                          <div key={movie.id} className="w-40 shrink-0">
                            <MovieCard movie={movie} index={i} onClick={onClose} />
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
