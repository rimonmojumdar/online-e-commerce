import React, { useState, useEffect } from 'react';
import { Sparkles, ChevronLeft, ChevronRight, ShoppingBag, Flame, Laptop, Gem, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useApp } from '../context/AppContext';
import { CountdownTimer } from './CountdownTimer';

interface SlideProduct {
  id: string;
  name: string;
  image: string;
  originalPrice: number;
  discountPercentage: number;
}

interface Slide {
  id: number;
  badge: string;
  badgeIcon: React.ReactNode;
  title: string;
  titleBangla: string;
  description: string;
  couponCode?: string;
  ctaText: string;
  bgGradient: string;
  accentBlobColor: string;
  featuredProducts: SlideProduct[];
}

export const SliderBanner: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const { formatPrice, products, setActiveQuickView } = useApp();

  const slides: Slide[] = [
    {
      id: 1,
      badge: 'WEEKEND SPECIALS / সাপ্তাহিক ধামাকা',
      badgeIcon: <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />,
      title: 'Curate Your Premium Lifestyle',
      titleBangla: 'আপনার লাইফস্টাইল হোক আরও প্রিমিয়াম',
      description: 'Explore custom Electronics, high-end Fashion, Home essentials, Cosmetics, and Athletic gear. Use coupon TREND20 for 20% off!',
      couponCode: 'TREND20',
      ctaText: 'Start Shopping / কেনাকাটা করুন',
      bgGradient: 'bg-gradient-to-br from-zinc-900 via-zinc-950 to-indigo-950',
      accentBlobColor: 'bg-indigo-500/15',
      featuredProducts: [
        {
          id: 'elec-1',
          name: 'AeroPulse ANC Headphones',
          image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80',
          originalPrice: 189.99,
          discountPercentage: 60 // Let's set a super mega discount of 60% for promotional showcase!
        },
        {
          id: 'elec-2',
          name: 'VividSync Smart Watch',
          image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=80',
          originalPrice: 129.99,
          discountPercentage: 60
        }
      ]
    },
    {
      id: 2,
      badge: 'FESTIVAL SPECIAL / উৎসবের ধামাকা',
      badgeIcon: <Flame className="w-3.5 h-3.5 text-orange-400 animate-bounce" />,
      title: 'Eid & Festive Ultimate Collections',
      titleBangla: 'ঈদ ও উৎসবের এক্সক্লুসিভ কালেকশন',
      description: 'Celebrate in style with premium designer clothing, luxury accessories, and premium gifts with up to 60% discount!',
      couponCode: 'FEST60',
      ctaText: 'Explore Collection / কালেকশন দেখুন',
      bgGradient: 'bg-gradient-to-br from-zinc-900 via-rose-950 to-purple-950',
      accentBlobColor: 'bg-rose-500/15',
      featuredProducts: [
        {
          id: 'fash-1',
          name: 'Urban Waterproof Windbreaker',
          image: 'https://images.unsplash.com/photo-1548883354-7622d03aca27?w=300&auto=format&fit=crop&q=80',
          originalPrice: 84.99,
          discountPercentage: 60
        },
        {
          id: 'fash-2',
          name: 'Stratus Comfort Knit Sneakers',
          image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&auto=format&fit=crop&q=80',
          originalPrice: 110.00,
          discountPercentage: 60
        }
      ]
    },
    {
      id: 3,
      badge: 'TECH ZONE / নতুন গ্যাজেট',
      badgeIcon: <Laptop className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
      title: 'Next-Gen Smart Tech & Audio Gear',
      titleBangla: 'নতুন প্রযুক্তির সেরা ও ট্রেন্ডি গ্যাজেটস',
      description: 'Elevate your daily flow with intelligent smartwatches, premium noise-canceling headphones, and ergonomic workspaces.',
      couponCode: 'GEAR60',
      ctaText: 'Browse Gadgets / গ্যাজেট মেলা',
      bgGradient: 'bg-gradient-to-br from-zinc-900 via-zinc-950 to-emerald-950',
      accentBlobColor: 'bg-emerald-500/15',
      featuredProducts: [
        {
          id: 'elec-3',
          name: 'ProClick Mechanical Keyboard',
          image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=300&auto=format&fit=crop&q=80',
          originalPrice: 99.99,
          discountPercentage: 60
        },
        {
          id: 'elec-4',
          name: 'PrismCharge Dual Qi2 Dock',
          image: 'https://images.unsplash.com/photo-1622445262465-2481c4574875?w=300&auto=format&fit=crop&q=80',
          originalPrice: 69.99,
          discountPercentage: 60
        }
      ]
    }
  ];

  // Auto-play sliding mechanism
  useEffect(() => {
    if (isHovered) return;

    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);

    return () => clearInterval(timer);
  }, [isHovered, slides.length]);

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handleScrollToCatalog = () => {
    const catalog = document.getElementById('catalog-anchor');
    catalog?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleProductQuickView = (prodId: string) => {
    const match = products.find((p) => p.id === prodId);
    if (match) {
      setActiveQuickView(match);
    } else {
      handleScrollToCatalog();
    }
  };

  return (
    <div 
      className="relative overflow-hidden rounded-3xl mb-12 shadow-xl border border-zinc-150 dark:border-zinc-800 group"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
          className={`relative p-6 md:p-10 lg:p-12 min-h-[380px] md:min-h-[420px] flex flex-col justify-center text-white ${slides[currentSlide].bgGradient}`}
        >
          {/* Accent dynamic blurry background spots */}
          <div className={`absolute right-0 top-0 h-96 w-96 rounded-full blur-3xl pointer-events-none transition-all duration-1000 ${slides[currentSlide].accentBlobColor}`} />
          <div className="absolute left-1/3 bottom-0 h-64 w-64 rounded-full bg-zinc-900/40 blur-2xl pointer-events-none" />

          {/* Slide Layout - Split into Text on left, Products on the right or below */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10 w-full">
            
            {/* Left Column (Information and actions) */}
            <div className="lg:col-span-7 flex flex-col items-start gap-4">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 dark:bg-white/5 backdrop-blur-md px-3.5 py-1.5 text-4xs md:text-3xs font-extrabold tracking-widest text-zinc-100 uppercase border border-white/10">
                {slides[currentSlide].badgeIcon}
                <span>{slides[currentSlide].badge}</span>
              </span>

              <div className="space-y-1.5">
                <h1 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-none text-white font-sans">
                  {slides[currentSlide].title}
                </h1>
                <p className="text-base md:text-xl font-black text-indigo-300 tracking-wide font-sans">
                  {slides[currentSlide].titleBangla}
                </p>
              </div>

              <p className="text-2xs md:text-xs text-zinc-350 leading-relaxed font-semibold max-w-xl">
                {slides[currentSlide].description}
              </p>

              {/* Mega Promo Highlight tag */}
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1.5 bg-rose-500 text-white font-black text-4xs px-2.5 py-1 rounded-lg uppercase tracking-wider animate-pulse">
                  🔥 Special 60% Mega Discount / ৬০% মূল্যছাড়!
                </span>
                
                {slides[currentSlide].couponCode && (
                  <div className="text-[10px] font-black text-amber-300 flex items-center gap-1.5 bg-amber-500/10 px-3 py-1 rounded-lg border border-amber-500/20 font-mono uppercase tracking-wider">
                    <span>Coupon:</span>
                    <span className="bg-amber-400 text-zinc-950 font-black px-1.5 py-0.5 rounded text-4xs animate-bounce">
                      {slides[currentSlide].couponCode}
                    </span>
                  </div>
                )}
              </div>

              {/* Ticking Countdown Timer */}
              <div className="mt-1">
                <CountdownTimer />
              </div>

              <button 
                onClick={handleScrollToCatalog}
                className="mt-3 inline-flex items-center gap-2 rounded-xl bg-white text-zinc-950 hover:bg-indigo-600 hover:text-white dark:bg-zinc-100 dark:hover:bg-indigo-600 px-5 py-3 font-bold text-xs uppercase tracking-wider transition-all shadow-lg active:scale-95"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                {slides[currentSlide].ctaText}
              </button>
            </div>

            {/* Right Column / Below Text (Cute Curated Products Showcase with 60% discount badge!) */}
            <div className="lg:col-span-5 w-full">
              <div className="bg-white/5 backdrop-blur-md rounded-2xl p-4 border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-4xs font-black tracking-widest text-zinc-300 uppercase block">
                    Featured Products (60% Off Deals)
                  </span>
                  <span className="text-[9px] font-black text-rose-400 uppercase tracking-wider bg-rose-500/10 px-2 py-0.5 rounded">
                    Save Big
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {slides[currentSlide].featuredProducts.map((p) => {
                    const discounted = p.originalPrice * 0.4; // 60% Discount
                    return (
                      <div 
                        key={p.id}
                        onClick={() => handleProductQuickView(p.id)}
                        className="bg-zinc-950/40 hover:bg-zinc-950/75 border border-zinc-800 rounded-xl p-2.5 flex items-center gap-3 cursor-pointer transition-all hover:scale-[1.02] hover:border-zinc-700"
                        title="Click to Quick View Product / বিস্তারিত দেখুন"
                      >
                        {/* Image container with 60% off badge */}
                        <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-zinc-900 shrink-0">
                          <img 
                            src={p.image} 
                            alt={p.name} 
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <span className="absolute top-0 left-0 bg-rose-600 text-white font-black text-[7px] px-1 py-0.5 rounded-br uppercase">
                            -60%
                          </span>
                        </div>

                        {/* Product details */}
                        <div className="min-w-0 flex-1">
                          <h4 className="text-[10px] font-bold text-zinc-200 truncate leading-tight group-hover:text-white">
                            {p.name}
                          </h4>
                          <div className="flex items-baseline gap-1.5 mt-1">
                            <span className="text-xs font-black text-rose-400 font-mono">
                              {formatPrice(discounted)}
                            </span>
                            <span className="text-[9px] text-zinc-500 line-through font-mono">
                              {formatPrice(p.originalPrice)}
                            </span>
                          </div>
                          <span className="text-[8px] text-indigo-400 font-semibold block mt-0.5">
                            Quick View / কিনুন
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[9px] text-zinc-400 flex items-center justify-center gap-1 pt-1 border-t border-white/5 font-semibold">
                  <span>Scroll down to catalog to filter and view all products!</span>
                  <ArrowRight className="w-2.5 h-2.5" />
                </div>
              </div>
            </div>

          </div>
        </motion.div>
      </AnimatePresence>

      {/* Slide Navigation Arrow Controllers (Hidden on touch devices, shown on hover/desktop) */}
      <button
        onClick={handlePrev}
        className="absolute left-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-black/30 hover:bg-black/60 text-white backdrop-blur-sm border border-white/5 opacity-0 group-hover:opacity-100 transition-all z-20"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-4 h-4 md:w-5 h-5" />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-4 top-1/2 -translate-y-1/2 p-2 rounded-xl bg-black/30 hover:bg-black/60 text-white backdrop-blur-sm border border-white/5 opacity-0 group-hover:opacity-100 transition-all z-20"
        aria-label="Next slide"
      >
        <ChevronRight className="w-4 h-4 md:w-5 h-5" />
      </button>

      {/* Pagination slide indicators/dots */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2 z-20 bg-black/20 backdrop-blur-xs py-1.5 px-2.5 rounded-full border border-white/5">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            onClick={() => setCurrentSlide(index)}
            className={`h-1.5 rounded-full transition-all duration-300 ${
              currentSlide === index ? 'w-5 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/60'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
