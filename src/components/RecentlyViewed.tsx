import React from 'react';
import { useApp } from '../context/AppContext';
import { Clock, Eye } from 'lucide-react';
import { motion } from 'motion/react';

export const RecentlyViewed: React.FC = () => {
  const { recentlyViewed, setActiveQuickView, formatPrice } = useApp();

  if (recentlyViewed.length === 0) return null;

  return (
    <section className="py-10 border-t border-gray-100 dark:border-zinc-850 mt-12">
      <div className="flex items-center gap-2 mb-6">
        <Clock className="w-5 h-5 text-indigo-500" />
        <h3 className="text-lg font-extrabold text-zinc-900 dark:text-white">
          Recently Viewed / আপনার সম্প্রতি দেখা পণ্য
        </h3>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        {recentlyViewed.map((product) => {
          const discountedPrice = product.price * (1 - product.discountPercentage / 100);
          return (
            <motion.div
              key={`recent-${product.id}`}
              whileHover={{ y: -4, scale: 1.02 }}
              className="group relative rounded-xl border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 flex flex-col justify-between shadow-xs hover:shadow-md cursor-pointer transition-all duration-200"
              onClick={() => setActiveQuickView(product)}
            >
              {/* Image thumbnail */}
              <div className="aspect-square rounded-lg overflow-hidden bg-gray-50 dark:bg-zinc-950 mb-2 relative">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-indigo-900/10 opacity-0 group-hover:opacity-100 flex items-center justify-center backdrop-blur-3xs transition-opacity">
                  <Eye className="w-4 h-4 text-white drop-shadow-md" />
                </div>
              </div>

              {/* Info */}
              <div>
                <span className="text-4xs font-mono font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide block">
                  {product.brand}
                </span>
                <h4 className="text-2xs font-bold text-zinc-850 dark:text-zinc-200 line-clamp-1 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors">
                  {product.name}
                </h4>
                <p className="text-xs font-black text-zinc-950 dark:text-white mt-0.5">
                  {formatPrice(discountedPrice)}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
