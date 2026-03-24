import { Link } from 'react-router-dom';
import type { Category } from '../../../types';

interface Props {
  categories: Category[];
}

export default function CategoryCircles({ categories }: Props) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="container py-2 md:py-4 px-2 md:px-0">


      <div className="flex overflow-x-auto hide-scrollbar md:flex-wrap md:justify-center gap-3 md:gap-8 px-4 md:px-0 scroll-smooth snap-x">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/products?category=${category.slug}`}
            className="flex flex-col items-center gap-2 flex-shrink-0 w-[20%] min-w-[85px] md:min-w-0 md:w-28 group snap-start"
          >
            <div className="w-16 h-16 md:w-24 md:h-24 bg-white shadow-lg rounded-full flex items-center justify-center overflow-hidden transition-all duration-500 group-hover:scale-110 group-hover:shadow-rose-100 group-active:scale-95 border-2 border-rose-50">
              {category.image_url ? (
                <img
                  src={category.image_url}
                  alt={category.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
              ) : (
                <div className="w-full h-full bg-rose-50 flex items-center justify-center">
                  <span className="text-xl font-black text-rose-500">{category.name[0]}</span>
                </div>
              )}
            </div>
            <span className="text-[10px] md:text-sm font-bold text-gray-700 text-center transition-colors group-hover:text-rose-600 line-clamp-1">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
