import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { CheckCircle, Package } from 'lucide-react';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { useAuthStore } from '../../../store/authStore';

export default function OrderSuccessPage() {
  const { user } = useAuthStore();
  const { id } = useParams<{ id: string }>();
  const [orderNumber, setOrderNumber] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      if (!id) return;
      const { data } = await (supabase as any).from('orders').select('order_number').eq('id', id).single();
      if (data) setOrderNumber(data.order_number);
      setLoading(false);
    }
    load();
  }, [id]);

  if (loading) return <LoadingSpinner size={50} />;

  return (
    <div className="container" style={{ paddingTop: 40, textAlign: 'center' }}>
      <div className="card" style={{ maxWidth: 460, margin: '0 auto', padding: '40px 20px' }}>
        <CheckCircle size={80} color="var(--success)" style={{ margin: '0 auto 24px' }} strokeWidth={1.5} />
        <h1 style={{ fontSize: 24, fontWeight: 800, marginBottom: 12 }}>Order Placed!</h1>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
          Thank you for shopping with us. Your order has been successfully placed.
        </p>
        
        <div style={{ background: 'var(--bg)', padding: 16, borderRadius: 'var(--radius)', marginBottom: 32 }}>
          <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Order Number</span>
          <br/>
          <strong style={{ fontSize: 18, color: 'var(--primary)' }}>{orderNumber || 'Processing...'}</strong>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {user && (
            <Link to={`/orders`} className="btn btn-secondary btn-full">
              <Package size={18} /> View My Orders
            </Link>
          )}
          <Link to="/home" className="btn btn-primary btn-full">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
