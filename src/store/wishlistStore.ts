import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { WishlistItem } from '../types';

interface WishlistState {
  items: WishlistItem[];
  loading: boolean;
  fetchWishlist: (userId: string) => Promise<void>;
  toggleWishlist: (userId: string, productId: string) => Promise<void>;
  isInWishlist: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>((set, get) => ({
  items: [],
  loading: false,

  fetchWishlist: async (userId: string) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('wishlist')
        .select('*, product:products(*)')
        .eq('user_id', userId);
      
      if (data) set({ items: data as WishlistItem[] });
    } finally {
      set({ loading: false });
    }
  },

  toggleWishlist: async (userId: string, productId: string) => {
    const { items } = get();
    const existing = items.find(i => i.product_id === productId);

    if (existing) {
      // Optimistic update
      set({ items: items.filter(i => i.id !== existing.id) });
      const { error } = await supabase.from('wishlist').delete().eq('id', existing.id);
      if (error) {
        // Rollback
        set({ items });
      }
    } else {
      // Optimistic update
      const tempId = `temp_${Date.now()}`;
      const tempItem: WishlistItem = {
        id: tempId,
        user_id: userId,
        product_id: productId,
        added_at: new Date().toISOString()
      };
      set({ items: [...items, tempItem] });
      
      const { data, error } = await supabase
        .from('wishlist')
        .insert({ user_id: userId, product_id: productId })
        .select('*, product:products(*)')
        .single();
        
      if (data) {
        set(state => ({
          items: state.items.map(i => i.id === tempId ? (data as WishlistItem) : i)
        }));
      } else if (error) {
        set({ items }); // Rollback on error
      }
    }
  },

  isInWishlist: (productId: string) => {
    return get().items.some(i => i.product_id === productId);
  }
}));
