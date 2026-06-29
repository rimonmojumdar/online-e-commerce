import React from 'react';
import { Product } from '../types';
import { useApp } from '../context/AppContext';
import { Heart, RefreshCw, Eye, ShoppingCart, Star } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const {
    addToCart,
    toggleWishlist,
    isInWishlist,
    addToCompare,
    isInCompare,
    setActiveQuickView,
    addToRecentlyViewed,
    formatPrice,
  } = useApp();

  const isLiked = isInWishlist(product.id);
  const isCompared = isInCompare(product.id);

  // Calculate discounted price
  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  const handleQuickView = () => {
    addToRecentlyViewed(product);
    setActiveQuickView(product);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.3 }}
      className="group relative flex flex-col justify-between overflow-hidden rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300"
      id={`product-card-${product.id}`}
    >
      {/* BADGES & ACTIONS IMAGES CONTAINER */}
      <div className="relative aspect-square w-full overflow-hidden bg-gray-50 dark:bg-zinc-950">
        <img
          src={product.image}
          alt={product.name}
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Floating Badges */}
        <div className="absolute top-3 left-3 z-10 flex flex-col gap-1.5">
          {product.discountPercentage > 0 && (
            <span className="inline-flex items-center rounded-lg bg-rose-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm animate-pulse">
              -{product.discountPercentage}% OFF
            </span>
          )}
          {product.isFlashSale && (
            <span className="inline-flex items-center rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-bold text-black shadow-sm">
              ⚡ FLASH
            </span>
          )}
          {product.isNewArrival && (
            <span className="inline-flex items-center rounded-lg bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white shadow-sm">
              NEW
            </span>
          )}
        </div>

        {/* Rating Floating Badge */}
        <div className="absolute bottom-3 left-3 z-10 inline-flex items-center gap-1 rounded-lg bg-white/95 dark:bg-zinc-950/95 px-2 py-1 text-xs font-semibold text-zinc-900 dark:text-white shadow-md backdrop-blur-xs">
          <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
          <span>{product.rating}</span>
          <span className="text-gray-400 dark:text-zinc-500 text-3xs font-normal">({product.reviewsCount})</span>
        </div>

        {/* Hover Action Overlay Side buttons */}
        <div className="absolute top-3 right-3 z-10 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-2 group-hover:translate-x-0 transition-transform">
          {/* Wishlist button */}
          <button
            onClick={() => toggleWishlist(product)}
            className={`p-2.5 rounded-xl border shadow-md backdrop-blur-sm transition-all duration-200 ${
              isLiked
                ? 'bg-rose-500 border-rose-500 text-white hover:bg-rose-600'
                : 'bg-white/95 border-gray-100 text-zinc-600 hover:text-rose-500 hover:bg-white dark:bg-zinc-950/95 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-rose-400 dark:hover:bg-zinc-900'
            }`}
            title={isLiked ? 'Remove from wishlist' : 'Add to wishlist'}
            aria-label="Wishlist"
          >
            <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
          </button>

          {/* Compare Button */}
          <button
            onClick={() => addToCompare(product)}
            className={`p-2.5 rounded-xl border shadow-md backdrop-blur-sm transition-all duration-200 ${
              isCompared
                ? 'bg-indigo-600 border-indigo-600 text-white'
                : 'bg-white/95 border-gray-100 text-zinc-600 hover:text-indigo-600 hover:bg-white dark:bg-zinc-950/95 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-indigo-400'
            }`}
            title={isCompared ? 'Comparing' : 'Add to compare'}
            aria-label="Compare"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Quick View Button */}
          <button
            onClick={handleQuickView}
            className="p-2.5 rounded-xl border border-gray-100 bg-white/95 text-zinc-600 shadow-md backdrop-blur-sm hover:text-indigo-600 hover:bg-white dark:bg-zinc-950/95 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-indigo-400 transition-all duration-200"
            title="Quick view product"
            aria-label="Quick View"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Out of stock overlay */}
        {!product.inStock && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-black/60 backdrop-blur-xs">
            <span className="rounded-xl bg-zinc-950/90 px-4 py-2 text-sm font-bold tracking-widest text-white uppercase border border-zinc-800">
              Sold Out
            </span>
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="flex flex-1 flex-col p-4 justify-between gap-3">
        <div>
          {/* Brand & Category */}
          <div className="flex items-center justify-between gap-1 mb-1">
            <span className="text-3xs font-mono tracking-wider text-zinc-400 dark:text-zinc-500 uppercase">
              {product.brand}
            </span>
            <span className="text-3xs font-medium px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400">
              {product.category}
            </span>
          </div>

          {/* Product Name */}
          <h3
            onClick={handleQuickView}
            className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer line-clamp-2 transition-colors min-h-[40px]"
          >
            {product.name}
          </h3>
        </div>

        {/* Pricing and Action Row */}
        <div>
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-base font-bold text-zinc-900 dark:text-white">
              {formatPrice(discountedPrice)}
            </span>
            {product.discountPercentage > 0 && (
              <span className="text-xs text-gray-400 dark:text-zinc-500 line-through">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          {/* Add To Cart CTA Button */}
          {product.inStock ? (
            <button
              onClick={() => addToCart(product)}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 py-2.5 px-4 text-xs font-bold uppercase tracking-wider hover:bg-indigo-600 hover:text-white dark:hover:bg-indigo-600 dark:hover:text-white shadow-xs transition-all active:scale-[0.98]"
              aria-label={`Add ${product.name} to cart`}
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              Add To Cart
            </button>
          ) : (
            <button
              disabled
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 py-2.5 px-4 text-xs font-bold uppercase tracking-wider cursor-not-allowed border border-gray-200/50 dark:border-zinc-800/50"
            >
              Unavailable
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};
