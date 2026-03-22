import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';
import type { Product, WishlistItem } from '../../../types';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import ProductCard from '../../../components/shared/ProductCard';
import { Heart, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { user } = useAuthStore();
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWishlist();
  }, [user?.id]); // Use user?.id to avoid re-fetch when user object reference changes

  async function fetchWishlist() {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const { data, error } = await (supabase as any)
        .from('wishlist')
        .select(`
          *,
          product:products(*)
        `)
        .eq('user_id', user.id);
      
      if (error) console.error('Error fetching wishlist:', error);
      if (data) {
        setWishlistItems(data);
      }
    } catch (err) {
      console.error('Exception fetching wishlist:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleRemove = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) return;
    
    const { error } = await (supabase as any)
      .from('wishlist')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id);

    if (error) {
      toast.error('Failed to remove item');
    } else {
      setWishlistItems(prev => prev.filter(item => item.id !== id));
      toast.success('Removed from wishlist');
    }
  };

  if (loading) return <LoadingSpinner size={50} />;

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h1 className="section-title" style={{ marginBottom: 20 }}>My Wishlist</h1>

      {wishlistItems.length === 0 ? (
        <div className="empty-state">
          <Heart size={80} className="empty-state-icon" strokeWidth={1} />
          <h2 className="empty-state-title">Your wishlist is empty</h2>
          <p className="empty-state-text">Save items you love here and buy them later.</p>
        </div>
      ) : (
        <div className="product-grid">
          {wishlistItems.map((item) => {
            const product = item.product as unknown as Product;
            if (!product) return null;
            return (
              <div key={item.id} style={{ position: 'relative' }}>
                <ProductCard product={product} />
                <button 
                  className="wishlist-remove-btn"
                  onClick={(e) => handleRemove(item.id, e)}
                  title="Remove from wishlist"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      <style>{`
        .wishlist-remove-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          z-index: 10;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255, 255, 255, 0.9);
          color: var(--error);
          border-radius: 50%;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid var(--border-light);
        }
        .wishlist-remove-btn:hover {
          background: var(--error);
          color: white;
          transform: scale(1.1);
        }
      `}</style>
    </div>
  );
}
