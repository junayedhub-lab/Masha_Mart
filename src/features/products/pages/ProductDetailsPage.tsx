import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '../../../lib/supabase';
import type { Product, ProductVariant } from '../../../types';
import { useCartStore } from '../../../store/cartStore';
import { formatCurrency, getStockStatus } from '../../../lib/utils';
import LoadingSpinner from '../../../components/shared/LoadingSpinner';
import { appConfig } from '../../../config/appConfig';
import { Star, Truck, Shield, Minus, Plus, ShoppingCart, Heart } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuthStore } from '../../../store/authStore';
import { useWishlistStore } from '../../../store/wishlistStore';
import ProductReviews from '../components/ProductReviews';

export default function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeImage, setActiveImage] = useState(0);

  const addToCart = useCartStore(s => s.addToCart);

  const { data, isLoading: loading } = useQuery({
    queryKey: ['product', slug],
    queryFn: async () => {
      if (!slug) return null;
      const { data, error } = await supabase.from('products').select('*').eq('slug', slug).single();
      if (error) throw error;
      if (!data) return null;

      let variantsData: ProductVariant[] = [];
      if (appConfig.business.enable_variants) {
        const { data: vData } = await supabase.from('product_variants').select('*').eq('product_id', data.id);
        if (vData) variantsData = vData as ProductVariant[];
      }
      return { product: data as unknown as Product, variants: variantsData };
    },
    enabled: !!slug
  });

  const product = data?.product || null;
  const variants = data?.variants || [];

  // Re-enable React's useEffect to set the default variant once data loads
  useEffect(() => {
    if (variants.length > 0 && !selectedVariant) {
      setSelectedVariant(variants[0]);
    }
  }, [variants, selectedVariant]);

  const handleAddToCart = async () => {
    if (!product) return;
    if (variants.length > 0 && !selectedVariant) {
      toast.error('Please select an option');
      return;
    }
    const { error } = await addToCart(product.id, selectedVariant?.id, quantity);
    if (error) toast.error(error);
    else toast.success('Added to cart!');
  };

  const handleBuyNow = async () => {
    await handleAddToCart();
    navigate('/checkout');
  };

  if (loading) return <LoadingSpinner size={50} />;
  if (!product) return <div className="container" style={{ paddingTop: 40 }}>Product not found</div>;

  const currentPrice = product.price + (selectedVariant?.price_modifier || 0);
  const currentStock = selectedVariant ? selectedVariant.stock : product.stock;
  const stockStatus = getStockStatus(currentStock, appConfig.business.low_stock_threshold);

  // Group variants by type
  const variantGroups: Record<string, ProductVariant[]> = {};
  variants.forEach(v => {
    if (!variantGroups[v.variant_type]) variantGroups[v.variant_type] = [];
    variantGroups[v.variant_type].push(v);
  });

  return (
    <div className="product-details-page">
      <div className="container" style={{ padding: '0 0 20px' }}>
        <div className="pd-layout">

          {/* Images */}
          <div className="pd-images">
            <div className="pd-main-image-wrap card card-flat">
              <img src={product.images[activeImage] || 'https://via.placeholder.com/600'} alt={product.name} />
              {product.discount_pct > 0 && (
                <div className="pd-discount-badge">-{product.discount_pct}% OFF</div>
              )}
            </div>
            {product.images.length > 1 && (
              <div className="pd-thumbnails h-scroll">
                {product.images.map((img, i) => (
                  <div key={i} className={`pd-thumb ${activeImage === i ? 'active' : ''}`} onClick={() => setActiveImage(i)}>
                    <img src={img} alt="" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="pd-info">
            {product.brand && <span className="pd-brand">{product.brand}</span>}
            <h1 className="pd-title">{product.name}</h1>

            {(product.review_count > 0 || appConfig.business.enable_reviews) && (
              <div className="pd-rating">
                <Star size={16} fill="#FFB300" stroke="#FFB300" />
                <span>{Number(product.avg_rating || 0).toFixed(1)}</span>
                <span className="pd-review-count">({product.review_count || 0} reviews)</span>
              </div>
            )}

            <div className="pd-price-row">
              <span className="pd-price">{formatCurrency(currentPrice)}</span>
              {product.original_price && product.original_price > currentPrice && (
                <span className="pd-original-price">{formatCurrency(product.original_price)}</span>
              )}
            </div>

            <div className="divider" />

            {/* Variants */}
            {Object.keys(variantGroups).length > 0 && (
              <div className="pd-variants">
                {Object.entries(variantGroups).map(([type, groupVariants]) => (
                  <div key={type} className="pd-variant-group">
                    <label className="pd-variant-label">{type.toUpperCase()}</label>
                    <div className="pd-variant-options">
                      {groupVariants.map(v => (
                        <button
                          key={v.id}
                          className={`pd-variant-btn ${selectedVariant?.id === v.id ? 'active' : ''}`}
                          onClick={() => setSelectedVariant(v)}
                        >
                          {v.variant_value}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Stock & Quantity */}
            <div className="pd-qty-row">
              <span className={`badge badge-${stockStatus.type}`}>{stockStatus.label}</span>
              <div className="qty-stepper">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}><Minus size={14} /></button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(q => Math.min(currentStock, q + 1))}><Plus size={14} /></button>
              </div>
            </div>

            {/* Actions */}
            <div className="pd-actions">
              <button
                className="btn btn-secondary"
                style={{ width: 48, padding: 0, flexShrink: 0 }}
                onClick={() => {
                  if (!user) return toast.error('Please login to use wishlist');
                  toggleWishlist(user.id, product.id);
                }}
              >
                <Heart size={22} fill={isInWishlist(product.id) ? 'var(--primary)' : 'none'} color={isInWishlist(product.id) ? 'var(--primary)' : 'currentColor'} />
              </button>
              <button className="btn btn-secondary btn-full" onClick={handleAddToCart} disabled={currentStock <= 0}>
                <ShoppingCart size={18} /> Add to Cart
              </button>
              <button className="btn btn-primary btn-full" onClick={handleBuyNow} disabled={currentStock <= 0}>
                Buy Now
              </button>
            </div>

            {/* Trust factors */}
            <div className="pd-trust">
              <div className="pd-trust-item">
                <Truck size={18} /> <span>Fast Delivery ({appConfig.shipping.zones[0].estimated_days} days)</span>
              </div>
              <div className="pd-trust-item">
                <Shield size={18} /> <span>{appConfig.orders.allow_return_within_days} Days Return Policy</span>
              </div>
            </div>

            <div className="divider" />

            <div className="pd-description">
              <h3>Description</h3>
              <p>{product.description}</p>
            </div>

            <div className="divider" />

            {/* Reviews Section */}
            <div className="pd-reviews-section mt-8">
              <ProductReviews productId={product.id} />
            </div>

          </div>
        </div>
      </div>

      <style>{`
        .pd-layout {
          display: flex;
          flex-direction: column;
        }
        @media (min-width: 768px) {
          .pd-layout {
            flex-direction: row;
            gap: 40px;
            padding-top: 24px;
          }
        }
        .pd-images {
          flex: 1;
        }
        .pd-main-image-wrap {
          position: relative;
          aspect-ratio: 1;
          border-radius: 0;
        }
        @media (min-width: 768px) {
          .pd-main-image-wrap { border-radius: var(--radius-xl); }
        }
        .pd-main-image-wrap img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .pd-discount-badge {
          position: absolute;
          top: 16px;
          left: 16px;
          background: var(--error);
          color: white;
          padding: 4px 12px;
          border-radius: var(--radius-full);
          font-weight: 700;
          font-size: 13px;
        }
        .pd-thumbnails {
          padding: 16px;
          margin: 0;
        }
        @media (min-width: 768px) {
          .pd-thumbnails { padding: 16px 0; }
        }
        .pd-thumb {
          width: 70px;
          height: 70px;
          border-radius: var(--radius);
          overflow: hidden;
          cursor: pointer;
          border: 2px solid transparent;
          opacity: 0.6;
          transition: var(--transition);
        }
        .pd-thumb.active {
          border-color: var(--primary);
          opacity: 1;
        }
        .pd-thumb img { width: 100%; height: 100%; object-fit: cover; }
        
        .pd-info {
          flex: 1;
          padding: 24px 16px;
          background: var(--surface);
          border-radius: var(--radius-xl) var(--radius-xl) 0 0;
          margin-top: -24px;
          position: relative;
          z-index: 10;
        }
        @media (min-width: 768px) {
          .pd-info { padding: 0; margin-top: 0; background: transparent; }
        }
        .pd-brand { font-size: 12px; font-weight: 600; color: var(--primary); letter-spacing: 1px; text-transform: uppercase; }
        .pd-title { font-size: 20px; font-weight: 700; color: var(--text-primary); margin: 8px 0; line-height: 1.3; }
        @media (min-width: 768px) { .pd-title { font-size: 28px; } }
        
        .pd-rating { display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 600; margin-bottom: 16px; }
        .pd-review-count { font-weight: 400; color: var(--text-muted); cursor: pointer; text-decoration: underline; }
        
        .pd-price-row { display: flex; align-items: flex-end; gap: 12px; }
        .pd-price { font-size: 24px; font-weight: 800; color: var(--primary); }
        .pd-original-price { font-size: 16px; text-decoration: line-through; color: var(--text-muted); padding-bottom: 2px; }
        
        .pd-variant-group { margin-bottom: 16px; }
        .pd-variant-label { display: block; font-size: 13px; font-weight: 600; color: var(--text-secondary); margin-bottom: 8px; }
        .pd-variant-options { display: flex; flex-wrap: wrap; gap: 10px; }
        .pd-variant-btn { padding: 8px 16px; border: 1.5px solid var(--border); border-radius: var(--radius-sm); font-size: 14px; font-weight: 500; color: var(--text-primary); }
        .pd-variant-btn:hover { border-color: var(--primary-light); }
        .pd-variant-btn.active { border-color: var(--primary); background: var(--primary-50); color: var(--primary-dark); }
        
        .pd-qty-row { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        
        .pd-actions { display: flex; gap: 12px; margin-bottom: 24px; }
        
        .pd-trust { display: flex; flex-direction: column; gap: 12px; padding: 16px; background: var(--bg); border: 1px solid var(--border-light); border-radius: var(--radius); }
        .pd-trust-item { display: flex; align-items: center; gap: 10px; font-size: 13px; font-weight: 500; color: var(--text-secondary); }
        .pd-trust-item svg { color: var(--primary); }
        
        .pd-description h3 { font-size: 16px; font-weight: 600; margin-bottom: 8px; }
        .pd-description p { font-size: 14px; color: var(--text-secondary); white-space: pre-wrap; line-height: 1.7; }
      `}</style>
    </div>
  );
}
