import { Outlet, useLocation } from 'react-router-dom';
import Navbar from './components/shared/Navbar';
import BottomNav from './components/shared/BottomNav';
import { useAuthStore } from './store/authStore';
import { useCartStore } from './store/cartStore';
import { useWishlistStore } from './store/wishlistStore';
import { useEffect, useRef } from 'react';
import { Toaster } from 'react-hot-toast';
import { useNotificationStore, startNotificationListener } from './store/notificationStore';
import ScrollHandler from './components/shared/ScrollHandler';

function App() {
  const { initialize, initialized, user } = useAuthStore();
  const location = useLocation();
  // Use ref to track the notification cleanup function
  const notifCleanupRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    initialize();
  }, []); // Only run once on mount

  useEffect(() => {
    if (user) {
      // Use getState() to get stable function references - avoids stale closure issues
      useCartStore.getState().fetchCart();
      useWishlistStore.getState().fetchWishlist(user.id);
      useNotificationStore.getState().fetchNotifications(user.id);
      
      // Start real-time notifications and store cleanup fn
      if (notifCleanupRef.current) {
        notifCleanupRef.current(); // cleanup previous listener first
      }
      notifCleanupRef.current = (startNotificationListener as any)(user.id);

      return () => {
        if (notifCleanupRef.current) {
          notifCleanupRef.current();
          notifCleanupRef.current = null;
        }
      };
    }
  }, [user?.id]); // Only re-run when user ID changes, not object reference

  // Hide Navbar and BottomNav on full-screen auth/onboarding pages
  const hideNavs = ['/login', '/signup', '/forgot-password', '/onboarding'].includes(location.pathname);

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
