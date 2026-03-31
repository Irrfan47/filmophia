import { Link } from 'react-router-dom';
import { Film } from 'lucide-react';
import { SearchBar } from './SearchBar';

export function Navbar() {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/[0.06]">
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <Film className="w-7 h-7 text-primary" />
          <span className="text-lg font-display font-bold gradient-text">CineVerse</span>
        </Link>

        <div className="hidden sm:flex items-center gap-6">
          <Link to="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Home</Link>
          <Link to="/search" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Explore</Link>
          <Link to="/favorites" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Favorites</Link>
        </div>

        <div className="w-64 md:w-80">
          <SearchBar />
        </div>
      </div>
    </nav>
  );
}
