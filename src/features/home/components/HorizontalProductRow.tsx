import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../../types';
import ProductCard from '../../../components/shared/ProductCard';

const PRIMARY = '#E91E63';

interface HorizontalProductRowProps {
  title: string;
  viewAllHref?: string;
  products: Product[];
}

export default function HorizontalProductRow({
  title,
  viewAllHref = '/products',
  products,
}: HorizontalProductRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'right' ? 230 : -230, behavior: 'smooth' });
    }
  };

  if (!products.length) return null;

  return (
    <section className="mb-12">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <span className="w-[3px] h-6 rounded-full flex-shrink-0" style={{ background: PRIMARY }} />
          <h2 className="text-xl md:text-2xl font-extrabold text-gray-900">{title}</h2>
        </div>
        <div className="flex items-center gap-2">
          <a
            href={viewAllHref}
            className="text-sm font-bold flex items-center gap-1 hover:opacity-75 transition-opacity mr-1"
            style={{ color: PRIMARY }}
          >
            View All <ChevronRight size={15} />
          </a>
          <button
            onClick={() => scroll('left')}
            aria-label="Scroll left"
            className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center transition-colors shadow-sm hover:shadow-md"
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = PRIMARY;
              (e.currentTarget as HTMLButtonElement).style.color = PRIMARY;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = '';
              (e.currentTarget as HTMLButtonElement).style.color = '';
            }}
          >
            <ChevronLeft size={16} className="text-gray-500" />
          </button>
          <button
            onClick={() => scroll('right')}
            aria-label="Scroll right"
            className="w-8 h-8 rounded-full border border-gray-200 bg-white flex items-center justify-center transition-colors shadow-sm hover:shadow-md"
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = PRIMARY;
              (e.currentTarget as HTMLButtonElement).style.color = PRIMARY;
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = '';
              (e.currentTarget as HTMLButtonElement).style.color = '';
            }}
          >
            <ChevronRight size={16} className="text-gray-500" />
          </button>
        </div>
      </div>

      {/* Scrollable row */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-3"
        style={{
          scrollSnapType: 'x mandatory',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
        } as React.CSSProperties}
      >
        <style>{`.h-product-scroll::-webkit-scrollbar{display:none}`}</style>
        {products.map(product => (
          <div
            key={product.id}
            style={{ scrollSnapAlign: 'start', flexShrink: 0, width: 200 }}
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
