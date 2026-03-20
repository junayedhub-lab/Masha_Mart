import { Link, useNavigate } from 'react-router-dom';
import { useCartStore } from '../../../store/cartStore';
import { formatCurrency } from '../../../lib/utils';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag } from 'lucide-react';
import type { Product, ProductVariant } from '../../../types';


export default function CartPage() {
  const { items, updateQuantity, removeFromCart, getCartTotal, getCartCount, loading } = useCartStore();
  const navigate = useNavigate();

  const total = getCartTotal();

  if (loading) return null; // Using null to let App shell handle loading states or avoid flicker

  if (items.length === 0) {
    return (
      <div className="empty-state">
        <ShoppingBag size={80} className="empty-state-icon" strokeWidth={1} />
        <h2 className="empty-state-title">Your cart is empty</h2>
        <p className="empty-state-text">Looks like you haven't added anything to your cart yet.</p>
        <Link to="/products" className="btn btn-primary">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingTop: 20 }}>
      <div className="section-header">
        <h1 className="section-title">My Cart</h1>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{getCartCount()} items</span>
      </div>

      <div className="cart-layout">
        <div className="cart-items">
          {items.map(item => {
            const product = item.product as unknown as Product;
            const variant = item.variant as unknown as ProductVariant | undefined;
            const price = product.price + (variant?.price_modifier || 0);

            return (
              <div key={item.id} className="cart-item card card-flat">
                <img
                  src={product.images?.[0] || 'https://via.placeholder.com/100'}
                  alt={product.name}
                  className="cart-item-img"
                />
                <div className="cart-item-info">
                  <h3 className="cart-item-name">{product.name}</h3>
                  {variant && (
                    <span className="cart-item-variant">
                      {variant.variant_type}: {variant.variant_value}
                    </span>
                  )}
                  <div className="cart-item-price">{formatCurrency(price)}</div>
                  
                  <div className="cart-item-actions">
                    <div className="qty-stepper">
                      <button onClick={() => updateQuantity(item.id, item.quantity - 1)}><Minus size={14} /></button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.id, item.quantity + 1)}><Plus size={14} /></button>
                    </div>
                    <button className="cart-item-remove" onClick={() => removeFromCart(item.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="cart-summary card">
          <h3 className="summary-title">Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatCurrency(total)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Calculated at checkout</span>
          </div>
          <div className="divider" />
          <div className="summary-total">
            <span>Estimated Total</span>
            <span className="price">{formatCurrency(total)}</span>
          </div>
          
          <button 
            className="btn btn-primary btn-full btn-lg mt-4" 
            onClick={() => navigate('/checkout')}
            style={{ marginTop: 24, padding: '16px 24px', fontSize: 16 }}
          >
            Proceed to Checkout <ArrowRight size={18} />
          </button>
        </div>
      </div>

      <style>{`
        .cart-layout {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        @media (min-width: 1024px) {
          .cart-layout { flex-direction: row; align-items: flex-start; }
          .cart-items { flex: 2; }
          .cart-summary { flex: 1; position: sticky; top: 80px; }
        }
        .cart-items { display: flex; flex-direction: column; gap: 12px; }
        .cart-item { display: flex; gap: 16px; padding: 12px; }
        .cart-item-img { width: 80px; height: 80px; object-fit: cover; border-radius: var(--radius-sm); background: var(--border-light); }
        .cart-item-info { flex: 1; display: flex; flex-direction: column; justify-content: center; }
        .cart-item-name { font-size: 14px; font-weight: 600; color: var(--text-primary); line-height: 1.3; margin-bottom: 4px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .cart-item-variant { font-size: 11px; color: var(--text-secondary); margin-bottom: 6px; }
        .cart-item-price { font-size: 14px; font-weight: 700; color: var(--primary); margin-bottom: 10px; }
        .cart-item-actions { display: flex; align-items: center; justify-content: space-between; }
        .cart-item-remove { color: var(--text-muted); padding: 6px; border-radius: var(--radius-full); transition: var(--transition); }
        .cart-item-remove:hover { color: var(--error); background: var(--error-light); }
        
        .cart-summary { padding: 20px; }
        .summary-title { font-size: 16px; font-weight: 700; margin-bottom: 20px; }
        .summary-row { display: flex; align-items: center; justify-content: space-between; font-size: 14px; color: var(--text-secondary); margin-bottom: 12px; }
        .summary-total { display: flex; align-items: center; justify-content: space-between; font-size: 16px; font-weight: 700; color: var(--text-primary); }
      `}</style>
    </div>
  );
}
