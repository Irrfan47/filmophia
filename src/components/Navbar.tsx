import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { SearchBar } from './SearchBar';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { AuthModal } from './AuthModal';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { 
  Sheet, 
  SheetContent, 
  SheetHeader, 
  SheetTitle, 
  SheetTrigger 
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { User, LogOut, Settings, Heart, Menu, X, Home, Compass, Info } from 'lucide-react';

export function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const openAuth = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setIsAuthOpen(true);
    setIsMobileMenuOpen(false);
  };

  const handleLogout = async () => {
    await signOut();
    navigate('/');
    setIsMobileMenuOpen(false);
  };

  const userInitial = user?.email?.[0].toUpperCase() ?? '?';

  const NavLinks = () => (
    <>
      <Link 
        to="/" 
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all flex items-center gap-2 group"
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <Home className="w-4 h-4 md:hidden" />
        <span>Home</span>
      </Link>
      <Link 
        to="/search" 
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all flex items-center gap-2 group"
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <Compass className="w-4 h-4 md:hidden" />
        <span>Explore</span>
      </Link>
      <Link 
        to="/favorites" 
        className="text-sm font-medium text-muted-foreground hover:text-foreground transition-all flex items-center gap-2 group"
        onClick={() => setIsMobileMenuOpen(false)}
      >
        <Heart className="w-4 h-4 md:hidden" />
        <span>Favorites</span>
      </Link>
    </>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/[0.06]">
      <div className="w-full max-w-[1920px] mx-auto px-6 md:px-12 flex items-center justify-between h-16">
        {/* Left Side: Logo + Nav */}
        <div className="flex items-center gap-10">
          <Link to="/" className="flex items-center gap-3 group transition-transform active:scale-95">
            <div className="relative">
              <div className="absolute -inset-1 bg-primary/20 blur-md rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              <img src="/logo.png" alt="Filmophia" className="w-8 h-8 relative" />
            </div>
            <span className="text-xl font-display font-black tracking-tighter text-foreground block">
              FILMO<span className="text-primary italic">PHIA</span>
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <NavLinks />
          </div>
        </div>

        {/* Right Side: Search + Auth */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:block w-72">
            <SearchBar />
          </div>

          {!user ? (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => openAuth('login')} className="hidden sm:inline-flex">Login</Button>
              <Button size="sm" onClick={() => openAuth('signup')}>Sign Up</Button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full ring-offset-background transition-all hover:ring-2 ring-primary/20">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={user.user_metadata?.avatar_url} alt={user.email ?? ''} />
                      <AvatarFallback className="bg-primary text-primary-foreground">{userInitial}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal border-b border-white/10 pb-2">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.email}</p>
                      <p className="text-xs leading-none text-muted-foreground truncate opacity-70">
                        Welcome back!
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/profile')}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/favorites')}>
                    <Heart className="mr-2 h-4 w-4" />
                    <span>Favorites</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          )}

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="h-10 w-10">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-background/95 backdrop-blur-xl border-white/5 w-[300px] p-0">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-white/5">
                    <div className="flex items-center gap-3 mb-8">
                       <img src="/logo.png" className="w-6 h-6" alt="" />
                       <span className="text-lg font-display font-black tracking-tighter">
                         FILMO<span className="text-primary italic">PHIA</span>
                       </span>
                    </div>

                    <div className="space-y-1">
                      <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground pb-2">Quick Search</p>
                      <SearchBar onSelect={() => setIsMobileMenuOpen(false)} />
                    </div>
                  </div>

                  <div className="flex-1 p-6 space-y-6">
                    <div className="space-y-4">
                      <p className="text-[10px] uppercase font-bold tracking-widest text-muted-foreground">Navigation</p>
                      <div className="flex flex-col gap-4">
                        <NavLinks />
                      </div>
                    </div>

                    {!user && (
                      <div className="pt-6 border-t border-white/5 space-y-3">
                        <Button variant="outline" className="w-full justify-start gap-2" onClick={() => openAuth('login')}>
                          <User className="w-4 h-4" /> Login
                        </Button>
                        <Button className="w-full justify-start gap-2" onClick={() => openAuth('signup')}>
                          Sign Up Free
                        </Button>
                      </div>
                    )}
                  </div>

                  {user && (
                    <div className="p-6 border-t border-white/5 bg-white/[0.02]">
                       <div className="flex items-center gap-3 mb-6">
                          <Avatar className="h-10 w-10 border border-white/10">
                            <AvatarImage src={user.user_metadata?.avatar_url} />
                            <AvatarFallback>{userInitial}</AvatarFallback>
                          </Avatar>
                          <div className="overflow-hidden">
                             <p className="text-sm font-bold truncate">{user.email}</p>
                             <p className="text-[10px] text-muted-foreground">Premium Member</p>
                          </div>
                       </div>
                       <Button variant="ghost" className="w-full justify-start gap-3 text-destructive" onClick={handleLogout}>
                         <LogOut className="w-4 h-4" /> Log out
                       </Button>
                    </div>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
      <AuthModal 
        isOpen={isAuthOpen} 
        onClose={() => setIsAuthOpen(false)} 
        defaultMode={authMode} 
      />
    </nav>
  );
}
