import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import type { Product } from '../../../types';
import ProductCard from '../../../components/shared/ProductCard';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

export default function ProductListingPage() {
  const [params] = useSearchParams();
  const categorySlug = params.get('category');
  const searchQuery = params.get('q');
  
  const { data: products = [], isLoading: loading } = useQuery({
    queryKey: ['products', categorySlug, searchQuery],
    queryFn: async () => {
      let query = supabase.from('products').select('*, category:categories(*)').eq('is_active', true);

      if (categorySlug) {
        // Find category ID
        const { data: cat } = await supabase.from('categories').select('id').eq('slug', categorySlug).single();
        if (cat) query = query.eq('category_id', cat.id);
      }
      if (searchQuery) {
        query = query.ilike('name', `%${searchQuery}%`);
      }

      const { data } = await query;
      return (data || []) as unknown as Product[];
    }
  });

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <div className="section-header">
        <h1 className="section-title">
          {searchQuery ? `Search Results for "${searchQuery}"` : categorySlug ? `Category: ${categorySlug.replace('-', ' ')}` : 'All Products'}
        </h1>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{products.length} items</span>
      </div>

      {loading ? (
        <LoadingSpinner size={50} />
      ) : products.length > 0 ? (
        <div className="product-grid" style={{ marginTop: 20 }}>
          {products.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-state-icon">📦</div>
          <h2 className="empty-state-title">No products found</h2>
          <p className="empty-state-text">We couldn't find any products matching your criteria.</p>
        </div>
      )}
    </div>
  );
}
