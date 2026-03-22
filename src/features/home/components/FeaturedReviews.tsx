import { Star, Quote } from 'lucide-react';
import type { Review } from '../../../types';
import { motion } from 'framer-motion';

interface FeaturedReviewsProps {
  reviews: Review[];
}

export default function FeaturedReviews({ reviews }: FeaturedReviewsProps) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="container py-16 px-4">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 tracking-tight">
          What Our <span className="text-rose-500">Customers Say</span>
        </h2>
        <div className="w-16 h-1 bg-rose-500 mx-auto rounded-full mb-4"></div>
        <p className="text-gray-500 max-w-2xl mx-auto font-medium">
          Real feedback from real customers who trust Masha Mart for their daily organic needs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {reviews.map((review, i) => (
          <motion.div 
            key={review.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="bg-white p-8 rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-50 relative group hover:-translate-y-2 transition-all duration-300"
          >
            <div className="absolute top-6 right-8 text-gray-100 group-hover:text-rose-50 transition-colors">
              <Quote size={40} fill="currentColor" />
            </div>

            <div className="flex gap-1 mb-4">
              {[...Array(5)].map((_, idx) => (
                <Star 
                  key={idx} 
                  size={16} 
                  fill={idx < review.rating ? "#FFB300" : "transparent"} 
                  className={idx < review.rating ? "text-[#FFB300]" : "text-gray-200"}
                />
              ))}
            </div>

            <h4 className="font-bold text-gray-900 mb-2">{review.title}</h4>
            <p className="text-gray-600 text-sm leading-relaxed italic mb-6">
              "{review.body}"
            </p>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-rose-50 flex items-center justify-center text-rose-500 font-bold text-sm">
                {(review.user as any)?.full_name?.[0] || 'C'}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-bold text-gray-900">{(review.user as any)?.full_name || 'Verified Customer'}</span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
