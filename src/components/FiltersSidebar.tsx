import React from 'react';
import { useApp } from '../context/AppContext';
import { BRANDS } from '../data';
import { Star, RefreshCw, Filter, CheckCircle, HelpCircle } from 'lucide-react';

export const FiltersSidebar: React.FC = () => {
  const {
    priceRange,
    setPriceRange,
    selectedBrand,
    setSelectedBrand,
    selectedRating,
    setSelectedRating,
    selectedAvailability,
    setSelectedAvailability,
    resetFilters,
  } = useApp();

  const ratings = [5, 4, 3, 2, 1];

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const maxVal = parseFloat(e.target.value);
    setPriceRange([priceRange[0], maxVal]);
  };

  return (
    <aside className="w-full lg:w-64 flex flex-col gap-6 shrink-0 bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-6 rounded-2xl shadow-xs sticky top-24 self-start">
      {/* HEADER SECTION */}
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-zinc-850">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
            Filter Products
          </h3>
        </div>
        <button
          onClick={resetFilters}
          className="text-3xs font-bold text-rose-500 hover:text-rose-600 uppercase tracking-widest transition-colors flex items-center gap-1"
        >
          <RefreshCw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* PRICE RANGE FILTER */}
      <div>
        <div className="flex items-center justify-between text-xs font-bold uppercase text-zinc-400 tracking-wider mb-3">
          <span>Max Price / মূল্য সীমা</span>
          <span className="font-mono text-zinc-800 dark:text-zinc-200 font-extrabold text-sm">
            ${priceRange[1].toFixed(0)}
          </span>
        </div>
        <input
          type="range"
          min="0"
          max="500"
          step="10"
          value={priceRange[1]}
          onChange={handlePriceChange}
          className="w-full h-1.5 bg-gray-100 dark:bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-indigo-600 focus:outline-none"
        />
        <div className="flex justify-between text-3xs font-bold text-gray-400 mt-1.5 font-mono">
          <span>$0</span>
          <span>$250</span>
          <span>$500</span>
        </div>
      </div>

      {/* BRAND FILTER */}
      <div>
        <label className="block text-xs font-bold uppercase text-zinc-400 tracking-wider mb-3">
          Brand / ব্র্যান্ড
        </label>
        <select
          value={selectedBrand}
          onChange={(e) => setSelectedBrand(e.target.value)}
          className="w-full bg-gray-50/50 dark:bg-zinc-950 border border-gray-200 dark:border-zinc-800 rounded-xl px-3 py-2.5 text-xs text-zinc-800 dark:text-zinc-200 font-medium focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500"
        >
          <option value="All">All Brands (সমস্ত ব্র্যান্ড)</option>
          {BRANDS.map((brand) => (
            <option key={brand} value={brand}>
              {brand}
            </option>
          ))}
        </select>
      </div>

      {/* RATING FILTER */}
      <div>
        <span className="block text-xs font-bold uppercase text-zinc-400 tracking-wider mb-3">
          Minimum Rating / রেটিং
        </span>
        <div className="flex flex-col gap-1.5">
          {/* Option All */}
          <button
            onClick={() => setSelectedRating(0)}
            className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedRating === 0
                ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                : 'text-zinc-600 hover:bg-gray-50 dark:text-zinc-400 dark:hover:bg-zinc-950'
            }`}
          >
            <span>Any Rating</span>
          </button>

          {ratings.map((stars) => {
            const isActive = selectedRating === stars;
            return (
              <button
                key={stars}
                onClick={() => setSelectedRating(stars)}
                className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                    : 'text-zinc-600 hover:bg-gray-50 dark:text-zinc-400 dark:hover:bg-zinc-950'
                }`}
              >
                <div className="flex items-center gap-1 text-amber-400">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < stars ? 'fill-current' : 'opacity-20'
                      }`}
                    />
                  ))}
                  <span className="ml-1 text-zinc-600 dark:text-zinc-400">& Up</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* AVAILABILITY (IN STOCK / OUT OF STOCK) */}
      <div>
        <span className="block text-xs font-bold uppercase text-zinc-400 tracking-wider mb-3">
          Availability / প্রোডাক্ট স্টক
        </span>
        <div className="grid grid-cols-1 gap-2">
          {/* Options chips */}
          {[
            { id: 'all', label: 'Show All (সব দেখাও)' },
            { id: 'inStock', label: 'In Stock Only (স্টকে আছে)' },
            { id: 'outOfStock', label: 'Sold Out (স্টক আউট)' },
          ].map((option) => {
            const isActive = selectedAvailability === option.id;
            return (
              <button
                key={option.id}
                onClick={() => setSelectedAvailability(option.id as any)}
                className={`text-left px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 shadow-xs'
                    : 'bg-zinc-50 dark:bg-zinc-950 text-zinc-600 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
};
