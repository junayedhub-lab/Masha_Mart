import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import type { Review } from '../../../types';
import { Star, User } from 'lucide-react';
import { formatRelativeTime } from '../../../lib/utils';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

interface ProductReviewsProps {
  productId: string;
}

export default function ProductReviews({ productId }: ProductReviewsProps) {
  const { data: reviews = [], isLoading } = useQuery({
    queryKey: ['reviews', productId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('reviews')
        .select('*, user:users(full_name, avatar_url)')
        .eq('product_id', productId)
        .eq('is_approved', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return (data || []) as Review[];
    },
    enabled: !!productId
  });

  if (isLoading) {
    return (
      <div style={{ padding: '32px 0', textAlign: 'center' }}>
        <LoadingSpinner size={30} />
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div style={{ padding: '32px 0', textAlign: 'center' }}>
        <div style={{ marginBottom: '16px', display: 'flex', justifyContent: 'center', color: 'var(--border)' }}>
          <Star size={48} strokeWidth={1} />
        </div>
        <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>No reviews yet</h3>
        <p style={{ color: 'var(--text-secondary)', marginTop: '4px', fontSize: '14px' }}>Check back later or be the first to leave a review!</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 0' }}>
      <h3 className="section-title" style={{ marginBottom: 24 }}>Customer Reviews ({reviews.length})</h3>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {reviews.map(review => (
          <div key={review.id} className="card" style={{ padding: '20px' }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ 
                  width: '40px', height: '40px', borderRadius: '50%', backgroundColor: 'var(--surface-hover)', 
                  display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 
                }}>
                  {review.user?.avatar_url ? (
                    <img src={review.user.avatar_url} alt={review.user.full_name || 'User'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <User size={20} style={{ color: 'var(--text-muted)' }} />
                  )}
                </div>
                <div>
                  <h4 style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)', margin: 0 }}>{review.user?.full_name || 'Anonymous User'}</h4>
                  <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0 }}>{formatRelativeTime(review.created_at)}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '2px' }}>
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    size={14} 
                    fill={i < review.rating ? '#FFB300' : 'transparent'} 
                    stroke={i < review.rating ? '#FFB300' : 'var(--border)'} 
                  />
                ))}
              </div>
            </div>
            
            {review.title && <h5 style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '14px', marginBottom: '8px', marginTop: 0 }}>{review.title}</h5>}
            {review.body && <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>{review.body}</p>}
            
            {review.images && review.images.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                {review.images.map((img, i) => (
                  <img key={i} src={img} alt="Review" style={{ width: '64px', height: '64px', objectFit: 'cover', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }} />
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
