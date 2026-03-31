import { useState, useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

/**
 * SQL Schema for Favorites:
 * 
 * create table public.favorites (
 *   id uuid primary key default gen_random_uuid(),
 *   user_id uuid references auth.users(id) on delete cascade not null,
 *   movie_id integer not null,
 *   created_at timestamp with time zone default timezone('utc'::text, now()) not null,
 *   unique(user_id, movie_id)
 * );
 */

const FAVORITES_KEY = 'filmophia_favorites';
const RECENT_KEY = 'filmophia_recent';

function getStored(key: string): number[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

export function useFavorites() {
  const { user } = useAuth();
  const [favorites, setFavorites] = useState<number[]>(() => getStored(FAVORITES_KEY));

  // Sync from Supabase on Login
  useEffect(() => {
    if (!user) return;

    const fetchFavorites = async () => {
      const { data, error } = await supabase
        .from('favorites')
        .select('movie_id')
        .eq('user_id', user.id);

      if (error) {
        console.error('Error fetching favorites:', error);
      } else if (data) {
        setFavorites(data.map(f => f.movie_id));
      }
    };

    fetchFavorites();
  }, [user]);

  // Sync to Local Storage
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = useCallback(async (id: number) => {
    const isAdding = !favorites.includes(id);
    
    // Update State Optimistically
    setFavorites(prev =>
      isAdding ? [...prev, id] : prev.filter(f => f !== id)
    );

    // Sync with Supabase if logged in
    if (user) {
      if (isAdding) {
        const { error } = await supabase
          .from('favorites')
          .insert({ user_id: user.id, movie_id: id });
        if (error) toast.error('Failed to save favorite to cloud');
      } else {
        const { error } = await supabase
          .from('favorites')
          .delete()
          .eq('user_id', user.id)
          .eq('movie_id', id);
        if (error) toast.error('Failed to remove favorite from cloud');
      }
    }
  }, [favorites, user]);

  const isFavorite = useCallback((id: number) => favorites.includes(id), [favorites]);

  return { favorites, toggleFavorite, isFavorite };
}

export function useRecentlyViewed() {
  const [recent, setRecent] = useState<number[]>(() => getStored(RECENT_KEY));

  const addRecent = useCallback((id: number) => {
    setRecent(prev => {
      const filtered = prev.filter(r => r !== id);
      const updated = [id, ...filtered].slice(0, 20);
      localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  return { recent, addRecent };
}
