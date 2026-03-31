import { useState, useCallback, useEffect } from 'react';

const FAVORITES_KEY = 'cineverse_favorites';
const RECENT_KEY = 'cineverse_recent';

function getStored(key: string): number[] {
  try {
    return JSON.parse(localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<number[]>(() => getStored(FAVORITES_KEY));

  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = useCallback((id: number) => {
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id]
    );
  }, []);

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
