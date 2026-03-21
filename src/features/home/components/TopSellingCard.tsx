import { ShoppingCart, Bolt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../../../lib/utils';
import type { Product } from '../../../types';
import { useCartStore } from '../../../store/cartStore';
import toast from 'react-hot-toast';

interface TopSellingCardProps {
  product: Product;
}

export default function TopSellingCard({ product }: TopSellingCardProps) {
  const navigate = useNavigate();
  const { addToCart } = useCartStore();

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const { error } = await addToCart(product.id);
    if (error) {
      toast.error('Failed to add to cart: ' + error);
    } else {
      toast.success('Added to cart!');
    }
  };

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await addToCart(product.id);
    navigate('/checkout');
  };

  const savedAmount = product.original_price ? product.original_price - product.price : 0;

  return (
    <div 
      className="flex bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow h-full min-h-[180px]"
      onClick={() => navigate(`/products/${product.slug}`)}
    >
      {/* Left Side: Image */}
      <div className="w-[35%] bg-white p-2 flex items-center justify-center">
        <img 
          src={product.images?.[0] || 'https://via.placeholder.com/300'} 
          alt={product.name} 
          className="w-full h-full object-contain"
        />
      </div>

      {/* Right Side: Info */}
      <div className="w-[65%] p-4 flex flex-col justify-between relative">
        {/* Badge */}
        <div className="absolute top-0 right-0">
          <span className="bg-[#E74C3C] text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 uppercase">
            <Bolt size={10} fill="white" /> Best Selling
          </span>
        </div>

        <div>
          <h3 className="text-sm md:text-base font-bold text-gray-800 line-clamp-2 pr-6 mb-2">
            {product.name}
          </h3>
          
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg font-black text-[#EA7C17]">
              {formatCurrency(product.price)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-gray-400 line-through">
                {formatCurrency(product.original_price)}
              </span>
            )}
          </div>

          {savedAmount > 0 && (
            <span className="inline-block bg-[#DFF9FB] text-[#2C3E50] text-[10px] font-bold px-2 py-0.5 rounded-md mb-4 border border-[#CAD3C8]">
              Save {formatCurrency(savedAmount)}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2 mt-auto">
          <button 
            onClick={handleAddToCart}
            className="flex-1 flex items-center justify-center gap-1 border border-[#EA7C17] text-[#EA7C17] text-[10px] md:text-[11px] font-bold py-2 px-1 rounded-md hover:bg-[#EA7C17]/5 transition-colors"
          >
            <ShoppingCart size={14} /> Add To Cart
          </button>
          <button 
            onClick={handleBuyNow}
            className="flex-1 bg-[#EA7C17] text-white text-[10px] md:text-[11px] font-bold py-2 px-1 rounded-md hover:bg-[#D35400] transition-colors shadow-sm"
          >
            Buy now
          </button>
        </div>
      </div>
    </div>
  );
}
