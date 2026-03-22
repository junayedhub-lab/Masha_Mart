import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Banner } from '../../../types';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface HeroBannerProps {
  banners: Banner[];
  staticBanner?: Banner;
}

export default function HeroBanner({ banners = [], staticBanner }: HeroBannerProps) {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  // Slider uses the provided banners directly
  const sliderBanners = banners;

  useEffect(() => {
    if (sliderBanners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrent(c => (c === sliderBanners.length - 1 ? 0 : c + 1));
    }, 5000);
    return () => clearInterval(timer);
  }, [sliderBanners.length]);

  if (!banners || banners.length === 0) return null;

  const handleNavigate = (banner: Banner) => {
    if (banner.link_type === 'category') navigate(`/products?category=${banner.link_value}`);
    else if (banner.link_type === 'product') navigate(`/product/${banner.link_value}`);
    else navigate('/products');
  };

  return (
    <div className="container py-2 md:py-6 px-2 md:px-4 overflow-hidden">
      <div className="flex flex-col md:flex-row gap-2 md:gap-4 justify-center items-stretch w-full mx-auto" style={{ maxWidth: '1200px' }}>
        
        {/* Left Side: Slider Banner (Ratio 2:1) */}
        <div 
          className="relative w-full md:flex-[2] overflow-hidden bg-gray-50 group cursor-pointer border border-gray-100" 
          style={{ height: 'auto', aspectRatio: '2/1' }}
          onClick={() => handleNavigate(sliderBanners[current])}
        >
          {/* Inner Flex Container for Sliding Action */}
          <div 
            className="flex h-full transition-transform duration-700 ease-in-out"
            style={{ 
              width: `${sliderBanners.length * 100}%`,
              transform: `translateX(-${(current / sliderBanners.length) * 100}%)` 
            }}
          >
            {sliderBanners.map((banner) => (
              <div 
                key={banner.id} 
                className="h-full relative flex-shrink-0"
                style={{ width: `${100 / sliderBanners.length}%` }}
              >
                <img
                  src={banner.image_url}
                  alt={banner.title || ''}
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              </div>
            ))}
          </div>

          {/* Navigation Arrows */}
          {sliderBanners.length > 1 && (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrent(c => (c === 0 ? sliderBanners.length - 1 : c - 1));
                }}
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-6 h-6 md:w-8 md:h-8 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center text-gray-800 hover:bg-white/70 transition-colors opacity-0 group-hover:opacity-100"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrent(c => (c === sliderBanners.length - 1 ? 0 : c + 1));
                }}
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-6 h-6 md:w-8 md:h-8 rounded-full bg-white/40 backdrop-blur-md flex items-center justify-center text-gray-800 hover:bg-white/70 transition-colors opacity-0 group-hover:opacity-100"
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Minimal Dots Overlay */}
          {sliderBanners.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-20 flex gap-1.5 backdrop-blur-sm bg-black/10 px-2 py-1 rounded-full">
              {sliderBanners.map((_, idx) => (
                <button
                  key={idx}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrent(idx);
                  }}
                  className={`transition-all rounded-full h-1 ${
                    idx === current ? 'w-4 bg-white' : 'w-1.5 bg-white/50 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Side: Static Banner (Ratio 1:1) */}
        {staticBanner && (
          <div 
            className="hidden md:block relative flex-1 overflow-hidden bg-gray-50 cursor-pointer border border-gray-100 shrink-0" 
            style={{ height: 'auto', aspectRatio: '1/1' }}
            onClick={() => handleNavigate(staticBanner)}
          >
            <img
              src={staticBanner.image_url}
              alt={staticBanner.title || ''}
              className="absolute inset-0 w-full h-full object-cover object-center animate-smooth-zoom"
            />
          </div>
        )}

      </div>

      <style>{`
        @keyframes smoothZoom {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        .animate-smooth-zoom {
          animation: smoothZoom 15s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}
