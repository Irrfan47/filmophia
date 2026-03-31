import { Navbar } from '@/components/Navbar';
import { HeroSlider } from '@/components/HeroSlider';
import { MovieRow } from '@/components/MovieRow';
import { useTrending, usePopular, useTopRated, useUpcoming } from '@/hooks/use-movies';

const Index = () => {
  const trending = useTrending();
  const popular = usePopular();
  const topRated = useTopRated();
  const upcoming = useUpcoming();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroSlider movies={trending.data?.results} isLoading={trending.isLoading} />
      <div className="relative z-10 -mt-16 pb-20">
        <MovieRow title="🔥 Trending This Week" movies={trending.data?.results} isLoading={trending.isLoading} />
        <MovieRow title="🎬 Popular Movies" movies={popular.data?.results} isLoading={popular.isLoading} />
        <MovieRow title="⭐ Top Rated" movies={topRated.data?.results} isLoading={topRated.isLoading} />
        <MovieRow title="🎯 Upcoming" movies={upcoming.data?.results} isLoading={upcoming.isLoading} showDate />
      </div>
    </div>
  );
};

export default Index;
