import { Heart, ShoppingCart } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, truncateText } from '../../lib/utils';
import type { Product } from '../../types';
import { motion } from 'framer-motion';
import { useWishlistStore } from '../../store/wishlistStore';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { useCartStore } from '../../store/cartStore';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { toggleWishlist, isInWishlist } = useWishlistStore();
  const { addToCart } = useCartStore();

  const isWishlisted = isInWishlist(product.id);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    if (!user) {
      toast.error('Please login to use wishlist');
      return;
    }
    toggleWishlist(user.id, product.id);
  };

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    
    // Check if product has variants (if it does, we should probably navigate to detail page to choose)
    // For now, let's just add to cart with default or first variant if simple.
    // If complex, navigate to detail.
    if ((product as any).has_variants) {
      navigate(`/products/${product.slug}`);
      return;
    }

    const { error } = await addToCart(product.id);
    if (!error) {
      toast.success('Added to cart!');
    } else {
      toast.error('Could not add to cart');
    }
  };

  return (
    <motion.div
      className="product-card card"
      onClick={() => navigate(`/products/${product.slug}`)}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      {/* Image */}
      <div className="product-card-image-wrap">
        <img
          src={product.images?.[0] || 'https://via.placeholder.com/300'}
          alt={product.name}
          loading="lazy"
          className="product-card-image"
        />

        {/* Discount Badge */}
        {product.discount_pct > 0 && (
          <span className="product-card-discount">-{product.discount_pct}%</span>
        )}

        {/* Wishlist */}
        <button
          className={`product-card-wish ${isWishlisted ? 'wishlisted' : ''}`}
          onClick={handleWishlistToggle}
        >
          <Heart size={16} fill={isWishlisted ? 'var(--primary)' : 'none'} />
        </button>
      </div>

      {/* Info */}
      <div className="product-card-info">

        <h3 className="product-card-name">{truncateText(product.name, 45)}</h3>


        {/* Price & Cart row */}
        <div className="product-card-price-row">
          <div className="price-group">
            <span className="price">{formatCurrency(product.price)}</span>
            {product.original_price && product.original_price > product.price && (
              <span className="price-original">{formatCurrency(product.original_price)}</span>
            )}
          </div>
          
          <button 
            className="product-card-cart-btn"
            onClick={handleAddToCart}
            title="Add to Cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>

      <style>{`
        .product-card {
          cursor: pointer;
          border-radius: var(--radius-lg);
          overflow: hidden;
        }
        .product-card-image-wrap {
          position: relative;
          aspect-ratio: 1;
          overflow: hidden;
          background: var(--bg);
        }
        .product-card-image {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.4s ease;
        }
        .product-card:hover .product-card-image {
          transform: scale(1.05);
        }
        .product-card-discount {
          position: absolute;
          top: 8px;
          left: 8px;
          background: linear-gradient(135deg, var(--secondary), var(--secondary-dark));
          color: white;
          padding: 3px 8px;
          border-radius: var(--radius-full);
          font-size: 11px;
          font-weight: 700;
        }
        .product-card-wish {
          position: absolute;
          top: 8px;
          right: 8px;
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: rgba(255,255,255,0.9);
          border-radius: 50%;
          color: var(--text-muted);
          transition: var(--transition);
          box-shadow: var(--shadow-sm);
        }
        .product-card-wish:hover,
        .product-card-wish.wishlisted {
          color: var(--primary);
          background: white;
        }
        .product-card-info {
          padding: 12px;
        }
        .product-card-brand {
          font-size: 11px;
          font-weight: 500;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .product-card-name {
          font-size: 13px;
          font-weight: 500;
          color: var(--text-primary);
          line-height: 1.4;
          margin: 4px 0;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .product-card-rating {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          font-weight: 600;
          color: var(--text-secondary);
          margin-bottom: 6px;
        }
        .product-card-reviews {
          font-weight: 400;
          color: var(--text-muted);
        }
        .product-card-price-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 6px;
        }
        .price-group {
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .product-card-price-row .price {
          font-size: 15px;
        }
        .product-card-price-row .price-original {
          font-size: 12px;
        }
        .product-card-cart-btn {
          width: 34px;
          height: 34px;
          border-radius: 10px;
          background: var(--primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: var(--transition);
          box-shadow: 0 4px 10px rgba(var(--primary-rgb), 0.2);
        }
        .product-card-cart-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 12px rgba(var(--primary-rgb), 0.3);
          background: var(--primary-dark);
        }
        .product-card-cart-btn:active {
          transform: scale(0.95);
        }
      `}</style>
    </motion.div>
  );
}
