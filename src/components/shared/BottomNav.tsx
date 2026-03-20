import { useLocation, useNavigate } from 'react-router-dom';
import { Home, LayoutGrid, ShoppingCart, Receipt, User } from 'lucide-react';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';

const navItems = [
  { id: 'home', icon: Home, label: 'Home', path: '/home' },
  { id: 'categories', icon: LayoutGrid, label: 'Shop', path: '/categories' },
  { id: 'cart', icon: ShoppingCart, label: 'Cart', path: '/cart' },
  { id: 'orders', icon: Receipt, label: 'Orders', path: '/orders' },
  { id: 'profile', icon: User, label: 'Profile', path: '/profile' },
];

export default function BottomNav() {
  const location = useLocation();
  const navigate = useNavigate();
  const cartCount = useCartStore(s => s.getCartCount());
  const { user } = useAuthStore();

  // Hide on auth screens
  const hideRoutes = ['/', '/login', '/signup', '/forgot-password', '/onboarding'];
  if (hideRoutes.includes(location.pathname)) return null;

  const handleNav = (path: string) => {
    if (['/orders', '/profile', '/cart'].includes(path) && !user) {
      navigate('/login');
      return;
    }
    navigate(path);
  };

  return (
    <nav className="bottom-nav">
      {navItems.map(item => {
        const isActive = location.pathname === item.path ||
          (item.id === 'home' && location.pathname === '/home') ||
          (item.id === 'categories' && location.pathname.startsWith('/products'));
        
        return (
          <button
            key={item.id}
            className={`bottom-nav-item ${isActive ? 'active' : ''}`}
            onClick={() => handleNav(item.path)}
          >
            <div className="bottom-nav-icon-wrap">
              <item.icon size={22} strokeWidth={isActive ? 2.5 : 1.8} />
              {item.id === 'cart' && cartCount > 0 && (
                <span className="bottom-nav-badge">{cartCount > 9 ? '9+' : cartCount}</span>
              )}
              {isActive && <div className="bottom-nav-indicator" />}
            </div>
            <span className="bottom-nav-label">{item.label}</span>
          </button>
        );
      })}

      <style>{`
        .bottom-nav {
          position: fixed;
          bottom: 0;
          left: 0;
          right: 0;
          height: var(--bottom-nav-height);
          display: flex;
          align-items: center;
          justify-content: space-around;
          background: var(--surface);
          border-top: 1px solid var(--border-light);
          z-index: 30;
          padding-bottom: env(safe-area-inset-bottom, 0);
          backdrop-filter: blur(12px);
        }
        .bottom-nav-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 2px;
          padding: 6px 12px;
          color: var(--text-muted);
          transition: var(--transition);
          position: relative;
        }
        .bottom-nav-item.active {
          color: var(--primary);
        }
        .bottom-nav-icon-wrap {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .bottom-nav-indicator {
          position: absolute;
          top: -8px;
          left: 50%;
          transform: translateX(-50%);
          width: 24px;
          height: 3px;
          background: var(--primary);
          border-radius: 0 0 var(--radius-full) var(--radius-full);
        }
        .bottom-nav-badge {
          position: absolute;
          top: -6px;
          right: -10px;
          min-width: 16px;
          height: 16px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary);
          color: white;
          font-size: 9px;
          font-weight: 700;
          border-radius: 50%;
          padding: 0 3px;
        }
        .bottom-nav-label {
          font-size: 11px;
          font-weight: 500;
        }
        .bottom-nav-item.active .bottom-nav-label {
          font-weight: 700;
        }

        @media (min-width: 768px) {
          .bottom-nav {
            display: none;
          }
        }
      `}</style>
    </nav>
  );
}
