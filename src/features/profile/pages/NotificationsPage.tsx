import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../../store/authStore';
import { useNotificationStore } from '../../../store/notificationStore';
import type { Notification } from '../../../types';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { Bell, Package, Tag, Info } from 'lucide-react';
import { formatDate } from '../../../lib/utils';

export default function NotificationsPage() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const { notifications, loading, markAsRead } = useNotificationStore();

  useEffect(() => {
    if (user?.id) {
      // Use getState() to avoid function reference in deps causing infinite loop
      useNotificationStore.getState().fetchNotifications(user.id);
    }
  }, [user?.id]); // Only re-run when user ID changes

  const handleNotificationClick = (notif: Notification) => {
    if (!notif.is_read) {
      markAsRead(notif.id);
    }

    if (notif.type === 'order' && (notif.data as any)?.order_id) {
      navigate(`/orders/${(notif.data as any).order_id}`);
    } else if (notif.type === 'review' && (notif.data as any)?.product_id) {
      navigate(`/products/${(notif.data as any).product_id}`);
    } else if (notif.type === 'offer') {
      navigate('/home');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <Package className="text-blue-500" />;
      case 'offer': return <Tag className="text-orange-500" />;
      default: return <Info className="text-gray-500" />;
    }
  };

  if (loading && notifications.length === 0) return <LoadingSpinner size={50} />;

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h1 className="section-title" style={{ marginBottom: 20 }}>Notifications</h1>

      {notifications.length === 0 ? (
        <div className="empty-state">
          <Bell size={80} className="empty-state-icon" strokeWidth={1} />
          <h2 className="empty-state-title">No notifications</h2>
          <p className="empty-state-text">You are all caught up! Updates about orders and offers will appear here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map(notif => (
            <div
              key={notif.id}
              className={`notification-card card card-flat ${!notif.is_read ? 'unread' : ''}`}
              onClick={() => handleNotificationClick(notif)}
            >
              <div className="notif-icon-wrap">
                {getIcon(notif.type)}
              </div>
              <div className="notif-content">
                <div className="notif-header">
                  <div className="notif-meta">
                    <span className={`notif-type-badge ${notif.type}`}>
                      {notif.type === 'order' ? 'Order' : notif.type === 'offer' ? 'Offer' : 'Update'}
                    </span>
                    <h4 className="notif-title">{notif.title}</h4>
                  </div>
                  <span className="notif-time">{formatDate(notif.created_at)}</span>
                </div>
                {notif.body && <p className="notif-body">{notif.body}</p>}
              </div>
              {!notif.is_read && <div className="notif-dot" />}
            </div>
          ))}
        </div>
      )}

      <style>{`
        .notifications-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
          max-width: 800px;
          margin: 0 auto;
        }
        .notification-card {
          display: flex;
          gap: 16px;
          padding: 16px;
          cursor: pointer;
          transition: var(--transition);
          position: relative;
        }
        .notification-card:hover {
          background: var(--surface-hover);
        }
        .notif-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          width: 100%;
        }
        .notif-meta {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .notif-type-badge {
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          background: #f1f5f9;
          color: #64748b;
          padding: 2px 6px;
          border-radius: 4px;
          width: fit-content;
          letter-spacing: 0.05em;
        }
        .notif-type-badge.order { background: #eff6ff; color: #3b82f6; }
        .notif-type-badge.offer { background: #fff7ed; color: #f97316; }
        
        .notification-card.unread {
          background: var(--primary-50);
          border-color: var(--primary-light);
        }
        .notif-icon-wrap {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: var(--surface);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(0,0,0,0.05);
        }
        .text-blue-500 { color: #3b82f6; }
        .text-orange-500 { color: #f97316; }
        .text-gray-500 { color: #6b7280; }
        
        .notif-content {
          flex: 1;
        }
        .notif-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 4px;
        }
        .notif-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--text-primary);
        }
        .notif-body {
          font-size: 14px;
          color: var(--text-secondary);
          line-height: 1.4;
        }
        .notif-time {
          font-size: 12px;
          color: var(--text-muted);
          white-space: nowrap;
          margin-left: 12px;
        }
        .notif-dot {
          position: absolute;
          top: 16px;
          right: 16px;
          width: 10px;
          height: 10px;
          background: var(--primary);
          border-radius: 50%;
        }
        
        /* Dark mode overrides */
        .dark .notification-card.unread {
          background: rgba(233, 30, 99, 0.1);
        }
      `}</style>
    </div>
  );
}
