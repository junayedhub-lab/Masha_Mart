import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import toast from 'react-hot-toast';
import type { Notification } from '../types';

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  fetchNotifications: (userId: string) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllRead: (userId: string) => Promise<void>;
}

export const useNotificationStore = create<NotificationState>((set) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,

  fetchNotifications: async (userId) => {
    set({ loading: true });
    try {
      const { data } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);
      
      if (data) {
        set({ 
          notifications: data as Notification[], 
          unreadCount: (data as any[]).filter((n: any) => !n.is_read).length 
        });
      }
    } catch (err) {
      console.error('fetchNotifications error:', err);
    } finally {
      set({ loading: false });
    }
  },

  markAsRead: async (id) => {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('id', id);
    if (!error) {
      set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, is_read: true } : n),
        unreadCount: Math.max(0, state.unreadCount - 1)
      }));
    }
  },

  markAllRead: async (userId) => {
    const { error } = await supabase.from('notifications').update({ is_read: true }).eq('user_id', userId).eq('is_read', false);
    if (!error) {
      set(state => ({
        notifications: state.notifications.map(n => ({ ...n, is_read: true })),
        unreadCount: 0
      }));
    }
  }
}));

export const startNotificationListener = (userId: string) => {
  const channel = supabase
    .channel(`user-notifications-${userId}`)
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'notifications' },
      (payload: any) => {
        const n = payload.new as Notification;
        
        // Only show notifications for this specific user
        if (n.user_id !== userId) return;
        
        // Update local store
        const state = useNotificationStore.getState();
        useNotificationStore.setState({
          notifications: [n, ...state.notifications].slice(0, 50),
          unreadCount: state.unreadCount + 1
        });

        // Show clickable toast
        toast.custom(
          (t) => (
            <div 
              style={{ 
                cursor: 'pointer',
                background: 'var(--surface, #fff)',
                color: 'var(--text-primary, #000)',
                padding: '12px 16px',
                borderRadius: '8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                border: '1px solid var(--border-light, #eee)'
              }}
              onClick={() => {
                toast.dismiss(t.id);
                if (n.type === 'order' && n.data?.order_id) {
                  window.location.href = `/orders/${n.data.order_id}`;
                } else if (n.type === 'review' && n.data?.product_id) {
                  window.location.href = `/products/${n.data.product_id}`;
                } else {
                  window.location.href = '/notifications';
                }
              }}
            >
              <div style={{ fontSize: '20px' }}>
                {n.type === 'order' ? '🛍️' : '🔔'}
              </div>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '14px' }}>{n.title}</div>
                {n.body && <div style={{ fontSize: '12px', opacity: 0.8 }}>{n.body}</div>}
              </div>
            </div>
          ),
          { duration: 6000 }
        );
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
};
