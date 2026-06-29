import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { ProductCard } from './ProductCard';
import { Sparkles, TrendingUp, Grid, Flame, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const SpecialSections: React.FC = () => {
  const { products } = useApp();
  const [activeTab, setActiveTab] = useState<'featured' | 'trending' | 'new' | 'flash'>('featured');

  // Countdown timer for Flash Sale (resets daily or counts down from 24h)
  const [timeLeft, setTimeLeft] = useState({ hours: 7, minutes: 42, seconds: 19 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          // Reset to 12 hours for simulation
          return { hours: 12, minutes: 0, seconds: 0 };
        }
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Filter products for each section
  const featured = products.filter((p) => p.isFeatured).slice(0, 4);
  const trending = products.filter((p) => p.isTrending).slice(0, 4);
  const newArrivals = products.filter((p) => p.isNewArrival).slice(0, 4);
  const flashSale = products.filter((p) => p.isFlashSale).slice(0, 4);

  const tabConfigs = [
    { id: 'featured' as const, label: 'Featured Products', labelBn: 'নির্বাচিত পণ্যসমূহ', icon: <Sparkles className="w-4 h-4" />, data: featured, color: 'text-indigo-600 dark:text-indigo-400' },
    { id: 'trending' as const, label: 'Trending', labelBn: 'জনপ্রিয় পণ্য', icon: <TrendingUp className="w-4 h-4" />, data: trending, color: 'text-purple-600 dark:text-purple-400' },
    { id: 'new' as const, label: 'New Arrivals', labelBn: 'নতুন কালেকশন', icon: <Grid className="w-4 h-4" />, data: newArrivals, color: 'text-emerald-600 dark:text-emerald-400' },
    { id: 'flash' as const, label: 'Flash Sale', labelBn: 'ফ্ল্যাশ সেল', icon: <Flame className="w-4 h-4 animate-bounce" />, data: flashSale, color: 'text-rose-500 dark:text-rose-400' },
  ];

  const activeConfig = tabConfigs.find((tab) => tab.id === activeTab)!;

  return (
    <section className="py-12 border-b border-gray-100 dark:border-zinc-800">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
        <div>
          <span className="text-xs font-mono font-bold tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
            Curated Showroom / বিশেষ গ্যালারি
          </span>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white mt-1">
            Exclusive Collections
          </h2>
        </div>

        {/* Tab Controllers */}
        <div className="flex flex-wrap gap-2 bg-gray-50 dark:bg-zinc-900/50 p-1.5 rounded-2xl border border-gray-100 dark:border-zinc-800/80 max-w-full">
          {tabConfigs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white shadow-md'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white'
                }`}
              >
                <span className={isActive ? tab.color : 'text-zinc-400'}>{tab.icon}</span>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* FLASH SALE LIVE COUNTDOWN */}
      {activeTab === 'flash' && (
        <div className="mb-6 flex flex-col sm:flex-row items-center gap-4 bg-rose-500/5 dark:bg-rose-500/10 border border-rose-200/50 dark:border-rose-800/40 p-4 rounded-2xl animate-pulse">
          <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400 font-bold text-sm">
            <Clock className="w-5 h-5 shrink-0" />
            <span>LIMITED TIME DEALS / শেষ হওয়ার বাকি:</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex flex-col items-center justify-center bg-rose-500 text-white rounded-lg px-3 py-1 font-mono font-bold text-sm min-w-[45px]">
              {String(timeLeft.hours).padStart(2, '0')}
              <span className="text-4xs font-sans uppercase font-normal opacity-75">Hrs</span>
            </div>
            <span className="font-bold text-rose-500">:</span>
            <div className="flex flex-col items-center justify-center bg-rose-500 text-white rounded-lg px-3 py-1 font-mono font-bold text-sm min-w-[45px]">
              {String(timeLeft.minutes).padStart(2, '0')}
              <span className="text-4xs font-sans uppercase font-normal opacity-75">Min</span>
            </div>
            <span className="font-bold text-rose-500">:</span>
            <div className="flex flex-col items-center justify-center bg-rose-500 text-white rounded-lg px-3 py-1 font-mono font-bold text-sm min-w-[45px]">
              {String(timeLeft.seconds).padStart(2, '0')}
              <span className="text-4xs font-sans uppercase font-normal opacity-75">Sec</span>
            </div>
          </div>
        </div>
      )}

      {/* RENDER ACTIVE TAB PRODUCTS */}
      <div className="relative min-h-[350px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.25 }}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {activeConfig.data.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
