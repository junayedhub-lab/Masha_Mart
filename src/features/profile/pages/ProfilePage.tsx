import { useAuthStore } from '../../../store/authStore';
import { User, Mail, LogOut, Settings, Package, Heart, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
  const { user, session, signOut } = useAuthStore();
  const navigate = useNavigate();

  if (!user || !session) return null;

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const menuItems = [
    { icon: Package, label: 'My Orders', path: '/orders' },
    { icon: Heart, label: 'Wishlist', path: '/wishlist' },
    { icon: MapPin, label: 'Saved Addresses', path: '/profile/addresses' },
    { icon: Settings, label: 'Account Settings', path: '/profile/settings' },
  ];

  return (
    <div className="profile-page">
      <div className="profile-header container">
        <div className="profile-avatar">
          {user.avatar_url ? (
            <img src={user.avatar_url} alt="Profile" />
          ) : (
            <User size={40} color="var(--primary-dark)" />
          )}
        </div>
        <div className="profile-info">
          <h2>{user.full_name || 'User'}</h2>
          <span className="profile-email"><Mail size={14} /> {session.user.email}</span>
        </div>
      </div>

      <div className="container" style={{ paddingTop: 24 }}>
        <div className="profile-menu card card-flat">
          {menuItems.map((item, idx) => (
            <div key={idx} className="profile-menu-item" onClick={() => navigate(item.path)}>
              <div className="pmi-icon"><item.icon size={18} /></div>
              <span className="pmi-label">{item.label}</span>
              <div className="pmi-arrow">›</div>
            </div>
          ))}
        </div>

        <button className="btn btn-danger btn-full" style={{ marginTop: 24 }} onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>

      <style>{`
        .profile-page { padding-bottom: 20px; }
        .profile-header { background: linear-gradient(135deg, var(--primary-50), var(--primary-100)); padding: 40px 20px; display: flex; align-items: center; gap: 20px; }
        .dark .profile-header { background: linear-gradient(135deg, #2d1b2e, #1a1018); }
        .profile-avatar { width: 80px; height: 80px; border-radius: 50%; background: white; display: flex; align-items: center; justify-content: center; overflow: hidden; box-shadow: var(--shadow-md); border: 2px solid var(--primary); }
        .profile-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .profile-info h2 { font-size: 20px; font-weight: 700; color: var(--text-primary); margin-bottom: 4px; }
        .profile-email { display: flex; align-items: center; gap: 6px; font-size: 13px; color: var(--text-secondary); }
        
        .profile-menu { overflow: hidden; }
        .profile-menu-item { display: flex; align-items: center; gap: 16px; padding: 16px; border-bottom: 1px solid var(--border-light); cursor: pointer; transition: var(--transition); }
        .profile-menu-item:last-child { border-bottom: none; }
        .profile-menu-item:hover { background: var(--surface-hover); padding-left: 20px; }
        .pmi-icon { color: var(--primary); display: flex; }
        .pmi-label { flex: 1; font-size: 14px; font-weight: 500; color: var(--text-primary); }
        .pmi-arrow { font-size: 20px; color: var(--text-muted); }
      `}</style>
    </div>
  );
}
