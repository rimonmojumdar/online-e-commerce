import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Star, ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const QuickViewModal: React.FC = () => {
  const {
    activeQuickView,
    setActiveQuickView,
    addToCart,
    toggleWishlist,
    isInWishlist,
  } = useApp();

  const [quantity, setQuantity] = useState(1);

  if (!activeQuickView) return null;

  const product = activeQuickView;
  const isLiked = isInWishlist(product.id);
  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    setActiveQuickView(null);
  };

  const incrementQty = () => setQuantity((q) => q + 1);
  const decrementQty = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setActiveQuickView(null)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal content container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 15 }}
          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
          className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-2xl p-6 md:p-8 z-10 scrollbar-thin"
        >
          {/* Close button */}
          <button
            onClick={() => setActiveQuickView(null)}
            className="absolute top-4 right-4 p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-zinc-500 hover:text-zinc-800 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-all duration-200"
            aria-label="Close product view"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Grid Layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Left Column: Product Image & Floating badges */}
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 dark:bg-zinc-950 border border-gray-100 dark:border-zinc-800/60 max-h-[380px] md:max-h-[420px] self-center w-full">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover object-center"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 left-4 z-10 flex flex-col gap-1.5">
                {product.discountPercentage > 0 && (
                  <span className="rounded-lg bg-rose-500 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    -{product.discountPercentage}% OFF
                  </span>
                )}
                {product.isFeatured && (
                  <span className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    FEATURED
                  </span>
                )}
              </div>
            </div>

            {/* Right Column: Information panel */}
            <div className="flex flex-col justify-between">
              <div>
                {/* Brand & Category row */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-mono font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                    {product.brand}
                  </span>
                  <span className="text-gray-300 dark:text-zinc-700">•</span>
                  <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {product.category}
                  </span>
                </div>

                {/* Name */}
                <h2 className="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-white mb-2 leading-tight">
                  {product.name}
                </h2>

                {/* Rating & Review counter */}
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < Math.floor(product.rating) ? 'fill-current' : 'opacity-30'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                    {product.rating}
                  </span>
                  <span className="text-xs text-zinc-400 dark:text-zinc-500">
                    ({product.reviewsCount} customer reviews)
                  </span>
                </div>

                {/* Pricing Row */}
                <div className="flex items-baseline gap-3 mb-4 bg-zinc-50 dark:bg-zinc-900/40 p-3.5 rounded-2xl">
                  <span className="text-3xl font-black text-zinc-900 dark:text-white">
                    ${discountedPrice.toFixed(2)}
                  </span>
                  {product.discountPercentage > 0 && (
                    <span className="text-base text-gray-400 dark:text-zinc-500 line-through font-medium">
                      ${product.price.toFixed(2)}
                    </span>
                  )}
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-600 dark:text-zinc-350 mb-5 leading-relaxed">
                  {product.description}
                </p>

                {/* Specifications List */}
                <div className="mb-6">
                  <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Specifications</p>
                  <div className="grid grid-cols-2 gap-2 bg-gray-50/50 dark:bg-zinc-950/40 p-4 rounded-xl border border-gray-100 dark:border-zinc-800/50">
                    {Object.entries(product.specs).map(([key, value]) => (
                      <div key={key} className="text-xs flex flex-col gap-0.5">
                        <span className="text-zinc-400 dark:text-zinc-500 font-medium">{key}</span>
                        <span className="font-semibold text-zinc-800 dark:text-zinc-200">{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Operations Tray */}
              <div className="pt-4 border-t border-gray-100 dark:border-zinc-800">
                {/* Quantity and Wishlist Row */}
                <div className="flex flex-col sm:flex-row items-center gap-4">
                  {/* Quantity selector */}
                  {product.inStock && (
                    <div className="flex items-center border border-gray-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 overflow-hidden w-full sm:w-auto">
                      <button
                        onClick={decrementQty}
                        className="px-4 py-2 text-zinc-500 hover:bg-gray-100 dark:hover:bg-zinc-900 font-bold transition-all"
                        aria-label="Decrease quantity"
                      >
                        -
                      </button>
                      <span className="px-4 py-2 text-sm font-mono font-bold text-zinc-900 dark:text-white select-none">
                        {quantity}
                      </span>
                      <button
                        onClick={incrementQty}
                        className="px-4 py-2 text-zinc-500 hover:bg-gray-100 dark:hover:bg-zinc-900 font-bold transition-all"
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                  )}

                  {/* Add to Cart Trigger */}
                  {product.inStock ? (
                    <button
                      onClick={handleAddToCart}
                      className="flex-1 w-full flex items-center justify-center gap-2 rounded-xl bg-indigo-600 text-white font-bold py-3 px-6 text-sm uppercase tracking-wider hover:bg-indigo-700 shadow-lg shadow-indigo-150 dark:shadow-none transition-all"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      Add {quantity} To Cart • ${(discountedPrice * quantity).toFixed(2)}
                    </button>
                  ) : (
                    <div className="flex-1 w-full text-center py-3 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 font-bold uppercase rounded-xl border border-gray-200/50 dark:border-zinc-800/50 text-xs tracking-wider">
                      Currently Out of Stock
                    </div>
                  )}

                  {/* Wishlist Shortcut */}
                  <button
                    onClick={() => toggleWishlist(product)}
                    className={`p-3 rounded-xl border transition-colors shrink-0 w-full sm:w-auto flex items-center justify-center gap-2 text-xs font-semibold uppercase ${
                      isLiked
                        ? 'bg-rose-50 border-rose-200 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/20 dark:border-rose-800 dark:text-rose-400'
                        : 'border-gray-200 text-zinc-500 hover:text-rose-500 dark:border-zinc-800 dark:text-zinc-400 hover:bg-gray-50'
                    }`}
                    title={isLiked ? 'Remove from wishlist' : 'Add to wishlist'}
                  >
                    <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="sm:hidden">{isLiked ? 'Wishlisted' : 'Wishlist'}</span>
                  </button>
                </div>

                {/* Additional Trust badges */}
                <div className="flex flex-wrap items-center justify-between gap-4 mt-6 text-3xs text-zinc-400 font-semibold uppercase tracking-widest">
                  <div className="flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-emerald-500" />
                    <span>Free Shipping</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    <span>2 Year Warranty</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <RefreshCw className="w-4 h-4 text-emerald-500" />
                    <span>30-Day Returns</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
