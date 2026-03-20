import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import type { Category } from '../../../types';
import { useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { Search, ChevronRight, Grid } from 'lucide-react';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order');
      if (data) setCategories(data as Category[]);
      setLoading(false);
    }
    load();
  }, []);

  if (loading) return (
    <div className="loading-container">
      <LoadingSpinner size={50} />
    </div>
  );

  const rootCategories = categories.filter(c => !c.parent_id);
  const filteredRoot = rootCategories.filter(c => 
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const subCategories = activeCategory 
    ? categories.filter(c => c.parent_id === activeCategory)
    : [];

  return (
    <div className="categories-container">
      {/* Search Header */}
      <div className="categories-header sticky-header">
        <div className="container">
          <div className="search-bar-wrap">
            <Search size={18} className="search-icon" />
            <input 
              type="text" 
              placeholder="Search categories..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
      </div>

      <div className="container main-content">
        <div className="layout-grid">
          {/* Main Categories Grid */}
          <div className="categories-main">
            <h1 className="page-title">Shop by Category</h1>
            <div className="category-grid">
              {filteredRoot.map(cat => (
                <div 
                  key={cat.id} 
                  className={`category-item-card ${activeCategory === cat.id ? 'active' : ''}`}
                  onClick={() => {
                    const hasSubs = categories.some(c => c.parent_id === cat.id);
                    if (hasSubs) {
                      setActiveCategory(activeCategory === cat.id ? null : cat.id);
                    } else {
                      navigate(`/products?category=${cat.slug}`);
                    }
                  }}
                >
                  <div className="category-img-box">
                    <img src={cat.image_url || 'https://via.placeholder.com/200'} alt={cat.name} loading="lazy" />
                    <div className="overlay">
                      <ChevronRight size={20} className="arrow-icon" />
                    </div>
                  </div>
                  <div className="category-info">
                    <span className="category-name">{cat.name}</span>
                    <span className="subcategory-count">
                      {categories.filter(c => c.parent_id === cat.id).length} subcategories
                    </span>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredRoot.length === 0 && (
              <div className="empty-state">
                <Grid size={48} className="empty-icon" />
                <p>No categories found matching "{searchQuery}"</p>
              </div>
            )}
          </div>

          {/* Subcategories Dropdown/Section */}
          {activeCategory && (
            <div className="subcategories-panel animate-slide-in">
              <div className="panel-header">
                <h3>{categories.find(c => c.id === activeCategory)?.name}</h3>
                <button className="view-all-btn" onClick={() => navigate(`/products?category=${categories.find(c => c.id === activeCategory)?.slug}`)}>
                  View All Products
                </button>
              </div>
              <div className="subcategory-list">
                {subCategories.map(sub => (
                  <div 
                    key={sub.id} 
                    className="subcategory-chip"
                    onClick={() => navigate(`/products?category=${sub.slug}`)}
                  >
                    <span>{sub.name}</span>
                    <ChevronRight size={14} />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .categories-container {
          min-height: 100vh;
          background: #f8fafc;
          padding-bottom: 40px;
        }

        .sticky-header {
          position: sticky;
          top: 70px; /* Adjust based on your main Navbar height */
          z-index: 50;
          background: rgba(255, 255, 255, 0.8);
          backdrop-filter: blur(12px);
          padding: 12px 0;
          border-bottom: 1px solid rgba(0, 0, 0, 0.05);
        }

        .search-bar-wrap {
          position: relative;
          max-width: 600px;
          margin: 0 auto;
        }

        .search-icon {
          position: absolute;
          left: 16px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }

        .search-input {
          width: 100%;
          padding: 12px 16px 12px 48px;
          border-radius: 12px;
          border: 1px solid #e2e8f0;
          background: white;
          font-size: 15px;
          transition: all 0.2s;
          box-shadow: 0 1px 3px rgba(0,0,0,0.02);
        }

        .search-input:focus {
          outline: none;
          border-color: var(--primary);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .main-content {
          padding-top: 24px;
        }

        .page-title {
          font-size: 24px;
          font-weight: 800;
          color: #1e293b;
          margin-bottom: 24px;
          letter-spacing: -0.5px;
        }

        .category-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        @media (min-width: 768px) {
          .category-grid {
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
          }
        }

        @media (min-width: 1024px) {
          .category-grid {
            grid-template-columns: repeat(4, 1fr);
            gap: 24px;
          }
        }

        .category-item-card {
          background: white;
          border-radius: 20px;
          overflow: hidden;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          border: 1px solid #f1f5f9;
          position: relative;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        }

        .category-item-card:hover {
          transform: translateY(-6px);
          box-shadow: 0 12px 20px -5px rgba(0,0,0,0.1);
          border-color: rgba(0,0,0,0.1);
        }

        .category-item-card.active {
          border-color: var(--primary);
          box-shadow: 0 0 0 3px rgba(var(--primary-rgb), 0.1);
        }

        .category-img-box {
          aspect-ratio: 1;
          overflow: hidden;
          position: relative;
          background: #f1f5f9;
        }

        .category-img-box img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .category-item-card:hover .category-img-box img {
          transform: scale(1.1);
        }

        .overlay {
          position: absolute;
          inset: 0;
          background: linear-gradient(to top, rgba(0,0,0,0.4), transparent);
          display: flex;
          align-items: flex-end;
          justify-content: flex-end;
          padding: 12px;
          opacity: 0;
          transition: opacity 0.3s;
        }

        .category-item-card:hover .overlay {
          opacity: 1;
        }

        .arrow-icon {
          color: white;
          background: rgba(255,255,255,0.2);
          backdrop-filter: blur(4px);
          border-radius: 50%;
          padding: 4px;
        }

        .category-info {
          padding: 16px;
          text-align: center;
        }

        .category-name {
          display: block;
          font-weight: 700;
          font-size: 16px;
          color: #1e293b;
          margin-bottom: 4px;
        }

        .subcategory-count {
          font-size: 12px;
          color: #64748b;
        }

        .subcategories-panel {
          margin-top: 32px;
          background: white;
          border-radius: 24px;
          padding: 24px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05);
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-bottom: 12px;
          border-bottom: 1px solid #f1f5f9;
        }

        .panel-header h3 {
          font-size: 18px;
          font-weight: 700;
          color: #1e293b;
        }

        .view-all-btn {
          font-size: 13px;
          font-weight: 600;
          color: var(--primary);
          background: rgba(var(--primary-rgb), 0.05);
          padding: 8px 16px;
          border-radius: 20px;
          border: none;
          cursor: pointer;
          transition: all 0.2s;
        }

        .view-all-btn:hover {
          background: rgba(var(--primary-rgb), 0.1);
          transform: scale(1.02);
        }

        .subcategory-list {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        .subcategory-chip {
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          padding: 10px 18px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
          font-weight: 500;
          color: #475569;
        }

        .subcategory-chip:hover {
          background: white;
          border-color: var(--primary);
          color: var(--primary);
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }

        .animate-slide-in {
          animation: slideIn 0.4s cubic-bezier(0, 0, 0.2, 1);
        }

        @keyframes slideIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          color: #94a3b8;
        }

        .empty-icon {
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .loading-container {
          min-height: 400px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
      `}</style>
    </div>
  );
}
