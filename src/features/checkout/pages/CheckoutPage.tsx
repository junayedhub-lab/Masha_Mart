import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import { useCartStore } from '../../../store/cartStore';
import { useAuthStore } from '../../../store/authStore';
import { formatCurrency, getShippingFee } from '../../../lib/utils';
import { appConfig } from '../../../config/appConfig';
import type { Address } from '../../../types';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { MapPin, CreditCard, ShieldCheck, Tag, X } from 'lucide-react';

export default function CheckoutPage() {
  const { items, getCartTotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>('');
  
  const [shippingConfig, setShippingConfig] = useState<any>(appConfig.shipping);
  
  // Guest / New Address Form
  const [guestForm, setGuestForm] = useState<any>({
    full_name: '',
    phone: '',
    street: '',
    upazila: '',
    district: appConfig.shipping.zones[0].name
  });

  const [selectedPayment, setSelectedPayment] = useState<string>('cash_on_delivery');
  const [trxId, setTrxId] = useState('');
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Coupon Section
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  useEffect(() => {
    if (items.length === 0) {
      navigate('/cart');
      return;
    }
    async function load() {
      // Fetch dynamic shipping config
      const { data: configData } = await supabase.from('app_config').select('value').eq('key', 'shipping_config').single();
      if (configData) {
        setShippingConfig(configData.value);
        setGuestForm((prev: any) => ({ ...prev, district: configData.value.zones[0]?.name || prev.district }));
      }

      if (user) {
        const { data } = await (supabase as any).from('addresses').select('*').eq('user_id', user.id).order('is_default', { ascending: false });
        if (data && data.length > 0) {
          setAddresses(data as Address[]);
          setSelectedAddress(data[0].id);
        } else {
          setSelectedAddress('new');
        }
      } else {
        setSelectedAddress('new');
      }
      setLoading(false);
    }
    load();
  }, [user?.id, items.length]); // Use user?.id not user object to avoid re-runs on profile updates

  const subtotal = getCartTotal();
  // Compute shipping zone: use selected address object, OR guest form if creating new
  const activeZoneName = selectedAddress !== 'new' 
    ? addresses.find(a => a.id === selectedAddress)?.district || ''
    : guestForm.district;

  const shippingZone = shippingConfig.zones.find((z: any) => activeZoneName.includes(z.name))?.name || shippingConfig.zones[0]?.name || appConfig.shipping.zones[0].name;
  const shipping = getShippingFee(shippingZone, subtotal, shippingConfig);
  const total = subtotal + shipping - discountAmount;

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    try {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .eq('code', couponCode.trim().toUpperCase())
        .eq('is_active', true)
        .single();

      if (error || !data) {
        toast.error('Invalid or expired coupon');
        setAppliedCoupon(null);
        setDiscountAmount(0);
        return;
      }

      // Validate conditions
      if (subtotal < Number(data.min_order_amount)) {
        toast.error(`Minimum order amount for this coupon is ৳${data.min_order_amount}`);
        return;
      }

      const now = new Date().toISOString();
      if (data.valid_until && data.valid_until < now) {
        toast.error('Coupon has expired');
        return;
      }

      // Calculate discount
      let discount = 0;
      if (data.type === 'flat') {
        discount = Number(data.value);
      } else if (data.type === 'percentage') {
        discount = (subtotal * Number(data.value)) / 100;
        if (data.max_discount && discount > Number(data.max_discount)) {
          discount = Number(data.max_discount);
        }
      }

      setAppliedCoupon(data);
      setDiscountAmount(discount);
      toast.success('Coupon applied successfully!');
    } catch (err) {
      toast.error('Failed to validate coupon');
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) { toast.error('Please select an address'); return; }
    
    // Validate guest form if "new" is selected
    if (selectedAddress === 'new') {
      if (!guestForm.full_name || !guestForm.phone || !guestForm.street) {
        toast.error('Please fill in complete delivery details');
        return;
      }
    }

    if (!selectedPayment) { toast.error('Please select a payment method'); return; }
    
    // Cast config lookup
    const paymentConfig: any = Object.entries(appConfig.payments.methods).find(([k]) => k === selectedPayment)?.[1];
    if (paymentConfig?.type === 'manual' && trxId.length < 5) {
      toast.error('Please enter a valid Transaction ID');
      return;
    }

    setPlacingOrder(true);
    try {
      let finalAddressId = selectedAddress;

      // 1. If "new", insert address (works for Guests based on our anonymous policy, or users)
      if (selectedAddress === 'new') {
        const { data: newAddr, error: addrError } = await (supabase as any).from('addresses').insert({
          user_id: user?.id || null, // null for guests
          full_name: guestForm.full_name,
          phone: guestForm.phone,
          street: guestForm.street,
          upazila: guestForm.upazila,
          district: guestForm.district,
          is_default: false
        }).select('id').single();

        if (addrError) throw new Error('Failed to save address: ' + addrError.message);
        finalAddressId = newAddr.id;
      }

      // 2. Create Order
      const { data: order, error: orderError } = await (supabase as any).from('orders').insert({
        user_id: user?.id || null, // Supports guest tracking optionally based on session DB design if needed later. But currently null is allowed via RLS.
        address_id: finalAddressId,
        status: 'pending',
        subtotal,
        discount_amount: discountAmount,
        shipping_fee: shipping,
        total_amount: total,
        shipping_zone: shippingZone,
        coupon_id: appliedCoupon?.id || null,
      }).select('id, order_number').single();

      if (orderError) throw new Error('Failed to create order: ' + orderError.message);

      // 3. Create Order Items
      const orderItems = items.map(item => {
        const product = item.product as any;
        const variant = item.variant as any;
        const price = product.price + (variant?.price_modifier || 0);
        return {
          order_id: order.id,
          product_id: product.id,
          variant_id: variant?.id,
          quantity: item.quantity,
          unit_price: price,
          total_price: price * item.quantity,
          product_name: product.name,
          product_image: product.images?.[0],
          variant_info: variant ? `${variant.variant_type}: ${variant.variant_value}` : null
        };
      });

      const { error: itemsError } = await (supabase as any).from('order_items').insert(orderItems);
      if (itemsError) throw new Error('Failed to save order items: ' + itemsError.message);

      // 4. Create Payment
      let paymentStatus = 'pending';
      if (paymentConfig?.type === 'manual') paymentStatus = 'pending_verification';
      if (selectedPayment === 'cash_on_delivery') paymentStatus = 'pending';

      const finalMethod = selectedPayment === 'cash_on_delivery' ? 'cod' : selectedPayment;

      const { error: paymentError } = await (supabase as any).from('payments').insert({
        order_id: order.id,
        method: finalMethod,
        amount: total,
        status: paymentStatus,
        transaction_id: trxId || null,
      });

      if (paymentError) throw new Error('Failed to save payment: ' + paymentError.message);

      // Success!
      await clearCart();
      toast.success('Order placed successfully!');
      navigate(`/orders/${order.id}/success`);

    } catch (err: any) {
      toast.error(err.message || 'Something went wrong during checkout');
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <LoadingSpinner size={50} />;

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      {/* Inform Guest Checkout availability visually */}
      {!user && (
        <div style={{ background: 'var(--info-light)', color: 'var(--info)', padding: '12px 16px', borderRadius: 'var(--radius)', fontSize: 13, marginBottom: 20, fontWeight: 500 }}>
          You're checking out as a Guest. 
        </div>
      )}

      <h1 className="section-title" style={{ marginBottom: 20 }}>Checkout</h1>

      <div className="checkout-layout">
        <div className="checkout-steps">
          
          {/* Address */}
          <div className="checkout-section card card-flat">
            <h3 className="checkout-section-title"><MapPin size={20} /> Delivery Address</h3>
            
            {addresses.length > 0 && (
              <div className="address-list" style={{ marginBottom: 16 }}>
                {addresses.map(addr => (
                  <label key={addr.id} className={`address-card ${selectedAddress === addr.id ? 'selected' : ''}`}>
                    <input type="radio" name="address" checked={selectedAddress === addr.id} onChange={() => setSelectedAddress(addr.id)} />
                    <div className="address-info">
                      <strong>{addr.full_name}</strong> <span>{addr.phone}</span>
                      <p>{addr.street}, {addr.upazila}, {addr.district}</p>
                    </div>
                  </label>
                ))}
                
                <label className={`address-card ${selectedAddress === 'new' ? 'selected' : ''}`}>
                  <input type="radio" name="address" checked={selectedAddress === 'new'} onChange={() => setSelectedAddress('new')} />
                  <div className="address-info">
                    <strong>Enter a New Address</strong>
                  </div>
                </label>
              </div>
            )}

            {(addresses.length === 0 || selectedAddress === 'new') && (
              <div className="new-address-form" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', gap: 12 }}>
                  <input required className="input" placeholder="Full Name" value={guestForm.full_name} onChange={e => setGuestForm({...guestForm, full_name: e.target.value})} style={{flex: 1}} />
                  <input required className="input" placeholder="Phone Number" value={guestForm.phone} onChange={e => setGuestForm({...guestForm, phone: e.target.value})} style={{flex: 1}} />
                </div>
                <input required className="input" placeholder="Street Address (Holdings, Road No)" value={guestForm.street} onChange={e => setGuestForm({...guestForm, street: e.target.value})} />
                <div style={{ display: 'flex', gap: 12 }}>
                  <input className="input" placeholder="Upazila / Area" value={guestForm.upazila} onChange={e => setGuestForm({...guestForm, upazila: e.target.value})} style={{flex: 1}} />
                  <select className="input" style={{flex: 1}} value={guestForm.district} onChange={e => setGuestForm({...guestForm, district: e.target.value as string})}>
                    {shippingConfig.zones.map((z: any) => <option key={z.name} value={z.name}>{z.name}</option>)}
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Payment */}
          <div className="checkout-section card card-flat">
            <h3 className="checkout-section-title"><CreditCard size={20} /> Payment Method</h3>
            <div className="payment-options">
              {Object.entries(appConfig.payments.methods).filter(([_key, conf]: [string, any]) => conf.enabled).map(([key, conf]: [string, any]) => (
                <div key={key} className={`payment-card ${selectedPayment === key ? 'selected' : ''}`} onClick={() => setSelectedPayment(key)}>
                  <input type="radio" checked={selectedPayment === key} readOnly />
                  <div className="payment-info">
                    <strong>{conf.label}</strong>
                    {selectedPayment === key && conf.type === 'manual' && (
                      <div className="payment-manual-form" onClick={e => e.stopPropagation()}>
                        <p className="payment-instructions">{conf.instructions}</p>
                        <input
                          type="text"
                          className="input"
                          placeholder="Enter TrxID"
                          value={trxId}
                          onChange={e => setTrxId(e.target.value)}
                        />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Summary side */}
        <div className="checkout-summary card">
          <h3 className="summary-title">Order Summary</h3>
          <div className="summary-items">
            {items.map(item => (
              <div key={item.id} className="summary-item">
                <div className="summary-item-qty">{item.quantity}x</div>
                <div className="summary-item-name">{(item.product as any).name}</div>
                <div className="summary-item-price">{formatCurrency((item.product as any).price * item.quantity)}</div>
              </div>
            ))}
          </div>
          <div className="divider" />
          <div className="summary-row"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
          <div className="summary-row"><span>Shipping <span style={{fontSize: 11, color: 'var(--primary)'}}>({shippingZone})</span></span><span>{formatCurrency(shipping)}</span></div>
          
          {discountAmount > 0 && (
            <div className="summary-row text-success">
              <span>Coupon Discount ({appliedCoupon?.code})</span>
              <span>-{formatCurrency(discountAmount)}</span>
            </div>
          )}

          <div className="coupon-section mt-4 mb-2">
            {!appliedCoupon ? (
              <div className="flex gap-2">
                <input 
                  className="input flex-1" 
                  placeholder="Coupon Code" 
                  value={couponCode} 
                  onChange={e => setCouponCode(e.target.value)}
                  style={{ height: 40, fontSize: 13 }}
                />
                <button 
                  className="btn btn-primary" 
                   onClick={handleApplyCoupon}
                   disabled={validatingCoupon}
                   style={{ padding: '0 20px', height: 40, fontSize: 13, fontWeight: 700 }}
                >
                  {validatingCoupon ? '...' : 'Apply'}
                </button>
              </div>
            ) : (
              <div className="applied-coupon flex items-center justify-between p-3 bg-green-50 rounded-xl border border-green-200">
                <div className="flex items-center gap-2">
                  <div className="bg-green-100 p-1.5 rounded-lg text-green-600">
                    <Tag size={14} />
                  </div>
                  <span className="text-sm font-bold text-green-800">{appliedCoupon.code} applied!</span>
                </div>
                <button onClick={handleRemoveCoupon} className="text-red-500 hover:text-red-700 p-1">
                  <X size={16} />
                </button>
              </div>
            )}
          </div>

          <div className="divider" />
          <div className="summary-total"><span>Total to Pay</span><span className="price">{formatCurrency(total)}</span></div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--success)', marginTop: 16, justifyContent: 'center' }}>
            <ShieldCheck size={16} /> Secure Checkout
          </div>
          
          <button 
            className="btn btn-primary btn-full btn-lg mt-4" 
            onClick={handlePlaceOrder}
            disabled={placingOrder || !selectedAddress || !selectedPayment}
            style={{ marginTop: 16, padding: '16px 24px', fontSize: 16 }}
          >
            {placingOrder ? <span className="spinner spinner-sm" /> : `Place Order • ${formatCurrency(total)}`}
          </button>
        </div>
      </div>

      <style>{`
        .checkout-layout { display: flex; flex-direction: column; gap: 20px; }
        @media (min-width: 1024px) {
          .checkout-layout { flex-direction: row; align-items: flex-start; }
          .checkout-steps { flex: 2; display: flex; flex-direction: column; gap: 20px; }
          .checkout-summary { flex: 1; position: sticky; top: 80px; }
        }
        .checkout-section { padding: 20px; }
        .checkout-section-title { display: flex; align-items: center; gap: 10px; font-size: 16px; font-weight: 700; margin-bottom: 20px; color: var(--text-primary); }
        
        .address-list { display: flex; flex-direction: column; gap: 12px; }
        .address-card { display: flex; gap: 12px; padding: 16px; border: 1.5px solid var(--border); border-radius: var(--radius); cursor: pointer; transition: var(--transition); background: var(--bg); }
        .address-card:hover { border-color: var(--primary-light); }
        .address-card.selected { border-color: var(--primary); background: var(--primary-50); }
        .address-card input { margin-top: 4px; }
        .address-info strong { font-size: 14px; font-weight: 600; color: var(--text-primary); display: block; }
        .address-info span { font-size: 13px; color: var(--text-secondary); margin-left: 8px; }
        .address-info p { font-size: 13px; color: var(--text-secondary); margin-top: 4px; line-height: 1.4; }
        
        .payment-options { display: flex; flex-direction: column; gap: 12px; }
        .payment-card { display: flex; gap: 12px; padding: 16px; border: 1.5px solid var(--border); border-radius: var(--radius); cursor: pointer; transition: var(--transition); background: var(--bg); }
        .payment-card.selected { border-color: var(--primary); background: var(--primary-50); }
        .payment-card input { margin-top: 2px; }
        .payment-info { flex: 1; }
        .payment-info strong { font-size: 14px; font-weight: 600; color: var(--text-primary); display: block; }
        .payment-manual-form { margin-top: 12px; padding-top: 12px; border-top: 1px solid rgba(233, 30, 99, 0.2); }
        .payment-instructions { font-size: 13px; color: var(--primary-dark); margin-bottom: 12px; font-weight: 500; line-height: 1.4; }
        
        .checkout-summary { padding: 20px; }
        .summary-title { font-size: 16px; font-weight: 700; margin-bottom: 20px; }
        .summary-items { display: flex; flex-direction: column; gap: 12px; max-height: 200px; overflow-y: auto; padding-right: 8px; }
        .summary-items::-webkit-scrollbar { width: 4px; }
        .summary-item { display: flex; gap: 12px; font-size: 13px; }
        .summary-item-qty { font-weight: 600; color: var(--text-secondary); }
        .summary-item-name { flex: 1; color: var(--text-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .summary-item-price { font-weight: 600; color: var(--text-primary); }
        
        .summary-row { display: flex; align-items: center; justify-content: space-between; font-size: 14px; color: var(--text-secondary); margin-bottom: 12px; }
        .summary-total { display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 700; color: var(--text-primary); }
      `}</style>
    </div>
  );
}
