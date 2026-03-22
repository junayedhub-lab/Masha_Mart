import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../store/authStore';
import type { Order } from '../../../types';
import { formatCurrency, formatDate, getOrderStatusColor } from '../../../lib/utils';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { Package, ChevronRight } from 'lucide-react';

export default function OrdersPage() {
  const { user } = useAuthStore();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!user) {
        setLoading(false); // Must set false even when user is null
        return;
      }
      try {
        const { data } = await supabase
          .from('orders')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
          
        if (data) setOrders(data as Order[]);
      } catch (err) {
        console.error('Failed to load orders:', err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [user?.id]);

  if (loading) return <LoadingSpinner size={50} />;

  if (orders.length === 0) {
    return (
      <div className="empty-state">
        <Package size={80} className="empty-state-icon" strokeWidth={1} />
        <h2 className="empty-state-title">No orders yet</h2>
        <p className="empty-state-text">When you place an order, it will appear here.</p>
        <Link to="/products" className="btn btn-primary">Start Shopping</Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <h1 className="section-title" style={{ marginBottom: 20 }}>My Orders</h1>
      
      <div className="orders-list">
        {orders.map(order => {
          const statusColor = getOrderStatusColor(order.status);
          
          return (
            <Link key={order.id} to={`/orders/${order.id}`} className="order-card card card-flat">
              <div className="order-header">
                <div className="order-meta">
                  <span className="order-number">{order.order_number}</span>
                  <span className="order-date">{formatDate(order.created_at)}</span>
                </div>
                <span className="badge" style={{ background: statusColor + '20', color: statusColor }}>
                  {order.status.replace('_', ' ').toUpperCase()}
                </span>
              </div>
              
              <div className="order-body">
                <div className="order-amount">
                  <span className="amount-label">Total Amount</span>
                  <span className="amount-value">{formatCurrency(order.total_amount)}</span>
                </div>
                <div className="order-chevron">
                  <ChevronRight size={20} color="var(--text-muted)" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      <style>{`
        .orders-list { display: flex; flex-direction: column; gap: 12px; }
        .order-card { display: block; padding: 16px; background: var(--surface); border: 1.5px solid var(--border); border-radius: var(--radius-lg); transition: var(--transition); }
        .order-card:hover { border-color: var(--primary-light); transform: translateY(-2px); box-shadow: var(--shadow-sm); }
        .order-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 16px; padding-bottom: 12px; border-bottom: 1px solid var(--border-light); }
        .order-meta { display: flex; flex-direction: column; gap: 4px; }
        .order-number { font-size: 14px; font-weight: 700; color: var(--text-primary); }
        .order-date { font-size: 12px; color: var(--text-secondary); }
        .order-body { display: flex; justify-content: space-between; align-items: center; }
        .order-amount { display: flex; flex-direction: column; }
        .amount-label { font-size: 11px; color: var(--text-secondary); text-transform: uppercase; letter-spacing: 0.5px; }
        .amount-value { font-size: 16px; font-weight: 800; color: var(--primary); }
      `}</style>
    </div>
  );
}
