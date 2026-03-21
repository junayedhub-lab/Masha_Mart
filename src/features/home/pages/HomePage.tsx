import { supabase } from '../../../lib/supabase';
import { useQuery } from '@tanstack/react-query';
import type { Banner, Category, Product, Review } from '../../../types';
import HeroBanner from '../components/HeroBanner';
import HomeFooter from '../components/HomeFooter';
import CategoryCircles from '../components/CategoryCircles';
import SecondaryBanners from '../components/SecondaryBanners';
import ProductCard from '../../../components/shared/ProductCard';
import TopSellingCard from '../components/TopSellingCard';
import { ArrowRight, Star } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

const PRIMARY = '#E91E63';

export default function HomePage() {
  const navigate = useNavigate();
  const { data, isLoading, error } = useQuery({
    queryKey: ['landing_page_data'],
    queryFn: async () => {
      // Fetch Banners
      const { data: banners } = await supabase
        .from('banners')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .limit(10);

      // Fetch Categories
      const { data: categories } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .limit(10);

      // Fetch Featured Products
      const { data: featuredProducts } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(id, name, slug)
        `)
        .eq('is_active', true)
        .eq('is_featured', true)
        .limit(8);

      // Fetch All Active Products (for Category Rows)
      const { data: allProducts } = await supabase
        .from('products')
        .select(`
          *,
          category:categories(id, name, slug)
        `)
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(200);

      // Fetch Reviews
      const { data: reviews } = await supabase
        .from('reviews')
        .select('*, user:profiles(full_name, avatar_url)')
        .eq('status', 'approved')
        .order('created_at', { ascending: false })
        .limit(6);

      return {
        banners: banners as Banner[] || [],
        categories: categories as Category[] || [],
        featuredProducts: featuredProducts as Product[] || [],
        allProducts: allProducts as Product[] || [],
        reviews: reviews as Review[] || []
      };
    }
  });

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 text-gray-800 p-4">
        <h2 className="text-2xl font-bold mb-2">Oops! Something went wrong.</h2>
        <p className="text-gray-500 mb-6">{error.message}</p>
        <button onClick={() => window.location.reload()} className="bg-rose-500 text-white px-6 py-2 rounded-lg hover:bg-rose-600 transition-colors">
          Retry
        </button>
      </div>
    );
  }

  // Pre-compute Category Rows (Only categories that have at least 4 products)
  const categoryRows = data?.categories.filter(cat => {
    const catProducts = data.allProducts.filter(p => p.category_id === cat.id);
    return catProducts.length >= 1;
  }) || [];

  return (
    <div className="min-h-screen bg-white overflow-x-hidden" style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
      <main className="pb-24">

        {/* ─── Hero Section ─── */}
        {isLoading ? (
          <div className="container py-8 h-[400px]">
            <div className="w-full h-full bg-gray-100 rounded-3xl animate-pulse" />
          </div>
        ) : (
          <HeroBanner 
            banners={data?.banners ? data.banners.filter(b => b.display_order <= 1) : []} 
            staticBanner={data?.banners ? data.banners.find(b => b.display_order === 2) : undefined}
          />
        )}

        {/* ─── Category Visual Links ─── */}
        {!isLoading && data?.categories && data.categories.length > 0 && (
          <CategoryCircles categories={data.categories} />
        )}

        {/* ─── Featured Collection ─── */}
        {!isLoading && data?.featuredProducts && data.featuredProducts.length > 0 && (
          <section className="bg-gray-50 py-16 md:py-24 border-y border-gray-100">
            <div className="container">
              <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                <div>
                  <h2 className="text-3xl font-black text-gray-900 tracking-tight mb-3">Top Selling</h2>
                </div>
                <Link to="/products" className="group flex items-center gap-2 text-rose-600 font-bold hover:text-rose-700 transition-colors">
                  View full catalog <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 max-w-6xl mx-auto">
                {data.featuredProducts.slice(0, 4).map(product => (
                  <TopSellingCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}



        {/* ─── Category Specific Rows ─── */}
        {!isLoading && categoryRows.map(category => {
          const catProducts = data!.allProducts.filter(p => p.category_id === category.id);

          return (
            <section key={category.id} className="container py-12 border-b border-gray-100 last:border-0">
              <div className="flex justify-between items-center mb-10">
                <div className="flex items-center gap-4">
                  {category.image_url && (
                    <img src={category.image_url} alt={category.name} className="w-12 h-12 object-cover rounded-full shadow-sm bg-gray-50 p-1 border border-gray-200" />
                  )}
                  <h3 className="text-xl md:text-2xl font-black text-gray-900 border-l-4 border-rose-500 pl-4">{category.name}</h3>
                </div>
                <Link to={`/products?category=${category.slug}`} className="text-xs md:text-sm font-bold bg-gray-100 text-gray-600 px-4 py-1.5 rounded-full hover:bg-rose-500 hover:text-white transition-all flex items-center gap-1 group">
                  See all <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

              <div className="relative group/scroll">
                <div className="flex gap-4 md:gap-6 overflow-x-auto pb-8 hide-scrollbar snap-x snap-mandatory">
                  {catProducts.map(product => (
                    <div key={product.id} className="w-[46%] sm:w-[31%] md:w-[24%] flex-none snap-start bg-white">
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          );
        })}

        {/* ─── Secondary Banners ─── */}
        {!isLoading && data?.banners && (
          <SecondaryBanners banners={data.banners.filter(b => b.display_order === 3 || b.display_order === 4)} />
        )}

        {/* ─── Customer Testimonials ─── */}
        {!isLoading && data?.reviews && data.reviews.length > 0 && (
          <section className="bg-rose-50 py-20 mt-16 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full">
              <div className="absolute -top-32 -left-32 w-96 h-96 bg-rose-200/50 rounded-full blur-3xl mix-blend-multiply" />
              <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-amber-200/50 rounded-full blur-3xl mix-blend-multiply" />
            </div>

            <div className="relative container">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-black text-gray-900 mb-4">Loved by Our Customers</h2>
                <p className="text-gray-600 max-w-2xl mx-auto font-medium">Don't just take our word for it — read what the Masha Mart community has to say about our premium products.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
                {data.reviews.slice(0, 3).map((review) => (
                  <div key={review.id} className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-white hover:-translate-y-2 transition-transform duration-300">
                    <div className="flex gap-1 mb-5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={18} fill={i < review.rating ? PRIMARY : '#f1f5f9'} stroke="none" />
                      ))}
                    </div>
                    {/* Text block with min-height for uniform cards */}
                    <div className="min-h-[100px] mb-6 relative">
                      <span className="absolute -top-6 -left-4 text-7xl text-gray-100 font-serif leading-none select-none">"</span>
                      <p className="text-gray-600 italic font-medium relative z-10 leading-relaxed text-sm md:text-base line-clamp-4">
                        {review.title && <span className="block font-bold text-gray-800 not-italic mb-1">{review.title}</span>}
                        {review.body || "Great organic product, highly recommended!"}
                      </p>
                    </div>

                    <div className="flex items-center gap-4 pt-4 border-t border-gray-100">
                      {review.user?.avatar_url ? (
                        <img src={review.user.avatar_url} alt={review.user.full_name ?? 'User'} className="w-12 h-12 rounded-full object-cover shadow-sm bg-gray-50 border border-gray-100" />
                      ) : (
                        <div className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-black shadow-sm" style={{ background: `linear-gradient(135deg, ${PRIMARY}, #FF6F00)` }}>
                          {(review.user?.full_name ?? 'C')[0].toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-extrabold text-gray-900 text-sm">{review.user?.full_name ?? 'Happy Customer'}</p>
                        <p className="text-xs font-bold text-green-600 uppercase tracking-widest mt-0.5 opacity-80 flex items-center gap-1">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block" /> Verified
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ─── Empty state ─── */}
        {!isLoading && (data?.allProducts?.length ?? 0) === 0 && (data?.categories?.length ?? 0) === 0 && (
          <section className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 py-20 relative">
            <div className="absolute inset-0 max-w-3xl mx-auto h-full w-full bg-gradient-to-b from-rose-50 to-white -z-10 rounded-full blur-3xl opacity-50" />
            <div className="max-w-lg mx-auto bg-white p-12 rounded-3xl shadow-2xl shadow-gray-200 border border-gray-50">
              <span className="text-8xl mb-10 block drop-shadow-sm opacity-90">🌿</span>
              <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">Fresh Beginnings</h2>
              <p className="text-gray-500 text-base md:text-lg leading-relaxed mb-10">
                We're currently stocking our shelves with the purest, highest-quality natural goods. Check back soon!
              </p>
              <button
                onClick={() => navigate('/products')}
                className="font-bold px-10 py-4 rounded-xl text-white shadow-xl shadow-rose-200 transition-all hover:-translate-y-1 hover:shadow-rose-300 active:scale-95 mx-auto block w-fit"
                style={{ background: `linear-gradient(135deg, ${PRIMARY}, #C2185B)` }}
              >
                Explore Catalog
              </button>
            </div>
          </section>
        )}

      </main>

      {/* ─── Footer ─── */}
      <HomeFooter />
    </div>
  );
}
