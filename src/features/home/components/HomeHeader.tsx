import { Search, User, Heart, ShoppingCart, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../../store/cartStore';
import { useAuthStore } from '../../../store/authStore';
import { useWishlistStore } from '../../../store/wishlistStore';
import { supabase } from '../../../lib/supabase';
import { useQuery } from '@tanstack/react-query';
import type { Category } from '../../../types';

const PRIMARY = '#E91E63';
const SECONDARY = '#FF6F00';

export default function HomeHeader() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const cartCount = useCartStore(s => s.getCartCount());
  const cartTotal = useCartStore(s => s.getCartTotal());
  const wishlistCount = useWishlistStore(s => s.items.length);

  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Fetch categories for the navigation
  const { data: categories = [] } = useQuery({
    queryKey: ['header_categories'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('display_order', { ascending: true })
        .limit(8); // Limit to top 8 for header
        
      if (error) throw error;
      return data as Category[];
    }
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-white border-b border-gray-100 shadow-sm" style={{ fontFamily: "'Nunito', 'Poppins', sans-serif" }}>
      
      {/* ─── Top Utility Bar ─── */}
      <div className="bg-gray-50 text-gray-500 text-[11px] font-semibold py-1.5 px-4 hidden md:block border-b border-gray-100">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <p>📞 Need help? Call: +880-1700-000000 | Free Shipping over ৳1,000</p>
          <div className="flex gap-4">
            <Link to="/track-order" className="hover:text-primary transition-colors">Track Order</Link>
            <Link to="/contact" className="hover:text-primary transition-colors">Contact</Link>
          </div>
        </div>
      </div>

      {/* ─── Main Header ─── */}
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between gap-4 md:gap-8">
        
        {/* Mobile Menu Button */}
        <button 
          className="md:hidden text-gray-700 hover:text-primary transition-colors p-1"
          onClick={() => setIsMobileMenuOpen(true)}
        >
          <Menu size={24} />
        </button>

        {/* Logo */}
        <Link to="/home" className="flex items-center gap-2 flex-shrink-0 group">
          <div
            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-black text-xl shadow-md transition-transform group-hover:scale-105"
            style={{ background: `linear-gradient(135deg, ${PRIMARY}, #C2185B)` }}
          >
            M
          </div>
          <div className="hidden sm:flex flex-col leading-tight mt-1">
            <span className="text-xl font-black text-gray-900 tracking-tight">
              Masha<span style={{ color: PRIMARY }}>Mart</span>
            </span>
            <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest -mt-0.5">Organic Grocery</span>
          </div>
        </Link>

        {/* Search Bar (Desktop) */}
        <div className="hidden md:block flex-1 max-w-2xl mx-auto">
          <form onSubmit={handleSearch} className="relative w-full group">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search for natural honey, dates, spices..."
              className="w-full bg-gray-50 text-sm text-gray-800 rounded-full py-3 pl-12 pr-6 border border-gray-200 outline-none transition-all placeholder:text-gray-400 focus:bg-white focus:border-rose-400 focus:ring-4 focus:ring-rose-50"
            />
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-rose-500 transition-colors" size={18} />
          </form>
        </div>

        {/* Action Icons */}
        <div className="flex items-center gap-3 md:gap-6 flex-shrink-0">
          
          {/* Account */}
          <Link to={user ? "/profile" : "/login"} className="hidden md:flex items-center gap-2 text-gray-600 hover:text-rose-600 transition-colors group">
            <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center group-hover:bg-rose-50 transition-colors">
              <User size={18} />
            </div>
            <div className="leading-tight">
              <p className="text-[10px] text-gray-400 font-semibold">{user ? 'Welcome' : 'Sign In'}</p>
              <p className="text-sm font-bold text-gray-800">{user ? user.full_name?.split(' ')[0] : 'Account'}</p>
            </div>
          </Link>

          {/* Wishlist */}
          <Link to="/wishlist" className="relative p-2 text-gray-600 hover:text-rose-600 transition-colors">
            <Heart size={22} />
            {wishlistCount > 0 && (
              <span className="absolute 0 top-0 right-0 w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ background: SECONDARY }}>
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart */}
          <Link to="/cart" className="flex items-center gap-3">
            <div className="relative p-2 text-gray-600 hover:text-rose-600 transition-colors">
              <ShoppingCart size={22} />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 w-4 h-4 rounded-full text-[10px] font-bold text-white flex items-center justify-center" style={{ background: PRIMARY }}>
                  {cartCount}
                </span>
              )}
            </div>
            <div className="hidden sm:block leading-tight text-right">
              <p className="text-[10px] text-gray-400 font-semibold">My Cart</p>
              <p className="text-sm font-bold text-gray-900">৳{cartTotal.toLocaleString()}</p>
            </div>
          </Link>
        </div>
      </div>

      {/* ─── Search Bar (Mobile) & Navigation (Desktop) ─── */}
      <div className="border-t border-gray-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 py-2 md:py-0">
          
          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="md:hidden relative w-full group -mt-1 mb-2">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search..."
              className="w-full bg-gray-50 text-sm text-gray-800 rounded-lg py-2.5 pl-10 pr-4 outline-none focus:border-rose-400 focus:bg-white border border-gray-100"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          </form>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center justify-center gap-8 py-3 overflow-x-auto hide-scrollbar">
            <Link to="/products" className="text-sm font-bold text-gray-900 hover:text-rose-600 transition-colors whitespace-nowrap">
              All Products
            </Link>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                to={`/products?category=${cat.slug}`}
                className="text-sm font-semibold text-gray-600 hover:text-rose-600 transition-colors whitespace-nowrap"
              >
                {cat.name}
              </Link>
            ))}
          </nav>

        </div>
      </div>

      {/* ─── Mobile Sidebar Overlay ─── */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm md:hidden" onClick={() => setIsMobileMenuOpen(false)}>
          <div 
            className="absolute top-0 left-0 w-3/4 max-w-sm h-full bg-white shadow-2xl flex flex-col pt-6 pb-8 px-6 overflow-y-auto animate-slide-in"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
              <span className="text-xl font-black text-gray-900 tracking-tight">
                Masha<span style={{ color: PRIMARY }}>Mart</span>
              </span>
              <button className="text-gray-400 hover:text-gray-900" onClick={() => setIsMobileMenuOpen(false)}>
                <X size={24} />
              </button>
            </div>
            
            <div className="flex flex-col gap-4">
              <Link to="/products" className="text-lg font-bold text-gray-900" onClick={() => setIsMobileMenuOpen(false)}>All Products</Link>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  to={`/products?category=${cat.slug}`}
                  className="text-base font-semibold text-gray-600"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {cat.name}
                </Link>
              ))}
            </div>

            <div className="mt-auto border-t border-gray-100 pt-6 flex flex-col gap-4">
              <Link to={user ? "/profile" : "/login"} className="flex items-center gap-3 text-gray-700 font-bold" onClick={() => setIsMobileMenuOpen(false)}>
                <User size={20} />
                {user ? 'My Account' : 'Sign In'}
              </Link>
              <div className="text-xs text-gray-400 font-semibold mt-4">For support: +880-1700-000000</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .hide-scrollbar::-webkit-scrollbar { display: none; }
        .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        @keyframes slide-in {
          from { transform: translateX(-100%); }
          to { transform: translateX(0); }
        }
        .animate-slide-in {
          animation: slide-in 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </header>
  );
}
