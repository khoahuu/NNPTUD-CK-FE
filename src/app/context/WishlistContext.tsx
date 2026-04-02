import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { api } from '../../lib/api';
import { useAuth } from './AuthContext';

export interface WishlistItem {
  id: number;
  book_id: number;
  title: string;
  price: number;
  image_url: string;
  author: string;
  created_at: string;
}

interface WishlistContextType {
  wishlist: WishlistItem[];
  isInWishlist: (bookId: string) => boolean;
  toggleWishlist: (bookId: string) => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const { isAuthenticated } = useAuth();

  const fetchWishlist = useCallback(async () => {
    if (!isAuthenticated) return;
    try {
      const res = await api.get<{ success: boolean; data: WishlistItem[] }>('/wishlists');
      setWishlist(res.data);
    } catch {
      setWishlist([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) fetchWishlist();
    else setWishlist([]);
  }, [isAuthenticated, fetchWishlist]);

  const isInWishlist = (bookId: string) =>
    wishlist.some((item) => String(item.book_id) === String(bookId));

  const toggleWishlist = async (bookId: string) => {
    if (!isAuthenticated) throw new Error('unauthenticated');
    if (isInWishlist(bookId)) {
      const res = await api.delete<{ success: boolean; data: WishlistItem[] }>(`/wishlists/${bookId}`);
      setWishlist(res.data);
    } else {
      const res = await api.post<{ success: boolean; data: WishlistItem[] }>('/wishlists', { bookId: Number(bookId) });
      setWishlist(res.data);
    }
  };

  return (
    <WishlistContext.Provider value={{ wishlist, isInWishlist, toggleWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) throw new Error('useWishlist must be used within WishlistProvider');
  return context;
}
