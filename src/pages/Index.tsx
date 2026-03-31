import React from 'react';
import { Navbar } from '@/components/Navbar';
import { HomeHero } from '@/components/HomeHero';
import { MovieRow } from '@/components/MovieRow';
import { 
  useTrending, 
  usePopular, 
  useTopRated, 
  useAnimeMovies, 
  useTrendingTv, 
  usePopularTv,
  useTopRatedTv
} from '@/hooks/use-movies';
import { useRecentlyViewed } from '@/hooks/use-favorites';
import { tmdb } from '@/lib/tmdb';

// Wrapper to fetch movie details for Recently Viewed
function RecentlyViewedRow() {
  const { recent } = useRecentlyViewed();
  const [movies, setMovies] = React.useState<any[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  React.useEffect(() => {
    async function fetchRecent() {
      if (recent.length === 0) return;
      setIsLoading(true);
      try {
        const promises = recent.slice(0, 10).map(id => tmdb.details(id).catch(() => tmdb.tvDetails(id).catch(() => null)));
        const results = await Promise.all(promises);
        setMovies(results.filter(Boolean));
      } catch (e) {
        console.error(e);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecent();
  }, [recent]);

  if (recent.length === 0) return null;

  return (
    <div className="pt-4 border-t border-white/5 mt-8">
      <MovieRow title="Jump Back In" movies={movies} isLoading={isLoading} />
    </div>
  );
}

const Index = () => {
  const { data: trending } = useTrending();
  const { data: popular } = usePopular();
  const { data: topRated } = useTopRated();
  const { data: anime } = useAnimeMovies();
  const { data: trendingTv } = useTrendingTv();
  const { data: popularTv } = usePopularTv();
  const { data: topRatedTv } = useTopRatedTv();
  const { recent } = useRecentlyViewed();

  return (
    <div className="min-h-screen bg-background pb-20">
      <Navbar />
      
      {/* Dynamic Hero Section */}
      <HomeHero />

      {/* Rows Container */}
      <div className="relative z-20 -mt-12 space-y-4 md:space-y-6">
        
        {/* Recently Viewed */}
        <RecentlyViewedRow />

        {/* Trending Section */}
        <MovieRow 
          title="Trending Movies" 
          movies={trending?.results || []} 
          isLoading={!trending} 
        />
        
        {/* TV Highlights Segment */}
        <div className="pt-8 pb-4">
          <div className="px-6 md:px-12 mb-4 flex items-center gap-3">
             <div className="w-1.5 h-7 bg-primary rounded-full shadow-[0_0_15px_rgba(239,68,68,0.4)]" />
             <h2 className="text-2xl md:text-3xl font-display font-black tracking-tighter text-foreground uppercase italic px-1">
               TV <span className="text-primary italic">HUB</span>
             </h2>
          </div>
          <div className="space-y-4">
            <MovieRow 
              title="Trending Series" 
              movies={trendingTv?.results || []} 
              isLoading={!trendingTv} 
            />
            <MovieRow 
              title="Popular on TV" 
              movies={popularTv?.results || []} 
              isLoading={!popularTv} 
            />
            <MovieRow 
              title="Top Rated Shows" 
              movies={topRatedTv?.results || []} 
              isLoading={!topRatedTv} 
            />
          </div>
        </div>

        {/* Categories Section */}
        <div className="space-y-4">
          <MovieRow 
            title="Most Popular" 
            movies={popular?.results || []} 
            isLoading={!popular} 
          />
          <MovieRow 
            title="Japanese Anime" 
            movies={anime?.results || []} 
            isLoading={!anime} 
          />
          <MovieRow 
            title="Critical Acclaim" 
            movies={topRated?.results || []} 
            isLoading={!topRated} 
          />
        </div>
      </div>
    </div>
  );
};

export default Index;
