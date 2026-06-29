import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, Heart, ShoppingCart, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const WishlistDrawer: React.FC = () => {
  const {
    wishlist,
    showWishlist,
    setShowWishlist,
    toggleWishlist,
    addToCart,
    addToast,
    formatPrice,
  } = useApp();

  if (!showWishlist) return null;

  const handleMoveToCart = (product: any) => {
    if (!product.inStock) {
      addToast('Sorry! This product is currently out of stock.', 'warning');
      return;
    }
    // Add to cart
    addToCart(product, 1);
    // Remove from wishlist
    toggleWishlist(product);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowWishlist(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Sliding Panel */}
        <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="w-screen max-w-md bg-white dark:bg-zinc-900 border-l border-gray-100 dark:border-zinc-800 shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
                <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                  Your Wishlist
                </h2>
                <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-2xs font-bold px-2 py-0.5 rounded-full">
                  {wishlist.length}
                </span>
              </div>
              <button
                onClick={() => setShowWishlist(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 transition-colors"
                aria-label="Close wishlist drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Wishlist Items list (Middle) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {wishlist.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-4">
                  <div className="w-16 h-16 rounded-full bg-rose-50 dark:bg-zinc-950 flex items-center justify-center mb-4">
                    <Heart className="w-8 h-8 text-rose-500" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">
                    Your wishlist is empty
                  </h3>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs mb-6">
                    See something you love? Tap the heart icon to save it for later.
                  </p>
                  <button
                    onClick={() => setShowWishlist(false)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider hover:bg-rose-500 hover:text-white dark:hover:bg-rose-500 dark:hover:text-white transition-colors"
                  >
                    Start Browsing
                  </button>
                </div>
              ) : (
                wishlist.map((product) => {
                  const discountedPrice = product.price * (1 - product.discountPercentage / 100);
                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 p-3 rounded-2xl border border-gray-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 relative group"
                    >
                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <span className="text-4xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                          {product.brand}
                        </span>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                          {product.name}
                        </h4>
                        <p className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold mt-0.5">
                          {formatPrice(discountedPrice)}{' '}
                          {product.discountPercentage > 0 && (
                            <span className="text-4xs font-normal text-gray-400 line-through">
                              {formatPrice(product.price)}
                            </span>
                          )}
                        </p>

                        {/* Move To Cart Action CTA */}
                        <div className="mt-2.5 flex items-center gap-2">
                          {product.inStock ? (
                            <button
                              onClick={() => handleMoveToCart(product)}
                              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 py-1.5 px-3 text-4xs font-bold uppercase tracking-wider hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white transition-all duration-200"
                            >
                              <ShoppingCart className="w-3 h-3" />
                              Move to Cart
                            </button>
                          ) : (
                            <span className="text-4xs font-bold text-zinc-400 dark:text-zinc-600 uppercase">
                              Out of stock
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Delete Button */}
                      <button
                        onClick={() => toggleWishlist(product)}
                        className="absolute top-3 right-3 text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                        title="Remove bookmark"
                        aria-label="Remove bookmark"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer summary buttons */}
            {wishlist.length > 0 && (
              <div className="p-6 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/40">
                <button
                  onClick={() => setShowWishlist(false)}
                  className="w-full flex items-center justify-center gap-2 rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-bold py-3.5 px-6 text-sm uppercase tracking-wider hover:bg-indigo-600 dark:hover:bg-indigo-600 dark:hover:text-white transition-colors"
                >
                  Continue Shopping
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
