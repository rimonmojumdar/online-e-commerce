import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { X, Star, ShoppingCart, Heart, ShieldCheck, Truck, RefreshCw, MessageSquare, Camera, Check, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { safeStorage } from '../utils/safeStorage';

interface ReviewItem {
  id: string;
  name: string;
  rating: number;
  comment: string;
  date: string;
  photo?: string; // base64 encoded local upload image or unsplash mock
}

export const QuickViewModal: React.FC = () => {
  const {
    activeQuickView,
    setActiveQuickView,
    addToCart,
    toggleWishlist,
    isInWishlist,
    formatPrice,
    addToast,
    t
  } = useApp();

  const [quantity, setQuantity] = useState(1);

  // Sizing & custom style states
  const [selectedSize, setSelectedSize] = useState<string>('L');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [heightCm, setHeightCm] = useState<string>('');
  const [weightKg, setWeightKg] = useState<string>('');
  const [recommendedSize, setRecommendedSize] = useState<string | null>(null);

  const [customColor, setCustomColor] = useState<string>('Default');
  const [customText, setCustomText] = useState<string>('');
  
  // Review specific states
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [newReviewName, setNewReviewName] = useState('');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [uploadedPhotoBase64, setUploadedPhotoBase64] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Load reviews from localStorage whenever activeQuickView changes
  useEffect(() => {
    if (!activeQuickView) return;

    setQuantity(1); // Reset quant
    setNewReviewName('');
    setNewReviewComment('');
    setNewReviewRating(5);
    setUploadedPhotoBase64(null);

    // Reset customizer and size guide
    setSelectedSize('L');
    setShowSizeGuide(false);
    setHeightCm('');
    setWeightKg('');
    setRecommendedSize(null);
    setCustomColor('Default');
    setCustomText('');

    const storageKey = `hub_reviews_${activeQuickView.id}`;
    const saved = safeStorage.getItem(storageKey);
    
    if (saved) {
      setReviews(JSON.parse(saved));
    } else {
      // High-quality localized fallback seed reviews to ensure the interface isn't empty!
      const initialSeedReviews: ReviewItem[] = [
        {
          id: 'seed-1',
          name: 'Rimond Majumder',
          rating: 5,
          comment: 'প্রোডাক্টটি অসাধারণ এবং ডেলিভারি অত্যন্ত দ্রুত ছিল! সেলারের ব্যবহার খুব ভালো ছিল। রিকমেন্ডেড!',
          date: 'June 25, 2026',
          photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80'
        },
        {
          id: 'seed-2',
          name: 'Sarah Khan',
          rating: 4,
          comment: 'Really premium build quality. Matches the specifications perfectly. Highly satisfied with TrendSphere Hub.',
          date: 'May 14, 2026',
          photo: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&q=80'
        }
      ];
      setReviews(initialSeedReviews);
      safeStorage.setItem(storageKey, JSON.stringify(initialSeedReviews));
    }
  }, [activeQuickView]);

  if (!activeQuickView) return null;

  const product = activeQuickView;
  const isLiked = isInWishlist(product.id);
  const discountedPrice = product.price * (1 - product.discountPercentage / 100);

  const handleAddToCart = () => {
    // Append customization details to product name or specs so they are visible in cart!
    const customizedProduct = {
      ...product,
      name: customColor !== 'Default' || customText 
        ? `${product.name} (${t(customColor)}${customText ? ` - "${customText}"` : ''}) [${selectedSize}]`
        : `${product.name} [${selectedSize}]`,
      specs: {
        ...product.specs,
        'Selected Size': selectedSize,
        'Color Theme': t(customColor),
        'Laser Engraving': customText || t('None')
      }
    };
    addToCart(customizedProduct, quantity);
    setActiveQuickView(null);
  };

  const incrementQty = () => setQuantity((q) => q + 1);
  const decrementQty = () => setQuantity((q) => (q > 1 ? q - 1 : 1));

  // File scratch / upload triggers
  const handlePhotoUploadChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files[0]) {
      processFile(files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      addToast('Please upload a valid image file / ছবি যুক্ত করুন', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setUploadedPhotoBase64(e.target.result as string);
        addToast('Photo review attached successfully / ছবি যুক্ত হয়েছে', 'success');
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and Drop files handles
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  // Submit Review form handlers
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewName.trim() || !newReviewComment.trim()) {
      addToast('Please write your name and review comment', 'warning');
      return;
    }

    const newRev: ReviewItem = {
      id: `rev-${Date.now()}`,
      name: newReviewName.trim(),
      rating: newReviewRating,
      comment: newReviewComment.trim(),
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      photo: uploadedPhotoBase64 || undefined
    };

    const updated = [newRev, ...reviews];
    setReviews(updated);

    // Save back to local storage
    const storageKey = `hub_reviews_${product.id}`;
    safeStorage.setItem(storageKey, JSON.stringify(updated));

    addToast('Review submitted! Thank you for the feedback 🌟', 'success');

    // Reset fields
    setNewReviewName('');
    setNewReviewComment('');
    setNewReviewRating(5);
    setUploadedPhotoBase64(null);
  };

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
                    ({reviews.length} customer reviews)
                  </span>
                </div>

                {/* Pricing Row */}
                <div className="flex items-baseline gap-3 mb-4 bg-zinc-50 dark:bg-zinc-900/40 p-3.5 rounded-2xl">
                  <span className="text-3xl font-black text-zinc-900 dark:text-white">
                    {formatPrice(discountedPrice)}
                  </span>
                  {product.discountPercentage > 0 && (
                    <span className="text-base text-gray-400 dark:text-zinc-500 line-through font-medium">
                      {formatPrice(product.price)}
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

                {/* DYNAMIC PRODUCT CUSTOMIZER (COLOR & ENGRAVING) */}
                <div className="mb-6 border-t border-b border-gray-100 dark:border-zinc-850 py-5 space-y-4">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t('Style Customizer')}</p>
                    {customColor !== 'Default' && (
                      <span className="text-3xs bg-indigo-500/10 text-indigo-500 px-2.5 py-1 rounded-full font-bold">
                        {t('Customized')}: {t(customColor)}
                      </span>
                    )}
                  </div>

                  {/* Colors */}
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-zinc-500">{t('Color Theme')}:</span>
                    <div className="flex items-center gap-2">
                      {[
                        { name: 'Default', hex: '#6366f1', label: 'Default Theme' },
                        { name: 'Carbon Black', hex: '#18181b', label: 'Carbon Black' },
                        { name: 'Steel Navy', hex: '#1e3a8a', label: 'Steel Navy' },
                        { name: 'Emerald Spruce', hex: '#064e3b', label: 'Emerald Spruce' },
                        { name: 'Crimson Blush', hex: '#991b1b', label: 'Crimson Blush' }
                      ].map((c) => (
                        <button
                          key={c.name}
                          onClick={() => {
                            setCustomColor(c.name);
                            addToast(`${t('Color set to')} ${t(c.name)}`, 'info');
                          }}
                          className={`w-6 h-6 rounded-full border-2 transition-all relative ${
                            customColor === c.name 
                              ? 'border-indigo-600 scale-110 shadow-sm' 
                              : 'border-transparent hover:scale-105'
                          }`}
                          style={{ backgroundColor: c.hex }}
                          title={t(c.label)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Custom Engraving Input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-medium text-zinc-500">{t('Custom Laser Engraving / Text')}:</label>
                      <span className="text-4xs text-zinc-400">{customText.length}/15 {t('chars')}</span>
                    </div>
                    <input
                      type="text"
                      maxLength={15}
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder={t('Enter text (e.g., your name)...')}
                      className="w-full text-xs rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 px-4 py-2.5 text-zinc-900 dark:text-white placeholder-gray-400 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                    
                    {customText && (
                      <div className="mt-2 bg-gradient-to-r from-indigo-50/50 to-purple-50/50 dark:from-zinc-900 dark:to-zinc-950 p-3 rounded-xl border border-indigo-100/30 dark:border-zinc-800 flex items-center justify-between">
                        <span className="text-3xs font-bold text-indigo-500 uppercase tracking-widest">{t('Live Preview')}:</span>
                        <span className="font-mono text-sm tracking-wider font-extrabold text-zinc-800 dark:text-white border-b border-dashed border-indigo-500 animate-pulse">
                          {customText}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* SIZING INTERACTIVE RECOMENDER */}
                <div className="mb-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-bold text-zinc-400 uppercase tracking-wider">{t('Select Perfect Size')}</p>
                    <button
                      onClick={() => setShowSizeGuide(!showSizeGuide)}
                      className="text-2xs font-extrabold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 underline underline-offset-2 flex items-center gap-1 transition-all"
                    >
                      📐 {t('Interactive Size Guide')}
                    </button>
                  </div>

                  {/* Size buttons */}
                  <div className="flex gap-2">
                    {['M', 'L', 'XL', 'XXL'].map((sz) => {
                      const isRecommended = recommendedSize === sz;
                      const isSelected = selectedSize === sz;
                      return (
                        <button
                          key={sz}
                          onClick={() => setSelectedSize(sz)}
                          className={`w-12 h-10 rounded-xl font-bold font-mono text-xs flex flex-col items-center justify-center transition-all border ${
                            isSelected
                              ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 border-zinc-950 dark:border-white shadow-md'
                              : isRecommended
                              ? 'bg-indigo-50 dark:bg-indigo-950/20 text-indigo-600 dark:text-indigo-400 border-indigo-350 dark:border-indigo-800'
                              : 'bg-white hover:bg-gray-50 dark:bg-zinc-950 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-gray-200 dark:border-zinc-800'
                          }`}
                        >
                          <span>{sz}</span>
                          {isRecommended && (
                            <span className="text-[7px] leading-none font-sans font-black uppercase tracking-tight text-indigo-500 animate-bounce">
                              {t('Fit')}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Dynamic Size Calculator Guide Expandable */}
                  {showSizeGuide && (
                    <div
                      className="bg-gray-50/50 dark:bg-zinc-950/50 p-4 rounded-xl border border-gray-200 dark:border-zinc-850 space-y-3"
                    >
                      <h4 className="text-xs font-bold text-zinc-800 dark:text-white flex items-center gap-1">
                        <span>💡</span> {t('Smart Fit Recommender')}
                      </h4>
                      <p className="text-3xs text-zinc-500 leading-relaxed">
                        {t('Enter your measurements below to calculate the most accurate, tailor-fit size recommendation based on your build.')}
                      </p>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{t('Height (cm)')}</label>
                          <input
                            type="number"
                            placeholder="e.g. 175"
                            value={heightCm}
                            onChange={(e) => setHeightCm(e.target.value)}
                            className="w-full text-xs rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-zinc-900 dark:text-white"
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">{t('Weight (kg)')}</label>
                          <input
                            type="number"
                            placeholder="e.g. 70"
                            value={weightKg}
                            onChange={(e) => setWeightKg(e.target.value)}
                            className="w-full text-xs rounded-lg border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 py-2 text-zinc-900 dark:text-white"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            const h = parseFloat(heightCm);
                            const w = parseFloat(weightKg);
                            if (!h || !w || h <= 0 || w <= 0) {
                              addToast('Please enter valid height and weight / সঠিক মান লিখুন', 'warning');
                              return;
                            }
                            let size = 'L';
                            if (w < 55) {
                              size = 'M';
                            } else if (w >= 55 && w < 72) {
                              size = 'L';
                            } else if (w >= 72 && w < 88) {
                              size = 'XL';
                            } else {
                              size = 'XXL';
                            }
                            setRecommendedSize(size);
                            addToast(`${t('Recommended Size')}: ${size}`, 'success');
                          }}
                          className="flex-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 py-2 font-bold text-3xs text-white uppercase tracking-wider transition-all"
                        >
                          {t('Get Fit Recommendation')}
                        </button>
                        {recommendedSize && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedSize(recommendedSize);
                              addToast(`${t('Applied size')} ${recommendedSize}`, 'success');
                            }}
                            className="px-3 rounded-lg bg-zinc-950 hover:bg-zinc-900 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-950 font-bold text-3xs uppercase tracking-wider transition-all"
                          >
                            {t('Apply')} {recommendedSize}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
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
                      Add {quantity} To Cart • {formatPrice(discountedPrice * quantity)}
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

          {/* REVIEWS & PHOTO RATINGS EXPANDABLE SECTION */}
          <div className="mt-12 pt-10 border-t border-gray-100 dark:border-zinc-800 space-y-8">
            <div className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-indigo-500" />
              <h3 className="text-base font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
                Customer Reviews & Photos ({reviews.length})
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Write review form (1/3 width) */}
              <div className="lg:col-span-1 bg-gray-50/50 dark:bg-zinc-950/30 border border-gray-150/60 dark:border-zinc-850 p-5 rounded-2xl space-y-4">
                <h4 className="text-2xs font-extrabold uppercase text-indigo-600 dark:text-indigo-400 tracking-wider">
                  Write a Photo Review / মতামত লিখুন
                </h4>

                <form onSubmit={handleSubmitReview} className="space-y-4">
                  {/* Name field */}
                  <div>
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      value={newReviewName}
                      onChange={(e) => setNewReviewName(e.target.value)}
                      placeholder="Enter name (e.g., Rimond)..."
                      className="w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-2 px-3 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Rating selection (Stars) */}
                  <div>
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Rating</label>
                    <div className="flex items-center gap-1.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setNewReviewRating(i + 1)}
                          className="text-amber-400 focus:outline-none hover:scale-110 transition-transform"
                        >
                          <Star className={`w-5 h-5 ${i < newReviewRating ? 'fill-current' : 'opacity-25'}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Comment box */}
                  <div>
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1">Feedback Comment</label>
                    <textarea
                      required
                      rows={3}
                      value={newReviewComment}
                      onChange={(e) => setNewReviewComment(e.target.value)}
                      placeholder="Share your experience about durability, style..."
                      className="w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 py-2 px-3 text-xs font-semibold focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  {/* Drag and Drop Product Photo area */}
                  <div>
                    <label className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider block mb-1.5">Product Photo (Optional)</label>
                    
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={() => fileInputRef.current?.click()}
                      className={`border-2 border-dashed rounded-xl p-4 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-1.5 ${
                        dragActive 
                          ? 'border-indigo-500 bg-indigo-50/20' 
                          : 'border-gray-200 hover:border-indigo-300 dark:border-zinc-800 dark:hover:border-zinc-700 bg-white dark:bg-zinc-900'
                      }`}
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUploadChange}
                        className="hidden"
                      />
                      
                      {uploadedPhotoBase64 ? (
                        <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-zinc-200">
                          <img src={uploadedPhotoBase64} className="w-full h-full object-cover" alt="Uploaded review" />
                          <div className="absolute inset-0 bg-emerald-500/10 flex items-center justify-center text-emerald-500 font-black">
                            <Check className="w-5 h-5 bg-white rounded-full p-0.5 shadow-sm" />
                          </div>
                        </div>
                      ) : (
                        <>
                          <Camera className="w-5 h-5 text-zinc-400" />
                          <span className="text-[10px] font-bold text-zinc-500">
                            Drag & drop or Click to upload
                          </span>
                          <span className="text-[8px] text-zinc-400 font-semibold block leading-tight">
                            PNG, JPG under 2MB
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Submit review CTA */}
                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider transition-all border-b-2 border-indigo-800"
                  >
                    Submit Review / মতামত পাঠান
                  </button>
                </form>
              </div>

              {/* Review Feed list (2/3 width) */}
              <div className="lg:col-span-2 space-y-4 max-h-[420px] overflow-y-auto pr-1.5 scrollbar-thin">
                {reviews.length === 0 ? (
                  <div className="text-center py-12 bg-gray-50/50 dark:bg-zinc-950/20 rounded-2xl border border-dashed border-gray-200 dark:border-zinc-800/80">
                    <MessageSquare className="w-8 h-8 text-zinc-300 mx-auto mb-2 animate-bounce" />
                    <h5 className="text-xs font-bold text-zinc-700 dark:text-zinc-300">No Photo Reviews Yet</h5>
                    <p className="text-3xs text-zinc-400 max-w-xs mx-auto mt-1 font-semibold leading-normal">
                      Be the very first customer to submit a premium review rating with photos!
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-white dark:bg-zinc-900 border border-gray-150/80 dark:border-zinc-850 p-4 rounded-2xl space-y-2.5 flex justify-between gap-4 items-start"
                      >
                        {/* Feed details */}
                        <div className="space-y-1.5 flex-1">
                          {/* Name & Stars header */}
                          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="text-xs font-black text-zinc-900 dark:text-white">{rev.name}</span>
                            <span className="text-[10px] text-zinc-400 dark:text-zinc-500 font-bold">{rev.date}</span>
                            
                            <div className="flex items-center text-amber-400">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star
                                  key={i}
                                  className={`w-3 h-3 ${i < rev.rating ? 'fill-current' : 'opacity-25'}`}
                                />
                              ))}
                            </div>
                          </div>

                          {/* comment body */}
                          <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed font-semibold">
                            {rev.comment}
                          </p>
                        </div>

                        {/* Customer Attached Photo */}
                        {rev.photo && (
                          <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl overflow-hidden bg-gray-50 dark:bg-zinc-950 border border-zinc-150 dark:border-zinc-800 shrink-0 select-none shadow-sm cursor-zoom-in group relative">
                            <img
                              src={rev.photo}
                              className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-250"
                              alt="Review attachment"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
