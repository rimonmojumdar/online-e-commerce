import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { VoiceSearch } from './VoiceSearch';
import { 
  ShoppingBag, 
  Heart, 
  RefreshCw, 
  Sun, 
  Moon, 
  Search, 
  ShoppingBag as LogoIcon,
  Menu,
  X,
  Lock
} from 'lucide-react';

export const Header: React.FC = () => {
  const {
    language,
    setLanguage,
    t,
    cart,
    wishlist,
    compareList,
    darkMode,
    setDarkMode,
    currency,
    setCurrency,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    setShowCart,
    setShowWishlist,
    setShowCompare,
    setShowAdmin,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;
  const compareCount = compareList.length;

  const categories = ['All', 'Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports'];

  const handleCategoryClick = (category: string) => {
    setSelectedCategory(category);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md border-gray-200 dark:border-zinc-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* LOGO */}
          <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-zinc-900 dark:text-white shrink-0 cursor-pointer" onClick={() => setSelectedCategory('All')}>
            <div className="p-2 rounded-xl bg-indigo-600 text-white shadow-indigo-100 dark:shadow-none shadow-md">
              <LogoIcon className="w-5 h-5" />
            </div>
            <span className="hidden sm:inline bg-gradient-to-r from-zinc-900 to-zinc-600 dark:from-white dark:to-zinc-400 bg-clip-text text-transparent">
              TrendSphere
            </span>
          </div>

          {/* SEARCH BAR */}
          <div className="flex-1 max-w-md relative hidden md:block">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
              <Search className="h-4 w-4 text-gray-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search premium products or brands...')}
              className="w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 py-2 pl-9 pr-20 text-sm text-zinc-900 dark:text-white placeholder-gray-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
            <div className="absolute inset-y-0 right-0 flex items-center pr-2 gap-1.5">
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="text-gray-400 hover:text-gray-600 p-1"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <VoiceSearch />
            </div>
          </div>

          {/* QUICK CONTROLS & UTILITIES */}
          <div className="flex items-center gap-2">
            {/* Theme Toggle */}
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-lg text-zinc-500 hover:text-indigo-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-indigo-400 dark:hover:bg-zinc-900 transition-all"
              aria-label="Toggle theme"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Language Switcher */}
            <button
              onClick={() => {
                const nextLang = language === 'EN' ? 'BN' : 'EN';
                setLanguage(nextLang);
                document.documentElement.lang = nextLang.toLowerCase();
              }}
              className="px-2 py-1 h-8 rounded-lg border border-gray-250 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-950/60 hover:bg-gray-100/80 dark:hover:bg-zinc-900 transition-all font-sans text-3xs font-extrabold text-zinc-650 dark:text-zinc-300 flex items-center gap-1 shadow-sm shrink-0"
              title="Change Language / ভাষা পরিবর্তন করুন"
              id="lang-toggle-btn"
            >
              <span className={language === 'BN' ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'opacity-60'}>বাং</span>
              <span className="text-zinc-350 dark:text-zinc-700">|</span>
              <span className={language === 'EN' ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'opacity-60'}>EN</span>
            </button>

            {/* Currency Switcher */}
            <button
              onClick={() => setCurrency(currency === 'USD' ? 'BDT' : 'USD')}
              className="px-2 py-1 h-8 rounded-lg border border-gray-250 dark:border-zinc-800 bg-gray-50/70 dark:bg-zinc-950/60 hover:bg-gray-100/80 dark:hover:bg-zinc-900 transition-all font-mono text-3xs font-extrabold text-zinc-650 dark:text-zinc-300 flex items-center gap-1"
              title="Change Display Currency / মুদ্রা পরিবর্তন করুন"
            >
              <span className={currency === 'BDT' ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'opacity-60'}>৳ BDT</span>
              <span className="text-zinc-350 dark:text-zinc-700">|</span>
              <span className={currency === 'USD' ? 'text-indigo-600 dark:text-indigo-400 font-black' : 'opacity-60'}>$ USD</span>
            </button>

            {/* Admin Dashboard Control */}
            <button
              onClick={() => setShowAdmin(true)}
              className="p-2 rounded-lg text-amber-600 hover:text-amber-700 hover:bg-amber-50/50 dark:text-amber-400 dark:hover:text-amber-300 dark:hover:bg-amber-950/20 transition-all flex items-center gap-1.5"
              aria-label="Admin control hub"
              title={t('Admin Control Hub')}
            >
              <Lock className="w-4 h-4 text-amber-500" />
              <span className="hidden lg:inline text-2xs font-extrabold uppercase tracking-wider">{t('Admin')}</span>
            </button>

            {/* Compare Button */}
            <button
              onClick={() => setShowCompare(true)}
              className="relative p-2 rounded-lg text-zinc-500 hover:text-indigo-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-indigo-400 dark:hover:bg-zinc-900 transition-all"
              aria-label="Product comparison"
            >
              <RefreshCw className="w-5 h-5" />
              {compareCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-2xs font-bold leading-none text-white bg-indigo-500 rounded-full">
                  {compareCount}
                </span>
              )}
            </button>

            {/* Wishlist Button */}
            <button
              onClick={() => setShowWishlist(true)}
              className="relative p-2 rounded-lg text-zinc-500 hover:text-indigo-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-indigo-400 dark:hover:bg-zinc-900 transition-all"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-2xs font-bold leading-none text-white bg-rose-500 rounded-full">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={() => setShowCart(true)}
              className="relative p-2 rounded-lg text-zinc-500 hover:text-indigo-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-indigo-400 dark:hover:bg-zinc-900 transition-all flex items-center gap-1.5"
              aria-label="Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 sm:static inline-flex items-center justify-center px-1.5 py-0.5 text-2xs font-bold leading-none text-white bg-indigo-600 sm:rounded-md rounded-full sm:px-2 sm:py-1">
                  {cartCount}
                </span>
              )}
              <span className="hidden lg:inline text-sm font-medium">{t('Cart')}</span>
            </button>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-zinc-500 hover:text-indigo-600 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-indigo-400 dark:hover:bg-zinc-900 md:hidden transition-all"
              aria-label="Open categories menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* SEARCH BAR (MOBILE) */}
        <div className="py-2.5 md:hidden relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="h-4 w-4 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t('Search premium products or brands...')}
            className="w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50 py-2 pl-9 pr-20 text-sm text-zinc-900 dark:text-white placeholder-gray-400 focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-950 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
          />
          <div className="absolute inset-y-0 right-0 flex items-center pr-2 gap-1.5">
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="text-gray-400 hover:text-gray-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            )}
            <VoiceSearch />
          </div>
        </div>

        {/* DESKTOP CATEGORY TAB MENU */}
        <nav className="hidden md:flex space-x-1 py-3" aria-label="Global Category Filter">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                onClick={() => handleCategoryClick(category)}
                className={`px-4 py-1.5 rounded-xl text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-sm'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white'
                }`}
              >
                {t(category)}
              </button>
            );
          })}
        </nav>

        {/* MOBILE MENU (CATEGORIES OVERLAY) */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 dark:border-zinc-800 animate-fadeIn">
            <p className="px-2 text-2xs font-bold text-zinc-400 uppercase tracking-wider mb-2">{t('Browse Categories')}</p>
            <div className="grid grid-cols-2 gap-2">
              {categories.map((category) => {
                const isActive = selectedCategory === category;
                return (
                  <button
                    key={category}
                    onClick={() => handleCategoryClick(category)}
                    className={`px-3 py-2.5 rounded-xl text-xs font-medium text-left transition-all ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-md'
                        : 'bg-zinc-50 dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                    }`}
                  >
                    {t(category)}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-zinc-800">
              <button
                onClick={() => {
                  setShowAdmin(true);
                  setMobileMenuOpen(false);
                }}
                className="w-full py-3 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
              >
                <Lock className="w-4 h-4 text-amber-500" />
                {t('Admin Control Hub')}
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
