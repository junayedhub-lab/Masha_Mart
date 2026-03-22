import { Link } from 'react-router-dom';
import type { Category } from '../../../types';

interface Props {
  categories: Category[];
}

export default function CategoryCircles({ categories }: Props) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="container py-4 md:py-12 px-2 md:px-0">


      <div className="flex flex-wrap justify-center gap-4 md:gap-8 max-w-5xl mx-auto">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/products?category=${category.slug}`}
            className="flex flex-col items-center gap-3 group"
          >
            <div className="w-20 h-20 md:w-24 md:h-24 bg-white shadow-md flex items-center justify-center p-4 border border-rose-50 overflow-hidden transition-all duration-300 group-hover:scale-110 group-hover:shadow-lg group-active:scale-95 group-hover:border-rose-100">
              {category.image_url ? (
                <img
                  src={category.image_url}
                  alt={category.name}
                  className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <span className="text-3xl font-bold text-rose-300">{category.name[0]}</span>
              )}
            </div>
            <span className="text-xs md:text-sm font-bold text-gray-700 text-center transition-colors group-hover:text-rose-600">
              {category.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
