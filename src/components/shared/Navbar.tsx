
import { Link, useNavigate } from 'react-router-dom';
import { Search, Heart, ShoppingCart, Bell, User } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useCartStore } from '../../store/cartStore';
import { useNotificationStore } from '../../store/notificationStore';

export default function Navbar() {
  const { user } = useAuthStore();
  const cartCount = useCartStore(s => s.getCartCount());
  const unreadNotifs = useNotificationStore(s => s.unreadCount);
  const navigate = useNavigate();
  // const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/home" className="navbar-logo">
          <img src="/logo.png" alt="Masha Mart Logo" className="w-8 h-8 rounded-lg shadow-sm" />
          <span className="navbar-logo-text gradient-text font-black tracking-tighter">Masha<span className="text-rose-600">Mart</span></span>
        </Link>

        {/* Icons (Left Aligned) */}
        <div className="navbar-actions">
          <button className="navbar-action-btn" onClick={() => navigate('/search')} title="Search">
            <Search size={20} />
          </button>
          


          {user && (
            <>
              <Link to="/wishlist" className="navbar-action-btn" title="Wishlist">
                <Heart size={20} />
              </Link>

              <Link to="/notifications" className="navbar-action-btn" title="Notifications">
                <Bell size={20} />
                {unreadNotifs > 0 && (
                  <span className="navbar-cart-badge" style={{ background: '#FF4D4F' }}>
                    {unreadNotifs > 9 ? '9+' : unreadNotifs}
                  </span>
                )}
              </Link>
              
              <Link to="/profile" className="navbar-action-btn hidden-mobile" title="Profile">
                <User size={20} />
              </Link>
            </>
          )}

          {!user && (
            <Link to="/login" className="navbar-action-btn hidden-mobile" title="Login">
               <User size={20} />
            </Link>   
          )}

          <Link to="/cart" className="navbar-action-btn navbar-cart-btn" title="Cart">
            <ShoppingCart size={20} />
            {cartCount > 0 && (
              <span className="navbar-cart-badge">{cartCount > 9 ? '9+' : cartCount}</span>
            )}
          </Link>
        </div>
      </div>

      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 30;
          background: var(--surface);
          border-bottom: 1px solid var(--border-light);
          backdrop-filter: blur(12px);
        }
        .navbar-inner {
          display: flex;
          align-items: center;
          gap: 16px;
          height: 60px;
        }
        .navbar-logo {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 800;
          font-size: 20px;
          flex-shrink: 0;
        }
        .navbar-logo-icon {
          font-size: 24px;
        }
        .navbar-logo-text {
          font-size: 20px;
        }
        .navbar-search {
          flex: 1;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 16px;
          background: var(--bg);
          border: 1.5px solid var(--border);
          border-radius: var(--radius-full);
          color: var(--text-muted);
          font-size: 14px;
          cursor: pointer;
          transition: var(--transition);
          max-width: 500px;
        }
        .navbar-search:hover {
          border-color: var(--primary-light);
        }
        .navbar-actions {
          display: flex;
          align-items: center;
          gap: 4px;
          margin-left: auto;
        }
        .navbar-action-btn {
          position: relative;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: var(--radius-full);
          color: var(--text-secondary);
          transition: var(--transition);
        }
        .navbar-action-btn:hover {
          background: var(--surface-hover);
          color: var(--primary);
        }
        .navbar-cart-badge {
          position: absolute;
          top: 2px;
          right: 2px;
          width: 18px;
          height: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--primary);
          color: white;
          font-size: 10px;
          font-weight: 700;
          border-radius: 50%;
        }

        .mobile-only {
          display: none !important;
        }

        @media (max-width: 640px) {
          .navbar-search {
            display: none;
          }
          .mobile-only {
            display: flex !important;
          }
          .navbar-action-btn {
            width: 36px;
            height: 36px;
          }
          .navbar-logo-text {
            font-size: 17px;
          }
          .hidden-mobile {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
}
