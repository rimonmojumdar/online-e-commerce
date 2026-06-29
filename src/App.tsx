import React, { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { SpecialSections } from './components/SpecialSections';
import { FiltersSidebar } from './components/FiltersSidebar';
import { ProductCard } from './components/ProductCard';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { WishlistDrawer } from './components/WishlistDrawer';
import { ComparePanel } from './components/ComparePanel';
import { RecentlyViewed } from './components/RecentlyViewed';
import { ToastContainer } from './components/ToastContainer';
import { AdminDashboard } from './components/AdminDashboard';
import { OrderTracker } from './components/OrderTracker';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { SliderBanner } from './components/SliderBanner';
import { AIAssistant } from './components/AIAssistant';
import { LuckyRewards } from './components/LuckyRewards';
import { 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  Sparkles, 
  RefreshCw, 
  HelpCircle, 
  X, 
  Trash2, 
  ShoppingBag,
  Clock,
  Heart,
  Gift
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AppStorefront: React.FC = () => {
  const {
    filteredProducts,
    currentPage,
    setCurrentPage,
    itemsPerPage,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    setSearchQuery,
    selectedBrand,
    setSelectedBrand,
    selectedRating,
    setSelectedRating,
    selectedAvailability,
    setSelectedAvailability,
    sortBy,
    setSortBy,
    resetFilters,
    compareList,
    setShowCompare,
    showAdmin,
    setShowAdmin,
  } = useApp();

  const [isLoading, setIsLoading] = useState(true);
  const [isLuckyOpen, setIsLuckyOpen] = useState(false);

  // Simulate premium initial loading skeleton screen for 800ms
  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 850);
    return () => clearTimeout(timer);
  }, [selectedCategory, searchQuery, selectedBrand, selectedRating, selectedAvailability, sortBy]);

  // Pagination bounds math
  const indexOfLastProduct = currentPage * itemsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - itemsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
    // Smooth scroll back to catalog grid
    const catalogElement = document.getElementById('catalog-anchor');
    if (catalogElement) {
      catalogElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Determine active filter badges count
  const hasActiveFilters = 
    selectedCategory !== 'All' || 
    searchQuery !== '' || 
    selectedBrand !== 'All' || 
    selectedRating > 0 || 
    selectedAvailability !== 'all';

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 font-sans transition-colors duration-300">
      {showAdmin && (
        <AdminDashboard onClose={() => setShowAdmin(false)} />
      )}
      <OrderSuccessModal />
      {/* Header Utilities */}
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* PREMIUM PROMOTION HERO BANNER */}
        <SliderBanner />

        {/* SPECIAL TABS SECTION: Featured, Trending, New, Flash Sale */}
        <SpecialSections />

        {/* CORE CATALOG CONTAINER */}
        <div className="pt-12" id="catalog-anchor">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* LEFT COLUMN: FILTERS PANEL (Desktop-view Sidebar) */}
            <FiltersSidebar />

            {/* RIGHT COLUMN: SEARCH DETAILS, SORT BAR, AND PRODUCT GRID */}
            <div className="flex-1 w-full space-y-6">
              
              {/* SORT BAR & ACTIVE TAGS TRAY */}
              <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-4 rounded-2xl shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                
                {/* Result indicators */}
                <div className="text-xs font-medium text-zinc-500">
                  Showing <span className="font-bold text-zinc-900 dark:text-white">{filteredProducts.length}</span> Premium Products
                  {selectedCategory !== 'All' && (
                    <span> in <span className="font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{selectedCategory}</span></span>
                  )}
                </div>

                {/* Sorting Select and Controllers */}
                <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
                  <div className="flex items-center gap-1.5 text-xs text-zinc-500 font-semibold uppercase tracking-wider shrink-0">
                    <ArrowUpDown className="w-3.5 h-3.5" />
                    <span>Sort By:</span>
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="bg-gray-50/50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-1.5 text-xs font-semibold text-zinc-800 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                  >
                    <option value="featured">Featured / সেরা পণ্য</option>
                    <option value="price-low">Price: Low to High / দাম কম থেকে বেশি</option>
                    <option value="price-high">Price: High to Low / দাম বেশি থেকে কম</option>
                    <option value="newest">Newest First / নতুন পণ্য</option>
                    <option value="best-selling">Best Selling / সর্বাধিক বিক্রীত</option>
                    <option value="top-rated">Top Rated / সর্বোচ্চ রেটিং</option>
                  </select>
                </div>
              </div>

              {/* DYNAMIC ACTIVE FILTER TAGS TRAY */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2 p-1">
                  <span className="text-4xs font-bold uppercase tracking-wider text-zinc-400">Active Filters:</span>
                  
                  {selectedCategory !== 'All' && (
                    <span className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900">
                      Category: {selectedCategory}
                      <button onClick={() => setSelectedCategory('All')}><X className="w-3 h-3 cursor-pointer" /></button>
                    </span>
                  )}

                  {searchQuery !== '' && (
                    <span className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900">
                      Query: "{searchQuery}"
                      <button onClick={() => setSearchQuery('')}><X className="w-3 h-3 cursor-pointer" /></button>
                    </span>
                  )}

                  {selectedBrand !== 'All' && (
                    <span className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900">
                      Brand: {selectedBrand}
                      <button onClick={() => setSelectedBrand('All')}><X className="w-3 h-3 cursor-pointer" /></button>
                    </span>
                  )}

                  {selectedRating > 0 && (
                    <span className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900">
                      Rating: {selectedRating}★ & Up
                      <button onClick={() => setSelectedRating(0)}><X className="w-3 h-3 cursor-pointer" /></button>
                    </span>
                  )}

                  {selectedAvailability !== 'all' && (
                    <span className="inline-flex items-center gap-1 text-2xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-900">
                      Availability: {selectedAvailability === 'inStock' ? 'In Stock' : 'Out of Stock'}
                      <button onClick={() => setSelectedAvailability('all')}><X className="w-3 h-3 cursor-pointer" /></button>
                    </span>
                  )}

                  <button
                    onClick={resetFilters}
                    className="text-4xs font-bold uppercase tracking-widest text-rose-500 hover:text-rose-600 py-1 px-2.5 border border-dashed border-rose-200 dark:border-rose-800 rounded-full hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}

              {/* PRODUCT DISPLAY GRID (WITH SKELETON LOADER) */}
              {isLoading ? (
                /* LOADING SKELETON CARDS */
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {Array.from({ length: itemsPerPage }).map((_, i) => (
                    <div
                      key={`skeleton-card-${i}`}
                      className="border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl overflow-hidden p-4 space-y-4"
                    >
                      <div className="aspect-square bg-gray-150 dark:bg-zinc-800 animate-pulse rounded-xl w-full" />
                      <div className="space-y-2">
                        <div className="h-3.5 bg-gray-150 dark:bg-zinc-800 animate-pulse rounded-md w-1/3" />
                        <div className="h-5 bg-gray-150 dark:bg-zinc-800 animate-pulse rounded-md w-5/6" />
                        <div className="h-4 bg-gray-150 dark:bg-zinc-800 animate-pulse rounded-md w-1/2" />
                      </div>
                      <div className="pt-2">
                        <div className="h-10 bg-gray-150 dark:bg-zinc-800 animate-pulse rounded-xl w-full" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : currentProducts.length === 0 ? (
                /* EMPTY SEARCH/FILTER RESULTS */
                <div className="py-20 flex flex-col items-center justify-center text-center bg-white dark:bg-zinc-900 rounded-2xl border border-gray-100 dark:border-zinc-800">
                  <div className="w-16 h-16 rounded-full bg-gray-50 dark:bg-zinc-950 flex items-center justify-center mb-4 text-zinc-400">
                    <HelpCircle className="w-8 h-8" />
                  </div>
                  <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">
                    No Matching Products Found
                  </h3>
                  <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-sm mb-6">
                    We couldn't find any products fitting your active filters. Try resetting search parameters.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider hover:bg-indigo-600 dark:hover:bg-indigo-600 dark:hover:text-white transition-colors"
                  >
                    Reset Filters / ফিল্টার পরিষ্কার করুন
                  </button>
                </div>
              ) : (
                /* RENDER ACTIVE CURRENT PAGE PRODUCTS */
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                  {currentProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {/* PAGINATION PANEL */}
              {totalPages > 1 && !isLoading && (
                <div className="flex items-center justify-between pt-6 border-t border-gray-100 dark:border-zinc-800">
                  {/* Previous page button */}
                  <button
                    onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider border border-gray-200 dark:border-zinc-800 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Prev
                  </button>

                  {/* Active Page Chips */}
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNum = index + 1;
                      const isCurrent = currentPage === pageNum;
                      return (
                        <button
                          key={`page-${pageNum}`}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-9 h-9 rounded-xl text-xs font-bold font-mono transition-colors ${
                            isCurrent
                              ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-md'
                              : 'text-zinc-500 hover:bg-gray-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  {/* Next page button */}
                  <button
                    onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold uppercase tracking-wider border border-gray-200 dark:border-zinc-800 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-900 text-zinc-700 dark:text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RECENTLY VIEWED SHELF PRODUCTS */}
        <RecentlyViewed />

        {/* ORDER TRACKING SYSTEM */}
        <div id="order-tracker-section">
          <OrderTracker />
        </div>
      </main>

      {/* FOOTER */}
      <footer className="bg-zinc-900 dark:bg-zinc-950 border-t border-zinc-850 py-12 text-zinc-400 text-xs transition-colors mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 font-black text-white text-lg tracking-tight">
              <div className="p-1.5 rounded-lg bg-indigo-600 text-white">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <span>TrendSphere</span>
            </div>
            <p className="text-zinc-400 leading-relaxed font-medium">
              আপনার বিশ্বস্ত এবং প্রিমিয়াম লাইফস্টাইল শপ। Electronics, Fashion, Home Decor, Beauty ও Sports পণ্যের বিশাল কালেকশন থেকে বেছে নিন আজই।
            </p>
          </div>

          {/* Customer Service Links */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-2xs uppercase tracking-widest text-indigo-400">Customer Support</h4>
            <ul className="space-y-2 font-medium">
              <li><a href="#" className="hover:text-white transition-colors">Help Center / সহায়তা কেন্দ্র</a></li>
              <li>
                <button 
                  onClick={() => document.getElementById('order-tracker-section')?.scrollIntoView({ behavior: 'smooth' })} 
                  className="hover:text-white transition-colors text-left"
                >
                  Track Orders / অর্ডার ট্র্যাকিং
                </button>
              </li>
              <li><a href="#" className="hover:text-white transition-colors">Returns & Refunds / রিটার্ন পলিসি</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Shipping Info / শিপিং পলিসি</a></li>
            </ul>
          </div>

          {/* Quick Collections */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-2xs uppercase tracking-widest text-indigo-400">Shop Categories</h4>
            <ul className="space-y-2 font-medium">
              <li><button onClick={() => setSelectedCategory('Electronics')} className="hover:text-white transition-colors text-left">Electronics / ইলেকট্রনিক্স</button></li>
              <li><button onClick={() => setSelectedCategory('Fashion')} className="hover:text-white transition-colors text-left">Fashion / ফ্যাশন ও পোশাক</button></li>
              <li><button onClick={() => setSelectedCategory('Home & Living')} className="hover:text-white transition-colors text-left">Home & Living / গৃহস্থালি ও লিভিং</button></li>
              <li><button onClick={() => setSelectedCategory('Beauty')} className="hover:text-white transition-colors text-left">Beauty & Fragrance / রূপচর্চা ও সুগন্ধি</button></li>
            </ul>
          </div>

          {/* Secure details */}
          <div className="space-y-3">
            <h4 className="text-white font-extrabold text-2xs uppercase tracking-widest text-indigo-400">100% Secure Shopping</h4>
            <p className="text-zinc-500 leading-relaxed">
              We encrypt transactions completely using premium security protocols. Support available 24/7.
            </p>
            <p className="text-zinc-500 text-3xs font-mono">
              Designed & Built dynamically for Rimond Majumder.
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 mt-8 border-t border-zinc-800/60 text-center text-zinc-500 text-3xs tracking-widest font-bold uppercase">
          © {new Date().getFullYear()} TrendSphere Product Hub. All rights reserved.
        </div>
      </footer>

      {/* FLOAT ACTION FLOATING TOGGLE FOR ACTIVE COMPARE LISTS */}
      {compareList.length > 0 && (
        <button
          onClick={() => setShowCompare(true)}
          className="fixed bottom-6 left-6 z-30 inline-flex items-center gap-2 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-5 text-xs shadow-xl tracking-wider uppercase animate-bounce"
        >
          <RefreshCw className="w-4 h-4 animate-spin" />
          Compare ({compareList.length}/3)
        </button>
      )}

      {/* FLOAT ACTION FLOATING TRIGGER FOR LUCKY SPIN/SCRATCH GAME */}
      <div className="fixed bottom-6 right-24 z-40">
        <motion.button
          onClick={() => setIsLuckyOpen(true)}
          className="relative group p-4 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 text-white shadow-2xl hover:scale-105 active:scale-95 transition-all border border-amber-400/30 flex items-center justify-center cursor-pointer"
          animate={{
            y: [0, -4, 0],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: 1.5
          }}
          title="Lucky Rewards / পুরস্কার মেলা"
        >
          {/* Pulsing ring around the reward wheel trigger */}
          <span className="absolute -inset-1 rounded-full border border-amber-400/50 animate-ping opacity-30 pointer-events-none" />
          
          <Gift className="w-6 h-6 group-hover:animate-bounce" />
        </motion.button>
      </div>

      {/* AI SMART SHOPPING ASSISTANT PANEL */}
      <AIAssistant />

      {/* STATIC/SLIDING MODALS & DRAWER PORTALS */}
      <QuickViewModal />
      <LuckyRewards isOpen={isLuckyOpen} onClose={() => setIsLuckyOpen(false)} />
      <CartDrawer />
      <WishlistDrawer />
      <ComparePanel />

      {/* ANIMATED NOTIFICATIONS OVERLAY */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <AppStorefront />
    </AppProvider>
  );
}
