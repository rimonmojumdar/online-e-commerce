import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, ToastNotification, Order, PaymentDetails } from '../types';
import { INITIAL_PRODUCTS } from '../data';
import { safeStorage } from '../utils/safeStorage';
import { translateText } from '../utils/translate';

interface AppContextType {
  // Language & Translation
  language: 'EN' | 'BN';
  setLanguage: (lang: 'EN' | 'BN') => void;
  t: (text: string) => string;

  // Products & Active List
  products: Product[];
  filteredProducts: Product[];
  
  // LocalStorage Persisted States
  cart: CartItem[];
  wishlist: Product[];
  compareList: Product[];
  recentlyViewed: Product[];
  darkMode: boolean;
  orders: Order[];
  currency: 'USD' | 'BDT';
  setCurrency: (value: 'USD' | 'BDT') => void;
  
  // UI Triggers
  activeQuickView: Product | null;
  showCart: boolean;
  showWishlist: boolean;
  showCompare: boolean;
  showAdmin: boolean;
  setShowAdmin: (value: boolean) => void;
  checkoutStep: 'cart' | 'payment';
  setCheckoutStep: (step: 'cart' | 'payment') => void;
  lastPlacedOrder: Order | null;
  setLastPlacedOrder: (order: Order | null) => void;
  
  // Filter States
  searchQuery: string;
  selectedCategory: string;
  priceRange: [number, number];
  selectedBrand: string;
  selectedRating: number;
  selectedAvailability: 'all' | 'inStock' | 'outOfStock';
  sortBy: string;
  currentPage: number;
  itemsPerPage: number;

  // Actions
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  
  toggleWishlist: (product: Product) => void;
  isInWishlist: (productId: string) => boolean;
  
  addToCompare: (product: Product) => void;
  removeFromCompare: (productId: string) => void;
  isInCompare: (productId: string) => boolean;
  clearCompare: () => void;
  
  addToRecentlyViewed: (product: Product) => void;
  formatPrice: (usdAmount: number) => string;
  setDarkMode: (value: boolean) => void;
  addToast: (message: string, type?: ToastNotification['type']) => void;
  removeToast: (id: string) => void;
  
  // Orders Actions
  placeOrder: (paymentMethod: Order['paymentMethod'], paymentDetails: Order['paymentDetails'], totalAmount: number) => void;
  updateOrderStatus: (orderId: string, status: Order['status']) => void;
  deleteOrder: (orderId: string) => void;
  
  // Setters for UI & Filters
  setActiveQuickView: (product: Product | null) => void;
  setShowCart: (value: boolean) => void;
  setShowWishlist: (value: boolean) => void;
  setShowCompare: (value: boolean) => void;
  setSearchQuery: (value: string) => void;
  setSelectedCategory: (value: string) => void;
  setPriceRange: (range: [number, number]) => void;
  setSelectedBrand: (value: string) => void;
  setSelectedRating: (value: number) => void;
  setSelectedAvailability: (value: 'all' | 'inStock' | 'outOfStock') => void;
  setSortBy: (value: string) => void;
  setCurrentPage: (page: number) => void;
  resetFilters: () => void;
  
  // Active toast list
  toasts: ToastNotification[];
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial lists
  const [products] = useState<Product[]>(INITIAL_PRODUCTS);

