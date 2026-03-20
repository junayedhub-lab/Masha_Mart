import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/shared/Navbar';
import BottomNav from './components/shared/BottomNav';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useWishlistStore } from './store/wishlistStore';
import { useEffect } from 'react';
import { Toaster } from 'react-hot-toast';

import ScrollHandler from './components/shared/ScrollHandler';

function App() {
  const { initialize, initialized, user } = useAuthStore();
  const fetchCart = useCartStore(s => s.fetchCart);
  const fetchWishlist = useWishlistStore(s => s.fetchWishlist);
  const location = useLocation();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (user) {
      fetchCart();
      fetchWishlist(user.id);
    }
  }, [user, fetchCart, fetchWishlist]);

  // Hide Navbar and BottomNav on full-screen auth/onboarding pages
  const hideNavs = ['/login', '/signup', '/forgot-password', '/onboarding', '/'].includes(location.pathname);

  if (!initialized) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)' }}>
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <>
      <ScrollHandler />
      <Toaster 
        position="top-center" 
        toastOptions={{
          className: 'toast-container',
          style: {
            background: 'var(--surface)',
            color: 'var(--text-primary)',
            borderRadius: 'var(--radius)',
            border: '1px solid var(--border-light)',
          }
        }} 
      />
      
      {!hideNavs && <Navbar />}

      <main className={!hideNavs ? "page-wrapper" : ""}>
        <Outlet />
      </main>

      {!hideNavs && <BottomNav />}
    </>
  );
}

export default App;
