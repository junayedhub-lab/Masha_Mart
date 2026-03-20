import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';
import type { Notification } from '../../../types';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { Bell, Package, Tag, Info } from 'lucide-react';
import { formatDate } from '../../../lib/utils';
import toast from 'react-hot-toast';

export default function NotificationsPage() {
  const { user } = useAuthStore();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNotifications() {
      if (!user) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await (supabase as any)
          .from('notifications')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        if (error) console.error('Error fetching notifications:', error);
        if (data) setNotifications(data);
      } catch (err) {
        console.error('Exception fetching notifications:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchNotifications();
  }, [user]);

  const markAsRead = async (id: string, is_read: boolean) => {
    if (is_read) return; // already read
    
    // Optimistic update
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    
    const { error } = await (supabase as any)
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id);
      
    if (error) {
      toast.error('Failed to update notification');
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'order': return <Package className="text-blue-500" />;
      case 'offer': return <Tag className="text-orange-500" />;
      default: return <Info className="text-gray-500" />;
    }
  };

  if (loading) return <LoadingSpinner size={50} />;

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
              onClick={() => markAsRead(notif.id, notif.is_read)}
            >
              <div className="notif-icon-wrap">
                {getIcon(notif.type)}
              </div>
              <div className="notif-content">
                <div className="notif-header">
                  <h4 className="notif-title">{notif.title}</h4>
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
