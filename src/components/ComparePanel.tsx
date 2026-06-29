import React from 'react';
import { useApp } from '../context/AppContext';
import { X, RefreshCw, ShoppingCart, CheckCircle, AlertCircle, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ComparePanel: React.FC = () => {
  const {
    compareList,
    showCompare,
    setShowCompare,
    removeFromCompare,
    clearCompare,
    addToCart,
    formatPrice,
  } = useApp();

  if (!showCompare) return null;

  // Gather all unique specification keys across all compared products
  const allSpecKeys = Array.from(
    new Set(
      compareList.flatMap((product) => Object.keys(product.specs))
    )
  ) as string[];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowCompare(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal panel container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 30 }}
          className="relative max-w-5xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-2xl p-6 md:p-8 z-10 scrollbar-thin"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-zinc-800 mb-6">
            <div className="flex items-center gap-2.5">
              <RefreshCw className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-white">
                Compare Products
              </h2>
              <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-bold px-2 py-0.5 rounded-full">
                {compareList.length}/3 Selected
              </span>
            </div>
            <div className="flex items-center gap-3">
              {compareList.length > 0 && (
                <button
                  onClick={clearCompare}
                  className="text-2xs font-extrabold uppercase tracking-wider text-rose-500 hover:text-rose-600 transition-colors"
                >
                  Clear All
                </button>
              )}
              <button
                onClick={() => setShowCompare(false)}
                className="p-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-zinc-400 hover:text-zinc-700 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-zinc-500 dark:hover:text-white transition-colors"
                aria-label="Close compare window"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Matrix comparative details Grid */}
          {compareList.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-full bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center mb-4 border border-dashed border-gray-200 dark:border-zinc-800">
                <RefreshCw className="w-6 h-6 text-zinc-400" />
              </div>
              <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">
                No products selected for comparison
              </h3>
              <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-sm">
                Add up to 3 products to compare by clicking the refresh icon on any product card.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-zinc-800/80">
                    <th className="py-4 pr-4 text-xs font-bold text-zinc-400 uppercase tracking-wider w-1/4">
                      Product Specs Comparison
                    </th>
                    {compareList.map((product) => {
                      const discountedPrice = product.price * (1 - product.discountPercentage / 100);
                      return (
                        <th key={product.id} className="py-4 px-4 w-1/4 relative group">
                          {/* Remove button */}
                          <button
                            onClick={() => removeFromCompare(product.id)}
                            className="absolute top-2 right-2 p-1 rounded-full bg-rose-50 text-rose-500 hover:bg-rose-100 dark:bg-rose-950/20 dark:text-rose-400 transition-all opacity-0 group-hover:opacity-100"
                            title="Remove from compare"
                            aria-label="Remove from comparison"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>

                          <div className="flex flex-col gap-2">
                            {/* Product mini image */}
                            <div className="aspect-square w-24 h-24 rounded-2xl overflow-hidden bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800/80 self-center">
                              <img
                                src={product.image}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <div className="text-center mt-2">
                              <span className="text-4xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                                {product.brand}
                              </span>
                              <h4 className="text-xs font-extrabold text-zinc-900 dark:text-white line-clamp-2 min-h-[32px] leading-tight">
                                {product.name}
                              </h4>
                            </div>
                          </div>
                        </th>
                      );
                    })}
                    {/* Fill in the empty slots to maintain layout if < 3 */}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <th key={`empty-header-${i}`} className="py-4 px-4 w-1/4 text-center text-zinc-300 dark:text-zinc-700 text-xs font-normal italic border border-dashed border-gray-100 dark:border-zinc-850 rounded-2xl">
                          Empty slot. Add another item!
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-zinc-800/40 text-xs">
                  {/* PRICE ROW */}
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                      Price / মূল্য
                    </td>
                    {compareList.map((product) => {
                      const discountedPrice = product.price * (1 - product.discountPercentage / 100);
                      return (
                        <td key={product.id} className="py-3.5 px-4 font-black text-indigo-600 dark:text-indigo-400 text-sm">
                          {formatPrice(discountedPrice)}
                          {product.discountPercentage > 0 && (
                            <span className="text-4xs text-gray-400 line-through block font-medium">
                              Regular: {formatPrice(product.price)}
                            </span>
                          )}
                        </td>
                      );
                    })}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={`empty-price-${i}`} className="py-3.5 px-4 text-zinc-300 dark:text-zinc-800">
                          -
                        </td>
                      ))}
                  </tr>

                  {/* RATING ROW */}
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                      Rating & Reviews
                    </td>
                    {compareList.map((product) => (
                      <td key={product.id} className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white">
                          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" />
                          <span>{product.rating}</span>
                          <span className="text-4xs text-zinc-400">({product.reviewsCount} reviews)</span>
                        </div>
                      </td>
                    ))}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={`empty-rating-${i}`} className="py-3.5 px-4 text-zinc-300 dark:text-zinc-800">
                          -
                        </td>
                      ))}
                  </tr>

                  {/* AVAILABILITY ROW */}
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                      Availability / স্টক
                    </td>
                    {compareList.map((product) => (
                      <td key={product.id} className="py-3.5 px-4">
                        {product.inStock ? (
                          <span className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                            <CheckCircle className="w-3.5 h-3.5" /> In Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-rose-500 dark:text-rose-400 font-bold">
                            <AlertCircle className="w-3.5 h-3.5" /> Out of Stock
                          </span>
                        )}
                      </td>
                    ))}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={`empty-stock-${i}`} className="py-3.5 px-4 text-zinc-300 dark:text-zinc-800">
                          -
                        </td>
                      ))}
                  </tr>

                  {/* CATEGORY ROW */}
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                      Category
                    </td>
                    {compareList.map((product) => (
                      <td key={product.id} className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300 font-medium">
                        {product.category}
                      </td>
                    ))}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={`empty-cat-${i}`} className="py-3.5 px-4 text-zinc-300 dark:text-zinc-800">
                          -
                        </td>
                      ))}
                  </tr>

                  {/* SPECIFICATION MATRIX DETAILS ROWS */}
                  {allSpecKeys.map((specKey) => (
                    <tr key={specKey}>
                      <td className="py-3.5 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide">
                        {specKey}
                      </td>
                      {compareList.map((product) => (
                        <td key={product.id} className="py-3.5 px-4 text-zinc-700 dark:text-zinc-300 font-medium">
                          {product.specs[specKey] || <span className="text-zinc-350 dark:text-zinc-700 italic">Not applicable</span>}
                        </td>
                      ))}
                      {compareList.length < 3 &&
                        Array.from({ length: 3 - compareList.length }).map((_, i) => (
                          <td key={`empty-spec-${specKey}-${i}`} className="py-3.5 px-4 text-zinc-300 dark:text-zinc-800">
                            -
                          </td>
                        ))}
                    </tr>
                  ))}

                  {/* ACTION TRIGGER CTA BUTTONS */}
                  <tr>
                    <td className="py-4 pr-4 font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-wide border-b-0">
                      Cart Actions
                    </td>
                    {compareList.map((product) => (
                      <td key={product.id} className="py-4 px-4 border-b-0">
                        {product.inStock ? (
                          <button
                            onClick={() => addToCart(product)}
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 py-2 text-3xs font-bold uppercase tracking-wider hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white transition-colors"
                          >
                            <ShoppingCart className="w-3.5 h-3.5" />
                            Add To Cart
                          </button>
                        ) : (
                          <button
                            disabled
                            className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-gray-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 py-2 text-3xs font-bold uppercase tracking-wider cursor-not-allowed border border-gray-200/40 dark:border-zinc-800/40"
                          >
                            Sold Out
                          </button>
                        )}
                      </td>
                    ))}
                    {compareList.length < 3 &&
                      Array.from({ length: 3 - compareList.length }).map((_, i) => (
                        <td key={`empty-action-${i}`} className="py-4 px-4 border-b-0">
                          -
                        </td>
                      ))}
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
