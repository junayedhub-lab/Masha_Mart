import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import type { Order, OrderItem, Review } from '../../../types';
import { appConfig } from '../../../config/appConfig';
import { formatCurrency, formatDate } from '../../../lib/utils';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { Package, CreditCard, MapPin, CheckCircle, Clock, Truck, FileText, ChevronLeft, Star, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../../store/authStore';

export default function OrderDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  // Review Modal State
  const [reviewingItem, setReviewingItem] = useState<OrderItem | null>(null);
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadOrder() {
      if (!id) {
        setLoading(false);
        return;
      }
      try {
        const { data, error } = await (supabase as any)
          .from('orders')
          .select(`
            *,
            items:order_items(*),
            payment:payments(*),
            address:addresses(*)
          `)
          .eq('id', id)
          .single();

        if (error) {
          console.error('Error fetching order:', error);
        }
        if (data) {
          setOrder(data as unknown as Order);

          // Fetch existing reviews for this order
          const { data: revData } = await (supabase as any)
            .from('reviews')
            .select('*')
            .eq('order_id', id);
          if (revData) setReviews(revData);
        }
      } catch (err) {
        console.error('Failed to load order:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOrder();
  }, [id]); // removed navigate from deps — it's stable

  const handleCancelOrder = async () => {
    if (!order) return;
    if (!window.confirm('Are you sure you want to cancel this order?')) return;

    setCancelling(true);
    const { error } = await (supabase as any)
      .from('orders')
      .update({ status: 'cancelled' })
      .eq('id', order.id);

    if (error) {
      toast.error('Failed to cancel order');
    } else {
      toast.success('Order cancelled successfully');
      setOrder({ ...order, status: 'cancelled' });
    }
    setCancelling(false);
  };

  const submitReview = async () => {
    if (!reviewingItem || !user || !order) return;
    if (rating < 1 || rating > 5) return toast.error('Please select a rating');
    setSubmittingReview(true);

    try {
      const { data, error } = await (supabase as any)
        .from('reviews')
        .insert({
          user_id: user.id,
          product_id: reviewingItem.product_id,
          order_id: order.id,
          rating,
          body: reviewText,
          is_approved: true // Auto approve or require admin approval based on your policy
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('Review submitted successfully!');
      setReviews([...reviews, data]);
      setReviewingItem(null);
      setRating(5);
      setReviewText('');
    } catch (err: any) {
      toast.error('Failed to submit review');
      console.error(err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingSpinner size={50} />;
  if (!order) return <div className="container" style={{ paddingTop: 40 }}>Order not found</div>;

  // Define timeline steps based on appConfig
  const timelineSteps = ['pending', 'confirmed', 'processing', 'shipped', 'delivered'];
  const currentStepIndex = timelineSteps.indexOf(order.status);

  // Is cancel allowed? Depends on appConfig.orders.allow_cancel_before
  const cancelDeadlineIndex = timelineSteps.indexOf(appConfig.orders.allow_cancel_before);
  const canCancel = currentStepIndex !== -1 && currentStepIndex < cancelDeadlineIndex && order.status !== 'cancelled' && order.status !== 'returned';

  const address = Array.isArray(order.address) ? order.address[0] : order.address;
  const payment = Array.isArray(order.payment) ? order.payment[0] : order.payment;

  return (
    <div className="order-details-page">
      <div className="od-header">
        <div className="container">
          <button className="btn btn-ghost btn-sm od-back-btn" onClick={() => navigate('/orders')}>
            <ChevronLeft size={16} /> Back to Orders
          </button>
          <div className="od-header-main">
            <h1 className="od-title">Order #{order.order_number}</h1>
            <span className="badge" style={{
              background: `var(--${order.status === 'delivered' ? 'success' : order.status === 'cancelled' ? 'error' : 'secondary'})`,
              color: 'white', fontSize: 13, padding: '6px 12px'
            }}>
              {order.status.toUpperCase()}
            </span>
          </div>
          <p className="od-date">Placed on {formatDate(order.created_at)}</p>
        </div>
      </div>

      <div className="container od-content">
        {/* Timeline (only if not cancelled) */}
        {order.status !== 'cancelled' && order.status !== 'returned' && (
          <div className="od-section od-timeline-card card">
            <h3 className="od-section-title">Order Status</h3>
            <div className="od-timeline">
              {timelineSteps.map((step, index) => {
                const isCompleted = currentStepIndex >= index;
                const isCurrent = currentStepIndex === index;

                let Icon = Clock;
                if (step === 'confirmed') Icon = CheckCircle;
                if (step === 'processing') Icon = Package;
                if (step === 'shipped') Icon = Truck;
                if (step === 'delivered') Icon = CheckCircle;

                return (
                  <div key={step} className={`od-timeline-step ${isCompleted ? 'completed' : ''} ${isCurrent ? 'current' : ''}`}>
                    <div className="od-timeline-icon-wrapper">
                      <div className="od-timeline-icon">
                        <Icon size={18} />
                      </div>
                      {index < timelineSteps.length - 1 && <div className="od-timeline-line" />}
                    </div>
                    <span className="od-timeline-label">{step.charAt(0).toUpperCase() + step.slice(1)}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Items */}
        <div className="od-section">
          <h3 className="od-section-group-title"><Package size={18} color="var(--primary)" /> Items Included</h3>
          <div className="od-items">
            {order.items?.map(item => {
              const review = reviews.find(r => r.product_id === item.product_id);

              return (
                <div key={item.id} className="od-item card card-flat">
                  <div className="od-item-img-wrapper">
                    <img src={item.product_image || 'https://via.placeholder.com/80'} alt={item.product_name} />
                  </div>
                  <div className="od-item-info">
                    <Link to={`/products/${item.product_id}`} className="od-item-name">{item.product_name}</Link>
                    {item.variant_info && <span className="od-item-variant">{item.variant_info}</span>}
                    <div className="od-item-meta">
                      <span className="od-item-price">{formatCurrency(item.unit_price)}</span>
                      <span className="od-item-qty">Qty: {item.quantity}</span>
                    </div>
                  </div>

                  {/* Review Action */}
                  <div className="od-item-review-wrap">
                    {order.status === 'delivered' && (
                      review ? (
                        <div className="od-item-reviewed">
                          <div className="flex items-center gap-1 text-yellow-500 mb-1">
                            {[...Array(5)].map((_, i) => <Star key={i} size={14} fill={i < review.rating ? 'currentColor' : 'none'} stroke={i < review.rating ? 'none' : 'currentColor'} />)}
                          </div>
                          <span className="text-xs text-green-600 font-medium">Reviewed</span>
                        </div>
                      ) : (
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => setReviewingItem(item)}
                        >
                          Write Review
                        </button>
                      )
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Info Grid */}
        <div className="od-info-grid">
          {/* Address */}
          <div className="od-section">
            <h3 className="od-section-group-title"><MapPin size={18} color="var(--error)" /> Delivery Address</h3>
            <div className="od-card card card-flat">
              <p className="od-address-name">{address?.full_name || 'No Name'}</p>
              <p className="od-address-street">{[address?.street, address?.upazila, address?.district].filter(Boolean).join(', ')}</p>
              <p className="od-address-phone">{address?.phone}</p>
            </div>
          </div>

          {/* Payment */}
          <div className="od-section">
            <h3 className="od-section-group-title"><CreditCard size={18} color="var(--secondary)" /> Payment</h3>
            <div className="od-card card card-flat od-row-between">
              <span className="od-payment-method">{payment?.method === 'cod' ? 'COD' : payment?.method}</span>
              <span className="badge" style={{ background: 'var(--warning-light)', color: 'var(--warning-dark)' }}>
                {payment?.status === 'pending' ? 'Pending' : payment?.status}
              </span>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="od-summary card card-flat">
          <h3 className="od-section-group-title"><FileText size={18} color="var(--info)" /> Order Summary</h3>
          <div className="od-summary-rows">
            <div className="od-summary-row"><span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span></div>
            <div className="od-summary-row"><span>Shipping</span><span>{formatCurrency(order.shipping_fee)}</span></div>
            {order.discount_amount > 0 && (
              <div className="od-summary-row od-discount"><span>Discount</span><span>-{formatCurrency(order.discount_amount)}</span></div>
            )}
            <div className="divider" />
            <div className="od-summary-total"><span>Total</span><span className="total-price">{formatCurrency(order.total_amount)}</span></div>
          </div>
        </div>

        {/* Cancel Action */}
        {canCancel && (
          <div className="od-actions">
            <button
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="btn btn-outline-danger btn-full btn-lg"
            >
              {cancelling ? 'Cancelling...' : 'Cancel Order'}
            </button>
            <p className="od-cancel-note">Cancellation is only allowed before "{appConfig.orders.allow_cancel_before}" status.</p>
          </div>
        )}
      </div>

      {/* Review Modal */}
      {reviewingItem && (
        <div className="overlay" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}>
          <div className="card" style={{ width: '100%', maxWidth: 450, padding: 24, position: 'relative' }}>
            <button
              style={{ position: 'absolute', top: 16, right: 16, background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
              onClick={() => setReviewingItem(null)}
            >
              <X size={20} />
            </button>

            <h2 className="text-lg font-bold mb-2">Write a Review</h2>
            <div className="flex gap-3 mb-6 items-center p-3 bg-slate-50 rounded-lg">
              <img src={reviewingItem.product_image || ''} alt="" style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 4 }} />
              <span className="text-sm font-medium line-clamp-2">{reviewingItem.product_name}</span>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-semibold mb-2">Your Rating</label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map(star => (
                  <button key={star} onClick={() => setRating(star)} style={{ background: 'none', border: 'none', padding: 4 }}>
                    <Star size={28} fill={rating >= star ? '#FFB300' : 'none'} color={rating >= star ? '#FFB300' : '#CBD5E1'} />
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <label className="block text-sm font-semibold mb-2">Your Review (Optional)</label>
              <textarea
                className="input"
                rows={4}
                placeholder="What did you like or dislike?"
                value={reviewText}
                onChange={e => setReviewText(e.target.value)}
              />
            </div>

            <button className="btn btn-primary btn-full" onClick={submitReview} disabled={submittingReview}>
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </div>
        </div>
      )}

      <style>{`
        .order-details-page { padding-bottom: 40px; }
        .od-header { background: white; border-bottom: 1px solid var(--border-light); padding: 20px 0; margin-bottom: 24px; }
        .od-back-btn { margin-bottom: 16px; font-weight: 600; }
        .od-header-main { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 8px; }
        .od-title { font-size: 20px; font-weight: 800; color: #1e293b; margin: 0; }
        .od-date { font-size: 13px; color: var(--text-secondary); margin: 0; }
        
        .od-section { margin-bottom: 24px; }
        .od-section-group-title { font-size: 14px; font-weight: 700; color: #64748b; display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
        
        .od-timeline-card { padding: 20px; }
        .od-section-title { font-size: 16px; font-weight: 700; color: #1e293b; margin-bottom: 20px; }
        
        /* Timeline Vertical */
        .od-timeline { display: flex; flex-direction: column; gap: 4px; }
        .od-timeline-step { display: flex; align-items: flex-start; gap: 16px; }
        .od-timeline-icon-wrapper { display: flex; flex-direction: column; align-items: center; width: 24px; min-height: 48px; }
        .od-timeline-icon { 
          width: 24px; height: 24px; border-radius: 50%; background: #f1f5f9; 
          display: flex; align-items: center; justify-content: center; color: #94a3b8;
          z-index: 2;
        }
        .od-timeline-line { width: 2px; flex: 1; background: #f1f5f9; margin: 4px 0; }
        .od-timeline-step.completed .od-timeline-icon { background: #dcfce7; color: #166534; }
        .od-timeline-step.completed .od-timeline-line { background: #dcfce7; }
        .od-timeline-step.current .od-timeline-icon { background: var(--primary); color: white; box-shadow: 0 0 0 4px rgba(233, 30, 99, 0.1); }
        .od-timeline-label { font-size: 14px; font-weight: 500; color: #64748b; padding-top: 2px; }
        .od-timeline-step.completed .od-timeline-label { color: #1e293b; font-weight: 600; }
        .od-timeline-step.current .od-timeline-label { color: var(--primary); font-weight: 700; }
        
        /* Items */
        .od-items { display: flex; flex-direction: column; gap: 12px; }
        .od-item { display: flex; gap: 16px; padding: 16px; align-items: center; border-radius: 16px; }
        .od-item-img-wrapper { width: 80px; height: 80px; border-radius: 12px; overflow: hidden; background: #f8fafc; flex-shrink: 0; }
        .od-item-img-wrapper img { width: 100%; height: 100%; object-fit: cover; }
        .od-item-info { flex: 1; min-width: 0; }
        .od-item-name { display: block; font-size: 14px; font-weight: 700; color: #1e293b; margin-bottom: 4px; text-decoration: none; }
        .od-item-name:hover { color: var(--primary); }
        .od-item-variant { display: block; font-size: 12px; color: #64748b; margin-bottom: 8px; }
        .od-item-meta { display: flex; align-items: center; gap: 12px; }
        .od-item-price { font-size: 14px; font-weight: 700; color: var(--primary); }
        .od-item-qty { font-size: 12px; color: #64748b; }
        
        /* Info Grid */
        .od-info-grid { display: grid; grid-template-columns: 1fr; gap: 24px; margin-bottom: 24px; }
        @media (min-width: 768px) { .od-info-grid { grid-template-columns: 1fr 1fr; } }
        
        .od-card { padding: 16px; border-radius: 16px; }
        .od-row-between { display: flex; align-items: center; justify-content: space-between; }
        .od-address-name { font-weight: 700; color: #1e293b; margin-bottom: 4px; }
        .od-address-street { font-size: 13px; color: #64748b; margin-bottom: 4px; line-height: 1.5; }
        .od-address-phone { font-size: 13px; color: #64748b; }
        .od-payment-method { font-weight: 700; color: #1e293b; text-transform: uppercase; }
        
        /* Summary */
        .od-summary { padding: 20px; border-radius: 20px; background: #f8fafc; border: none; }
        .od-summary-rows { display: flex; flex-direction: column; gap: 10px; }
        .od-summary-row { display: flex; justify-content: space-between; font-size: 14px; color: #64748b; }
        .od-discount { color: var(--error); }
        .od-summary-total { margin-top: 4px; padding-top: 12px; display: flex; justify-content: space-between; align-items: center; border-top: 1px dashed #e2e8f0; }
        .od-summary-total span { font-size: 16px; font-weight: 800; color: #1e293b; }
        .od-summary-total .total-price { color: var(--primary); font-size: 18px; }
        
        .od-actions { margin-top: 32px; text-align: center; }
        .od-cancel-note { margin-top: 12px; font-size: 12px; color: #94a3b8; }
        
        .btn-outline-danger { border: 1.5px solid #ef4444; color: #ef4444; background: white; }
        .btn-outline-danger:hover { background: #fef2f2; }
      `}</style>
    </div>
  );
}
