import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ArrowLeft, X } from 'lucide-react';
import { supabase } from '../../../lib/supabase';
import type { Product } from '../../../types';
import ProductCard from '../../../components/shared/ProductCard';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

function useDebounceHook(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

export default function SearchPage() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebounceHook(query, 500);
  const { data: results = [], isLoading: loading } = useQuery({
    queryKey: ['search', debouncedQuery],
    queryFn: async () => {
      if (!debouncedQuery.trim()) {
        return [];
      }
      
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('is_active', true)
        .ilike('name', `%${debouncedQuery}%`)
        .limit(20);
        
      if (error) throw error;
      
      return (data || []) as unknown as Product[];
    },
    enabled: true
  });

  return (
    <div className="search-page">
      <div className="search-header">
        <button className="search-back" onClick={() => navigate(-1)}>
          <ArrowLeft size={24} />
        </button>
        <div className="search-input-wrap">
          <Search size={20} className="search-icon" />
          <input
            autoFocus
            type="text"
            className="search-input"
            placeholder="Search products..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {query && (
            <button className="search-clear" onClick={() => setQuery('')}>
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <div className="container" style={{ paddingTop: 20 }}>
        {loading ? (
          <LoadingSpinner size={40} />
        ) : !!debouncedQuery && results.length === 0 ? (
          <div className="empty-state">
            <Search size={60} className="empty-state-icon" strokeWidth={1} />
            <h2 className="empty-state-title">No results found</h2>
            <p className="empty-state-text">We couldn't find anything matching "{query}"</p>
          </div>
        ) : results.length > 0 ? (
          <div>
            <h3 style={{ marginBottom: 16, fontSize: 16 }}>Results for "{debouncedQuery}"</h3>
            <div className="product-grid">
              {results.map(product => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        ) : (
          <div style={{ marginTop: 40, textAlign: 'center', color: 'var(--text-muted)' }}>
            <Search size={40} style={{ margin: '0 auto 16px', opacity: 0.2 }} />
            <p>Type to start searching...</p>
          </div>
        )}
      </div>

      <style>{`
        .search-page {
          min-height: 100vh;
          background: var(--bg);
        }
        .search-header {
          display: flex;
          align-items: center;
          gap: 16px;
          height: 70px;
          padding: 0 16px;
          background: var(--surface);
          border-bottom: 1px solid var(--border-light);
          position: sticky;
          top: 0;
          z-index: 40;
        }
        .search-back {
          color: var(--text-primary);
          padding: 4px;
        }
        .search-input-wrap {
          flex: 1;
          display: flex;
          align-items: center;
          background: var(--bg);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-full);
          padding: 0 16px;
          height: 44px;
          position: relative;
        }
        .search-input-wrap:focus-within {
          border-color: var(--primary-light);
        }
        .search-icon {
          color: var(--text-muted);
          margin-right: 12px;
        }
        .search-input {
          flex: 1;
          border: none;
          background: transparent;
          outline: none;
          font-size: 15px;
          color: var(--text-primary);
          width: 100%;
        }
        .search-clear {
          color: var(--text-muted);
          padding: 4px;
        }
        .search-clear:hover {
          color: var(--text-primary);
        }
      `}</style>
    </div>
  );
}
