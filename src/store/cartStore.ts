import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import type { CartItem, Product, ProductVariant } from '../types';

interface CartState {
  items: CartItem[];
  loading: boolean;

  fetchCart: () => Promise<void>;
  addToCart: (productId: string, variantId?: string | null, quantity?: number) => Promise<{ error: string | null }>;
  updateQuantity: (cartItemId: string, quantity: number) => Promise<void>;
  removeFromCart: (cartItemId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  getCartCount: () => number;
  getCartTotal: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      loading: false,

      fetchCart: async () => {
        set({ loading: true });
        try {
          const { data: { user } } = await supabase.auth.getUser();
          
          if (user) {
            const { data } = await (supabase as any)
              .from('cart')
              .select(`
                *,
                product:products(*),
                variant:product_variants(*)
              `)
              .order('added_at', { ascending: false });

            if (data) {
              set({ items: data as unknown as CartItem[] });
            }
          }
          // If no user, rely exactly on the current persisted local storage items.
        } finally {
          set({ loading: false });
        }
      },

      addToCart: async (productId: string, variantId?: string | null, quantity: number = 1) => {
        const { data: { user } } = await supabase.auth.getUser();

        // Check if item already exists locally
        const existing = get().items.find(
          item => item.product_id === productId && item.variant_id === (variantId || null)
        );

        if (existing) {
          await get().updateQuantity(existing.id, existing.quantity + quantity);
          return { error: null };
        }

        if (user) {
          const { error } = await (supabase as any).from('cart').insert({
            user_id: user.id,
            product_id: productId,
            variant_id: variantId || null,
            quantity,
          });

          if (error) return { error: error.message };
          await get().fetchCart();
        } else {
          // Guest Cart Implementation: Manually fetch product and push.
          const { data: product } = await (supabase as any).from('products').select('*').eq('id', productId).single();
          const { data: variant } = variantId ? await (supabase as any).from('product_variants').select('*').eq('id', variantId).single() : { data: null };
          
          if (product) {
            set({
              items: [{
                id: crypto.randomUUID(),
                product_id: productId,
                variant_id: variantId || null,
                quantity,
                product: product as any,
                variant: variant as any,
                added_at: new Date().toISOString()
              } as unknown as CartItem, ...get().items]
            });
          }
        }
        return { error: null };
      },

      updateQuantity: async (cartItemId: string, quantity: number) => {
        if (quantity <= 0) {
          await get().removeFromCart(cartItemId);
          return;
        }

        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await (supabase as any).from('cart').update({ quantity }).eq('id', cartItemId);
        }
        
        set({
          items: get().items.map(item =>
            item.id === cartItemId ? { ...item, quantity } : item
          ),
        });
      },

      removeFromCart: async (cartItemId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await (supabase as any).from('cart').delete().eq('id', cartItemId);
        }
        set({ items: get().items.filter(item => item.id !== cartItemId) });
      },

      clearCart: async () => {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          await (supabase as any).from('cart').delete().eq('user_id', user.id);
        }
        set({ items: [] });
      },

      getCartCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      getCartTotal: () =>
        get().items.reduce((sum, item) => {
          const price = (item.product as unknown as Product)?.price || 0;
          const modifier = (item.variant as unknown as ProductVariant)?.price_modifier || 0;
          return sum + (price + modifier) * item.quantity;
        }, 0),
    }),
    {
      name: 'masha-mart-cart',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
