import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import type { Banner, Category, Product } from '../../../types';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Pagination } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/pagination';
import ProductCard from '../../../components/shared/ProductCard';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, Zap } from 'lucide-react';
import { appConfig } from '../../../config/appConfig';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';

export default function HomePage() {
  const navigate = useNavigate();

  const { data, isLoading: loading } = useQuery({
    queryKey: ['homeData'],
    queryFn: async () => {
      const [bannersRes, categoriesRes, productsRes] = await Promise.all([
        supabase.from('banners').select('*').eq('is_active', true).order('display_order'),
        supabase.from('categories').select('*').is('parent_id', null).eq('is_active', true).order('display_order').limit(8),
        supabase.from('products').select('*').eq('is_active', true).eq('is_featured', true).limit(10)
      ]);

      return {
        banners: (bannersRes.data || []) as Banner[],
        categories: (categoriesRes.data || []) as Category[],
        featuredProducts: (productsRes.data || []) as Product[]
      };
    }
  });

  const { banners = [], categories = [], featuredProducts = [] } = data || {};

  if (loading) return <LoadingSpinner size={50} />;

  return (
    <div className="home-page">
      {/* Banner Section */}
      {appConfig.home_layout.sections.find(s => s.type === 'banner_slider')?.visible && banners.length > 0 && (
        <section className="section banner-section">
          <div className="container">
            <div className="banner-slider-wrapper">
              <Swiper
                modules={[Autoplay, Pagination]}
                pagination={{ clickable: true }}
                autoplay={appConfig.marketing.banner_auto_scroll ? {
                  delay: appConfig.marketing.banner_scroll_interval_seconds * 1000,
                  disableOnInteraction: false,
                } : false}
                loop={true}
                className="banner-swiper card card-flat"
              >
                {banners.map((banner) => (
                  <SwiperSlide key={banner.id} onClick={() => {
                    if (banner.link_type === 'category' && banner.link_value) {
                      navigate(`/products?category=${banner.link_value}`);
                    }
                  }}>
                    <div className="banner-slide">
                      <img src={banner.image_url} alt={banner.title || 'Banner'} className="banner-image" />
                      {(banner.title || banner.subtitle) && (
                        <div className="banner-content">
                          {banner.title && <h2 className="banner-title">{banner.title}</h2>}
                          {banner.subtitle && <p className="banner-subtitle">{banner.subtitle}</p>}
                        </div>
                      )}
                    </div>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
          </div>
        </section>
      )}

      {/* Categories Section */}
      {appConfig.home_layout.sections.find(s => s.type === 'categories_horizontal')?.visible && categories.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title">Categories</h2>
              <Link to="/categories" className="section-link">View All <ChevronRight size={16} /></Link>
            </div>
            <div className="h-scroll category-scroll">
              {categories.map((category) => (
                <div key={category.id} className="category-item" onClick={() => navigate(`/products?category=${category.slug}`)}>
                  <div className="category-icon-wrap">
                    <img src={category.image_url || 'https://via.placeholder.com/80'} alt={category.name} className="category-img" />
                  </div>
                  <span className="category-name">{category.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      {appConfig.home_layout.sections.find(s => s.type === 'featured_products')?.visible && featuredProducts.length > 0 && (
        <section className="section">
          <div className="container">
            <div className="section-header">
              <h2 className="section-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Zap fill="var(--warning)" color="var(--warning)" size={20} /> Featured Products
              </h2>
              <Link to="/products" className="section-link">View All <ChevronRight size={16} /></Link>
            </div>
            <div className="product-grid">
              {featuredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}

      <style>{`
        .home-page {
          padding-top: 20px;
        }
        .banner-section {
          margin-bottom: 32px;
        }
        .banner-slider-wrapper {
          border-radius: var(--radius-xl);
          overflow: hidden;
          box-shadow: var(--shadow-md);
          max-width: 1000px;
          margin: 0 auto;
        }
        .banner-slide {
          position: relative;
          aspect-ratio: 1000 / 400;
          width: 100%;
          cursor: pointer;
        }
        .banner-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .banner-content {
          position: absolute;
          inset: 0;
          background: linear-gradient(to right, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%);
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 30px;
          color: white;
        }
        .banner-title {
          font-size: 24px;
          font-weight: 800;
          margin-bottom: 8px;
          text-shadow: 0 2px 4px rgba(0,0,0,0.5);
        }
        @media (min-width: 768px) {
          .banner-title { font-size: 36px; }
        }
        .banner-subtitle {
          font-size: 14px;
          opacity: 0.9;
          max-width: 60%;
        }
        .category-scroll {
          padding: 8px 4px;
          margin: 0 -4px;
        }
        .category-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;
          width: 80px;
          cursor: pointer;
          transition: transform 0.2s;
        }
        .category-item:hover {
          transform: translateY(-2px);
        }
        .category-icon-wrap {
          width: 64px;
          height: 64px;
          border-radius: 50%;
          overflow: hidden;
          background: var(--surface);
          box-shadow: var(--shadow-sm);
          border: 1px solid var(--border-light);
          padding: 2px;
        }
        .category-img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          border-radius: 50%;
        }
        .category-name {
          font-size: 12px;
          font-weight: 500;
          text-align: center;
          color: var(--text-primary);
          line-height: 1.2;
        }

        /* Swiper custom styles */
        .swiper-pagination-bullet {
          background: rgba(255,255,255,0.5) !important;
          opacity: 1 !important;
        }
        .swiper-pagination-bullet-active {
          background: var(--primary) !important;
          width: 20px !important;
          border-radius: 10px !important;
        }
      `}</style>
    </div>
  );
}
