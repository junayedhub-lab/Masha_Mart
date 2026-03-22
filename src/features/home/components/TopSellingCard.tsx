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
      className="group flex flex-col sm:flex-row bg-white shadow-sm border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md transition-shadow h-full"
      onClick={() => navigate(`/products/${product.slug}`)}
    >
      {/* Image Part */}
      <div className="w-full sm:w-[42%] bg-white p-0 flex items-center justify-center relative bg-gray-50/50">
        <img 
          src={product.images?.[0] || 'https://via.placeholder.com/300'} 
          alt={product.name} 
          className="w-full h-full aspect-square object-cover transition-transform duration-500 group-hover:scale-110"
        />
        {/* Mobile Badge - only show when in mobile view */}
        <div className="absolute top-0 right-0 sm:hidden">
          <span className="bg-[#E74C3C] text-white text-[9px] font-bold px-3 py-1 flex items-center gap-1 uppercase">
            <Bolt size={10} fill="white" /> Best Selling
          </span>
        </div>
      </div>

      {/* Info Part */}
      <div className="w-full sm:w-[58%] p-4 sm:p-5 flex flex-col justify-between relative">
        {/* Desktop Badge - only show when in row view */}
        <div className="absolute top-0 right-0 hidden sm:block">
          <span className="bg-[#E74C3C] text-white text-[10px] font-bold px-3 py-1 flex items-center gap-1 uppercase">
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
            <span className="inline-block bg-[#E3F6F5] text-[#1E272E] text-[10px] font-bold px-2 py-0.5 rounded-md mb-4 border border-[#CAD3C8]">
              Save {formatCurrency(savedAmount)}
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-2 mt-auto">
          <button 
            onClick={handleAddToCart}
            className="w-full sm:flex-1 flex items-center justify-center gap-1 border border-[#EA7C17] text-[#EA7C17] text-[10px] md:text-[11px] font-bold py-2 px-1 rounded-none hover:bg-[#EA7C17]/5 transition-colors"
          >
            <ShoppingCart size={14} /> Add To Cart
          </button>
          <button 
            onClick={handleBuyNow}
            className="w-full sm:flex-1 bg-[#EA7C17] text-white text-[10px] md:text-[11px] font-bold py-2 px-1 rounded-none hover:bg-[#D35400] transition-colors shadow-sm"
          >
            Buy now
          </button>
        </div>
      </div>
    </div>
  );
}
