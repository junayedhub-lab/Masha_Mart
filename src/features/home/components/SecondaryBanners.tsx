import { useNavigate } from 'react-router-dom';
import type { Banner } from '../../../types';

interface SecondaryBannersProps {
  banners: Banner[];
}

export default function SecondaryBanners({ banners = [] }: SecondaryBannersProps) {
  const navigate = useNavigate();

  // We want to show 2 banners side-by-side
  // If we have enough banners, use index 2 and 3 (assuming 0 and 1 are in Hero)
  // Otherwise just use whatever is available or placeholders
  const displayBanners = banners.length >= 4 ? banners.slice(2, 4) : banners.slice(0, 2);

  if (displayBanners.length === 0) return null;

  const handleNavigate = (banner: Banner) => {
    if (banner.link_type === 'category') navigate(`/products?category=${banner.link_value}`);
    else if (banner.link_type === 'product') navigate(`/product/${banner.link_value}`);
    else navigate('/products');
  };

  return (
    <section className="container py-12">
      <div className="flex flex-col md:flex-row gap-4 md:gap-6">
        {displayBanners.map((banner) => (
          <div 
            key={banner.id}
            className="flex-1 relative aspect-[600/400] overflow-hidden bg-gray-100 cursor-pointer shadow-sm hover:shadow-md transition-shadow group"
            onClick={() => handleNavigate(banner)}
          >
            <img 
              src={banner.image_url} 
              alt={banner.title || 'Promotion'} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            {/* Gradient Overlay for visibility if there was text, otherwise stay clean */}
            <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors" />
          </div>
        ))}
        
        {/* Placeholder if only 1 banner exists in the slice */}
        {displayBanners.length === 1 && (
          <div className="flex-1 aspect-[600/400] bg-gray-50 border-2 border-dashed border-gray-200 flex items-center justify-center text-gray-400">
            Ad Space (600x400)
          </div>
        )}
      </div>
    </section>
  );
}