  // Load from local storage
  const [cart, setCart] = useState<CartItem[]>(() => {
    const saved = safeStorage.getItem('hub_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [wishlist, setWishlist] = useState<Product[]>(() => {
    const saved = safeStorage.getItem('hub_wishlist');
    return saved ? JSON.parse(saved) : [];
  });

  const [compareList, setCompareList] = useState<Product[]>(() => {
    const saved = safeStorage.getItem('hub_compare');
    return saved ? JSON.parse(saved) : [];
  });

  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    const saved = safeStorage.getItem('hub_recent');
    return saved ? JSON.parse(saved) : [];
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = safeStorage.getItem('hub_orders');
    if (saved) return JSON.parse(saved);
    const defaultOrders: Order[] = [
      {
        id: "ORD-9842",
        items: [
          {
            product: INITIAL_PRODUCTS[0],
            quantity: 1
          }
        ],
        paymentMethod: 'bkash',
        paymentDetails: {
          senderNumber: '01712345678',
          trxId: 'BKX9034LMA'
        },
        totalAmount: INITIAL_PRODUCTS[0] ? INITIAL_PRODUCTS[0].price * (1 - INITIAL_PRODUCTS[0].discountPercentage / 100) + 15 : 120,
        status: 'pending',
        date: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: "ORD-9751",
        items: [
          {
            product: INITIAL_PRODUCTS[1] || INITIAL_PRODUCTS[0],
            quantity: 1
          }
        ],
        paymentMethod: 'nagad',
        paymentDetails: {
          senderNumber: '01987654321',
          trxId: 'NGD7829XQW'
        },
        totalAmount: INITIAL_PRODUCTS[1] ? INITIAL_PRODUCTS[1].price * (1 - INITIAL_PRODUCTS[1].discountPercentage / 100) : 103.99,
        status: 'accepted',
        date: new Date(Date.now() - 3600000 * 24).toISOString()
      }
    ];
    return defaultOrders;
  });

  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    const saved = safeStorage.getItem('hub_darkmode');
    return saved ? JSON.parse(saved) === true : false;
  });

  const [currency, setCurrencyState] = useState<'USD' | 'BDT'>(() => {
    const saved = safeStorage.getItem('hub_currency');
    return (saved === 'BDT' || saved === 'USD') ? saved : 'BDT';
  });

  const setCurrency = (val: 'USD' | 'BDT') => {
    setCurrencyState(val);
    safeStorage.setItem('hub_currency', val);
    addToast(`Currency switched to ${val === 'BDT' ? '৳ BDT (টাকা)' : '$ USD (Dollar)'}`, 'success');
  };

  const [language, setLanguageState] = useState<'EN' | 'BN'>(() => {
    const saved = safeStorage.getItem('hub_language');
    return (saved === 'BN' || saved === 'EN') ? saved : 'EN';
  });

  const setLanguage = (val: 'EN' | 'BN') => {
    setLanguageState(val);
    safeStorage.setItem('hub_language', val);
    addToast(val === 'BN' ? 'ভাষা বাংলায় পরিবর্তন করা হয়েছে!' : 'Language switched to English!', 'success');
  };

  const t = (text: string): string => {
    return translateText(text, language);
  };

  // UI state
  const [activeQuickView, setActiveQuickView] = useState<Product | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [showWishlist, setShowWishlist] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'payment'>('cart');
  const [lastPlacedOrder, setLastPlacedOrder] = useState<Order | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [priceRange, setPriceRange] = useState<[number, number]>([0, 500]);
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedRating, setSelectedRating] = useState(0);
  const [selectedAvailability, setSelectedAvailability] = useState<'all' | 'inStock' | 'outOfStock'>('all');
  const [sortBy, setSortBy] = useState('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Sync state to LocalStorage
  useEffect(() => {
    safeStorage.setItem('hub_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    safeStorage.setItem('hub_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    safeStorage.setItem('hub_compare', JSON.stringify(compareList));
  }, [compareList]);

  useEffect(() => {
    safeStorage.setItem('hub_recent', JSON.stringify(recentlyViewed));
  }, [recentlyViewed]);

  useEffect(() => {
    safeStorage.setItem('hub_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    safeStorage.setItem('hub_darkmode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Toast System
  const addToast = (message: string, type: ToastNotification['type'] = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const setDarkMode = (val: boolean) => {
    setDarkModeState(val);
    addToast(val ? 'Dark mode enabled' : 'Light mode enabled', 'info');
  };

  // Cart operations
  const addToCart = (product: Product, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        addToast(`Updated quantity of ${product.name} in cart!`, 'success');
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      addToast(`${product.name} added to cart!`, 'success');
      return [...prev, { product, quantity }];
    });
    setCheckoutStep('payment');
    setShowCart(true);
  };

  const removeFromCart = (productId: string) => {
    const item = cart.find((i) => i.product.id === productId);
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
    if (item) {
      addToast(`${item.product.name} removed from cart.`, 'info');
    }
  };

  const updateCartQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    addToast('Cart cleared.', 'info');
  };

  const placeOrder = (paymentMethod: Order['paymentMethod'], paymentDetails: Order['paymentDetails'], totalAmount: number) => {
    const newOrder: Order = {
      id: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      items: [...cart],
      paymentMethod,
      paymentDetails,
      totalAmount,
      status: 'pending',
      date: new Date().toISOString()
    };
    setOrders((prev) => [newOrder, ...prev]);
    setLastPlacedOrder(newOrder);
  };

  const updateOrderStatus = (orderId: string, status: Order['status']) => {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === orderId ? { ...order, status } : order
      )
    );
    addToast(`Order ${orderId} has been ${status}!`, status === 'accepted' ? 'success' : 'warning');
  };

  const deleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((order) => order.id !== orderId));
    addToast(`Order ${orderId} has been deleted.`, 'info');
  };

  // Wishlist operations
  const toggleWishlist = (product: Product) => {
    const isExist = wishlist.some((item) => item.id === product.id);
    if (isExist) {
      setWishlist((prev) => prev.filter((item) => item.id !== product.id));
      addToast(`Removed ${product.name} from wishlist.`, 'info');
    } else {
      setWishlist((prev) => [...prev, product]);
      addToast(`Added ${product.name} to wishlist!`, 'success');
    }
  };

  const isInWishlist = (productId: string) => {
    return wishlist.some((item) => item.id === productId);
  };

  // Compare operations
  const addToCompare = (product: Product) => {
    if (compareList.some((item) => item.id === product.id)) {
      addToast('Product is already in the comparison list.', 'warning');
      return;
    }
    if (compareList.length >= 3) {
      addToast('You can compare a maximum of 3 products at a time.', 'warning');
      return;
    }
    setCompareList((prev) => [...prev, product]);
    setShowCompare(true);
    addToast(`Added ${product.name} to compare list.`, 'success');
  };

  const removeFromCompare = (productId: string) => {
    setCompareList((prev) => prev.filter((item) => item.id !== productId));
    addToast('Product removed from comparison list.', 'info');
  };

  const isInCompare = (productId: string) => {
    return compareList.some((item) => item.id === productId);
  };

  const clearCompare = () => {
    setCompareList([]);
    setShowCompare(false);
    addToast('Comparison list cleared.', 'info');
  };

  // Recently viewed
  const addToRecentlyViewed = (product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((item) => item.id !== product.id);
      return [product, ...filtered].slice(0, 6); // Max 6 items
    });
  };

  // Filter Reset
  const resetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setPriceRange([0, 500]);
    setSelectedBrand('All');
    setSelectedRating(0);
    setSelectedAvailability('all');
    setSortBy('featured');
    setCurrentPage(1);
    addToast('Filters reset successfully.', 'info');
  };

  // Compute filtered & sorted products
  const getFilteredProducts = (): Product[] => {
    let result = [...products];

    // Search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.brand.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query)
      );
    }

    // Category
    if (selectedCategory !== 'All') {
      result = result.filter((p) => p.category === selectedCategory);
    }

    // Price range (compare discounted price if desired, but standard is fine. Let's compare regular price or actual price)
    result = result.filter((p) => {
      const actualPrice = p.price * (1 - p.discountPercentage / 100);
      return actualPrice >= priceRange[0] && actualPrice <= priceRange[1];
    });

    // Brand
    if (selectedBrand !== 'All') {
      result = result.filter((p) => p.brand === selectedBrand);
    }

    // Rating
    if (selectedRating > 0) {
      result = result.filter((p) => p.rating >= selectedRating);
    }

    // Availability
    if (selectedAvailability === 'inStock') {
      result = result.filter((p) => p.inStock);
    } else if (selectedAvailability === 'outOfStock') {
      result = result.filter((p) => !p.inStock);
    }

    // Sorting
    result.sort((a, b) => {
      const aPrice = a.price * (1 - a.discountPercentage / 100);
      const bPrice = b.price * (1 - b.discountPercentage / 100);

      switch (sortBy) {
        case 'price-low':
          return aPrice - bPrice;
        case 'price-high':
          return bPrice - aPrice;
        case 'newest':
          return new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime();
        case 'best-selling':
          return b.salesCount - a.salesCount;
        case 'top-rated':
          return b.rating - a.rating;
        default: // 'featured' or default
          // Featured puts isFeatured items first
          if (a.isFeatured && !b.isFeatured) return -1;
          if (!a.isFeatured && b.isFeatured) return 1;
          return b.rating - a.rating; // tie-breaker
      }
    });

    return result;
  };

  const formatPrice = (usdAmount: number): string => {
    if (currency === 'BDT') {
      const bdtAmount = Math.round(usdAmount * 120);
      return `৳${bdtAmount.toLocaleString()}`;
    }
    return `$${usdAmount.toFixed(2)}`;
  };

  const filteredProducts = getFilteredProducts();

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        t,
        products,
        filteredProducts,
        cart,
        wishlist,
        compareList,
        recentlyViewed,
        darkMode,
        orders,
        currency,
        setCurrency,
        placeOrder,
        updateOrderStatus,
        deleteOrder,
        activeQuickView,
        showCart,
        showWishlist,
        showCompare,
        showAdmin,
        setShowAdmin,
        checkoutStep,
        setCheckoutStep,
        lastPlacedOrder,
        setLastPlacedOrder,
        searchQuery,
        selectedCategory,
        priceRange,
        selectedBrand,
        selectedRating,
        selectedAvailability,
        sortBy,
        currentPage,
        itemsPerPage,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        addToCompare,
        removeFromCompare,
        isInCompare,
        clearCompare,
        addToRecentlyViewed,
        formatPrice,
        setDarkMode,
        addToast,
        removeToast,
        setActiveQuickView,
        setShowCart,
        setShowWishlist,
        setShowCompare,
        setSearchQuery,
        setSelectedCategory,
        setPriceRange,
        setSelectedBrand,
        setSelectedRating,
        setSelectedAvailability,
        setSortBy,
        setCurrentPage,
        resetFilters,
        toasts,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
