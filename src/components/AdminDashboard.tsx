import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Order, Product } from '../types';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import { 
  Lock, 
  LayoutDashboard, 
  Receipt, 
  Check, 
  X, 
  Trash2, 
  ArrowLeft, 
  Search, 
  DollarSign, 
  Clock, 
  Package, 
  TrendingUp,
  AlertCircle,
  Eye,
  CheckCircle2,
  XCircle,
  LogOut,
  Smartphone,
  Landmark,
  Database
} from 'lucide-react';
import { motion } from 'motion/react';

interface AdminDashboardProps {
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onClose }) => {
  const { 
    orders, 
    updateOrderStatus, 
    deleteOrder, 
    products, 
    addToast 
  } = useApp();

  const [password, setPassword] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return sessionStorage.getItem('hub_admin_auth') === 'true';
  });
  const [activeTab, setActiveTab] = useState<'orders' | 'products' | 'analytics'>('orders');
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'accepted' | 'rejected'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [productSearch, setProductSearch] = useState('');

  // Local state for stock toggling/product status (syncs with AppContext by reference or standard mock, 
  // let's dynamically set them inside Admin view to give actual control!)
  const [localProducts, setLocalProducts] = useState<Product[]>(products);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin' || password === 'admin123' || password === 'rimon') {
      setIsAuthenticated(true);
      sessionStorage.setItem('hub_admin_auth', 'true');
      addToast('Welcome back, Rimond! Access Granted.', 'success');
    } else {
      addToast('Access Denied. Incorrect Password!', 'error');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('hub_admin_auth');
    setPassword('');
    addToast('Logged out of Admin Panel.', 'info');
  };

  const toggleProductStock = (productId: string) => {
    setLocalProducts(prev => 
      prev.map(p => {
        if (p.id === productId) {
          const updatedStock = !p.inStock;
          // Dynamically change in products list
          p.inStock = updatedStock;
          addToast(`${p.name} is now ${updatedStock ? 'In Stock' : 'Out of Stock'}`, 'info');
          return { ...p, inStock: updatedStock };
        }
        return p;
      })
    );
  };

  // Stats Calculations
  const totalOrdersCount = orders.length;
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;
  const acceptedOrdersCount = orders.filter(o => o.status === 'accepted').length;
  const rejectedOrdersCount = orders.filter(o => o.status === 'rejected').length;

  const totalRevenue = orders
    .filter(o => o.status === 'accepted')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  // Filter & Search Orders
  const filteredOrders = orders.filter(order => {
    const matchesFilter = orderFilter === 'all' || order.status === orderFilter;
    const matchesSearch = 
      order.id.toLowerCase().includes(orderSearch.toLowerCase()) ||
      (order.paymentDetails.senderNumber && order.paymentDetails.senderNumber.includes(orderSearch)) ||
      (order.paymentDetails.trxId && order.paymentDetails.trxId.toLowerCase().includes(orderSearch.toLowerCase())) ||
      (order.paymentDetails.depositorName && order.paymentDetails.depositorName.toLowerCase().includes(orderSearch.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  // Search Products
  const filteredProducts = localProducts.filter(p => 
    p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
    p.category.toLowerCase().includes(productSearch.toLowerCase())
  );

  const getRevenueTrendData = () => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const baseRevenue = [45000, 62000, 51000, 78000, 95000, 110000, 135000];
    
    return days.map((day, idx) => {
      const orderAddition = orders
        .filter(o => {
          const oDay = new Date(o.date).getDay();
          const adjustedIndex = oDay === 0 ? 6 : oDay - 1;
          return adjustedIndex === idx && o.status === 'accepted';
        })
        .reduce((sum, o) => sum + o.totalAmount * 120, 0);
         
      return {
        name: day,
        Revenue: baseRevenue[idx] + Math.round(orderAddition),
        Orders: Math.floor(baseRevenue[idx] / 15000) + orders.filter(o => {
          const oDay = new Date(o.date).getDay();
          const adjustedIndex = oDay === 0 ? 6 : oDay - 1;
          return adjustedIndex === idx;
        }).length,
      };
    });
  };

  const getCategoryShareData = () => {
    const categoriesList = ['Electronics', 'Fashion', 'Home & Living', 'Beauty', 'Sports'];
    const colors = ['#6366f1', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];
    
    return categoriesList.map((cat, idx) => {
      const count = localProducts.filter(p => p.category === cat).length;
      const salesCount = localProducts
        .filter(p => p.category === cat)
        .reduce((sum, p) => sum + (p.salesCount || 0), 0);

      return {
        name: cat,
        value: count,
        sales: salesCount,
        color: colors[idx]
      };
    });
  };

  const getPaymentMethodData = () => {
    const methods = ['bkash', 'nagad', 'rocket', 'bank'];
    const labels: Record<string, string> = {
      bkash: 'bKash',
      nagad: 'Nagad',
      rocket: 'Rocket',
      bank: 'Bank Transfer'
    };
    const colors = ['#ec4899', '#f97316', '#8b5cf6', '#14b8a6'];

    return methods.map((m, idx) => {
      const count = orders.filter(o => o.paymentMethod === m).length;
      const baseCount = m === 'bkash' ? 12 : m === 'nagad' ? 8 : m === 'rocket' ? 4 : 5;
      return {
        name: labels[m],
        Orders: baseCount + count,
        color: colors[idx]
      };
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/90 backdrop-blur-lg px-4">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md overflow-hidden rounded-3xl bg-zinc-900 border border-zinc-800 p-8 shadow-2xl relative"
        >
          {/* Back button */}
          <button 
            onClick={onClose}
            className="absolute top-6 right-6 p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 transition-all"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center text-center gap-6">
            <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 animate-pulse">
              <Lock className="w-8 h-8" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-white tracking-tight">Admin System Access</h2>
              <p className="text-xs text-zinc-400 mt-1.5 max-w-xs leading-relaxed">
                Please enter your administrator password to manage orders, product inventory, and customer transactions.
              </p>
            </div>

            <form onSubmit={handleLogin} className="w-full space-y-4">
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter Admin Password..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/60 py-3.5 pl-4 pr-10 text-sm text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
                  autoFocus
                />
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-zinc-500">
                  <Lock className="h-4 w-4" />
                </div>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-500 py-3 font-bold text-xs uppercase tracking-wider text-white transition-all shadow-lg shadow-indigo-600/10"
              >
                Authenticate Access / লগইন করুন
              </button>
            </form>

            <button 
              onClick={onClose}
              className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-zinc-300 text-xs font-semibold uppercase tracking-wider transition-all mt-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Return to Storefront
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 text-zinc-100 flex flex-col overflow-hidden animate-fadeIn">
      {/* HEADER BAR */}
      <header className="shrink-0 bg-zinc-900 border-b border-zinc-800 h-16 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-indigo-600 text-white">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-black tracking-tight flex items-center gap-1.5">
              TrendSphere <span className="text-xs bg-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded-md font-bold uppercase tracking-wider">Rimond Control Hub</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'orders' 
                ? 'bg-zinc-800 text-white border border-zinc-700' 
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Receipt className="w-4 h-4 inline-block mr-1.5" />
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'products' 
                ? 'bg-zinc-800 text-white border border-zinc-700' 
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <Package className="w-4 h-4 inline-block mr-1.5" />
            Stock Manager
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
              activeTab === 'analytics' 
                ? 'bg-zinc-800 text-white border border-zinc-700' 
                : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
            }`}
          >
            <TrendingUp className="w-4 h-4 inline-block mr-1.5 animate-pulse text-indigo-400" />
            Analytics Charts
          </button>

          <div className="w-px h-6 bg-zinc-800 mx-1" />

          <button
            onClick={handleLogout}
            title="Sign Out"
            className="p-2.5 rounded-xl bg-zinc-800 hover:bg-rose-950 hover:text-rose-400 border border-zinc-700 text-zinc-400 transition-all"
          >
            <LogOut className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 font-bold text-xs uppercase tracking-wider text-white transition-all shadow-md shadow-indigo-600/10"
          >
            <ArrowLeft className="w-4 h-4" />
            Storefront
          </button>
        </div>
      </header>

      {/* DASHBOARD CONTENT BODY */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-zinc-950 max-w-7xl mx-auto w-full">
        {/* STATS BENTO-GRID */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* STAT CARD 1: REVENUE */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-3xs font-extrabold text-zinc-500 uppercase tracking-widest">Approved Revenue</span>
              <h3 className="text-2xl font-black font-mono text-emerald-400">
                ৳{Math.round(totalRevenue * 120).toLocaleString()}
              </h3>
              <p className="text-4xs text-zinc-400 font-medium">${totalRevenue.toFixed(2)} USD Approved</p>
            </div>
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
            <div className="absolute right-0 bottom-0 w-24 h-1 bg-emerald-500" />
          </div>

          {/* STAT CARD 2: PENDING REVIEW */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-3xs font-extrabold text-zinc-500 uppercase tracking-widest">Pending Review</span>
              <h3 className={`text-2xl font-black font-mono ${pendingOrdersCount > 0 ? 'text-amber-400 animate-pulse' : 'text-zinc-400'}`}>
                {pendingOrdersCount}
              </h3>
              <p className="text-4xs text-zinc-400 font-medium">Require approval/rejection</p>
            </div>
            <div className="p-3 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-xl">
              <Clock className="w-6 h-6" />
            </div>
            <div className="absolute right-0 bottom-0 w-24 h-1 bg-amber-500" />
          </div>

          {/* STAT CARD 3: ACCEPTED */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-3xs font-extrabold text-zinc-500 uppercase tracking-widest">Accepted Transactions</span>
              <h3 className="text-2xl font-black font-mono text-indigo-400">
                {acceptedOrdersCount}
              </h3>
              <p className="text-4xs text-zinc-400 font-medium">Successful dispatches</p>
            </div>
            <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 rounded-xl">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="absolute right-0 bottom-0 w-24 h-1 bg-indigo-500" />
          </div>

          {/* STAT CARD 4: REJECTED */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex items-center justify-between shadow-lg relative overflow-hidden">
            <div className="space-y-1">
              <span className="text-3xs font-extrabold text-zinc-500 uppercase tracking-widest">Rejected / Failed</span>
              <h3 className="text-2xl font-black font-mono text-rose-500">
                {rejectedOrdersCount}
              </h3>
              <p className="text-4xs text-zinc-400 font-medium">Declined/invalid transactions</p>
            </div>
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl">
              <XCircle className="w-6 h-6" />
            </div>
            <div className="absolute right-0 bottom-0 w-24 h-1 bg-rose-500" />
          </div>
        </div>

        {/* ACTIVE TAB VIEWS */}
        {activeTab === 'orders' ? (
          /* ORDERS LIST VIEW */
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
            {/* SEARCH & FILTERS TRAY */}
            <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              {/* Filter Tabs */}
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pending', 'accepted', 'rejected'] as const).map((filter) => {
                  const isActive = orderFilter === filter;
                  return (
                    <button
                      key={`order-filter-${filter}`}
                      onClick={() => setOrderFilter(filter)}
                      className={`px-3 py-1.5 rounded-xl text-4xs font-black uppercase tracking-wider border transition-all ${
                        isActive 
                          ? 'bg-white text-zinc-950 border-white font-black' 
                          : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:text-white'
                      }`}
                    >
                      {filter}
                    </button>
                  );
                })}
              </div>

              {/* Search Bar */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  placeholder="Search orders (ID, TxID, Wallet)..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-8 pr-4 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-zinc-500">
                  <Search className="h-3.5 w-3.5" />
                </div>
                {orderSearch && (
                  <button 
                    onClick={() => setOrderSearch('')} 
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-500 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* ORDERS TABLE */}
            {filteredOrders.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
                <div className="p-3.5 rounded-full bg-zinc-950 border border-zinc-850 text-zinc-500">
                  <Database className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">No Orders Found</h4>
                  <p className="text-2xs text-zinc-500 mt-1">There are no orders fitting your criteria.</p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-950 text-zinc-400 border-b border-zinc-800 uppercase text-3xs font-black tracking-widest">
                      <th className="py-4 px-5">Order ID</th>
                      <th className="py-4 px-5">Date</th>
                      <th className="py-4 px-5">Ordered Items</th>
                      <th className="py-4 px-5">Method</th>
                      <th className="py-4 px-5">Payment / Verification Details</th>
                      <th className="py-4 px-5">Total Amount</th>
                      <th className="py-4 px-5">Status</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-medium">
                    {filteredOrders.map((order) => {
                      const isPending = order.status === 'pending';
                      const isAccepted = order.status === 'accepted';
                      const isRejected = order.status === 'rejected';

                      return (
                        <tr key={order.id} className="hover:bg-zinc-850/30 transition-colors">
                          {/* Order ID */}
                          <td className="py-4 px-5 font-mono font-black text-white text-2xs">
                            {order.id}
                          </td>

                          {/* Date */}
                          <td className="py-4 px-5 text-zinc-400 text-3xs">
                            {new Date(order.date).toLocaleString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              hour: '2-digit',
                              minute: '2-digit'
                            })}
                          </td>

                          {/* Items */}
                          <td className="py-4 px-5 max-w-xs">
                            <div className="space-y-1 text-2xs text-zinc-200">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex justify-between gap-4 font-semibold">
                                  <span className="truncate max-w-[150px]">{item.product.name}</span>
                                  <span className="text-zinc-500 font-mono">x{item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          </td>

                          {/* Method */}
                          <td className="py-4 px-5 font-bold uppercase tracking-wider text-2xs">
                            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg ${
                              order.paymentMethod === 'bkash' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/20' :
                              order.paymentMethod === 'nagad' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' :
                              order.paymentMethod === 'rocket' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' :
                              'bg-teal-500/10 text-teal-400 border border-teal-500/20'
                            }`}>
                              {order.paymentMethod === 'bank' ? <Landmark className="w-3 h-3" /> : <Smartphone className="w-3 h-3" />}
                              {order.paymentMethod}
                            </span>
                          </td>

                          {/* Details */}
                          <td className="py-4 px-5">
                            {order.paymentMethod !== 'bank' ? (
                              <div className="space-y-1 font-mono text-3xs">
                                <p className="text-zinc-300">
                                  <span className="text-zinc-500 font-semibold uppercase">Wallet:</span> {order.paymentDetails.senderNumber}
                                </p>
                                <p className="text-zinc-300">
                                  <span className="text-zinc-500 font-semibold uppercase">TxID:</span> <span className="text-indigo-400 font-bold">{order.paymentDetails.trxId}</span>
                                </p>
                              </div>
                            ) : (
                              <div className="space-y-0.5 text-3xs font-medium text-zinc-300">
                                <p><span className="text-zinc-500 uppercase font-semibold">Depositor:</span> {order.paymentDetails.depositorName}</p>
                                <p><span className="text-zinc-500 uppercase font-semibold">Bank:</span> {order.paymentDetails.bankName}</p>
                                <p><span className="text-zinc-500 uppercase font-semibold">Ref:</span> {order.paymentDetails.accountNumber}</p>
                              </div>
                            )}
                          </td>

                          {/* Total Price */}
                          <td className="py-4 px-5 font-bold font-mono text-zinc-200">
                            ৳{Math.round(order.totalAmount * 120).toLocaleString()}
                            <p className="text-4xs text-zinc-500 font-medium">${order.totalAmount.toFixed(2)} USD</p>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-5">
                            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-3xs font-black uppercase tracking-wider border ${
                              isPending ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' :
                              isAccepted ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              'bg-rose-500/10 text-rose-500 border-rose-500/20'
                            }`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${isPending ? 'bg-amber-400' : isAccepted ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                              {order.status}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            <div className="flex items-center justify-end gap-1.5">
                              {isPending && (
                                <>
                                  <button
                                    onClick={() => updateOrderStatus(order.id, 'accepted')}
                                    title="Accept Order & Payment / সফল করুন"
                                    className="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-white border border-emerald-500/20 transition-all"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => updateOrderStatus(order.id, 'rejected')}
                                    title="Reject Payment / বাতিল করুন"
                                    className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 transition-all"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}

                              {!isPending && (
                                <span className="text-4xs uppercase tracking-wider text-zinc-500 font-bold px-2 py-1 bg-zinc-950 rounded-md border border-zinc-800">
                                  {order.status === 'accepted' ? 'Approved' : 'Declined'}
                                </span>
                              )}

                              <button
                                onClick={() => deleteOrder(order.id)}
                                title="Delete Order / মুছে ফেলুন"
                                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-rose-950 text-zinc-500 hover:text-rose-400 border border-zinc-700 hover:border-rose-900 transition-all ml-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'products' ? (
          /* PRODUCT MANAGER / STOCK MANAGER VIEW */
          <div className="bg-zinc-900 border border-zinc-800 rounded-3xl overflow-hidden shadow-xl">
            {/* SEARCH TRAY */}
            <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-extrabold text-white">Inventory Stock Controller</h3>
                <p className="text-3xs text-zinc-400 mt-1 leading-relaxed">Turn products "In Stock" or "Out of Stock" instantly to show on the customer storefront page.</p>
              </div>

              {/* Search Bar */}
              <div className="relative max-w-xs w-full">
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Search products by title or brand..."
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 py-2 pl-8 pr-4 text-xs text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-2.5 text-zinc-500">
                  <Search className="h-3.5 w-3.5" />
                </div>
                {productSearch && (
                  <button 
                    onClick={() => setProductSearch('')} 
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-zinc-500 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* PRODUCTS LIST */}
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
                <div className="p-3.5 rounded-full bg-zinc-950 border border-zinc-850 text-zinc-500">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">No Products Found</h4>
                  <p className="text-2xs text-zinc-500 mt-1">Try resetting search parameters.</p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-zinc-950 text-zinc-400 border-b border-zinc-800 uppercase text-3xs font-black tracking-widest">
                      <th className="py-4 px-5">Image</th>
                      <th className="py-4 px-5">Product Details</th>
                      <th className="py-4 px-5">Brand & Category</th>
                      <th className="py-4 px-5">Price Details</th>
                      <th className="py-4 px-5">Stock Control</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/60 font-medium">
                    {filteredProducts.map((p) => {
                      const actualPrice = p.price * (1 - p.discountPercentage / 100);

                      return (
                        <tr key={p.id} className="hover:bg-zinc-850/30 transition-colors">
                          {/* Image */}
                          <td className="py-4 px-5">
                            <img 
                              src={p.image} 
                              alt={p.name} 
                              className="w-10 h-10 object-cover rounded-lg border border-zinc-800"
                              referrerPolicy="no-referrer"
                            />
                          </td>

                          {/* Details */}
                          <td className="py-4 px-5">
                            <p className="text-white text-xs font-bold leading-tight max-w-sm truncate">{p.name}</p>
                            <p className="text-3xs text-zinc-500 font-semibold mt-0.5 uppercase tracking-wide">ID: {p.id}</p>
                          </td>

                          {/* Brand & Category */}
                          <td className="py-4 px-5">
                            <span className="text-zinc-200 block text-2xs font-semibold">{p.brand}</span>
                            <span className="text-zinc-500 block text-3xs uppercase tracking-wide font-black mt-0.5">{p.category}</span>
                          </td>

                          {/* Price */}
                          <td className="py-4 px-5 font-mono font-bold text-zinc-200">
                            ৳{Math.round(actualPrice * 120).toLocaleString()} BDT
                            <span className="text-3xs text-zinc-500 block font-sans mt-0.5">${actualPrice.toFixed(2)} USD</span>
                          </td>

                          {/* Stock Toggle */}
                          <td className="py-4 px-5">
                            <button
                              onClick={() => toggleProductStock(p.id)}
                              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
                                p.inStock ? 'bg-emerald-500' : 'bg-zinc-700'
                              }`}
                            >
                              <span
                                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                  p.inStock ? 'translate-x-6' : 'translate-x-1'
                                }`}
                              />
                            </button>
                            <span className={`inline-block text-3xs font-black uppercase tracking-wider ml-2.5 ${
                              p.inStock ? 'text-emerald-400' : 'text-zinc-500'
                            }`}>
                              {p.inStock ? 'In Stock' : 'Out of Stock'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          /* ANALYTICS CHARTS TAB */
          <div className="space-y-6 animate-fadeIn" id="admin-analytics-tab">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Chart 1: Revenue Trend */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
                <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse"></span>
                  Weekly Sales & Revenue Trend (৳ BDT)
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={getRevenueTrendData()} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '11px', color: '#fff' }} />
                      <Area type="monotone" dataKey="Revenue" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Chart 2: Category distribution */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg">
                <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
                  Category Share (Inventory Distribution)
                </h3>
                <div className="h-72 w-full flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="h-full w-full md:w-3/5">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={getCategoryShareData()}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="value"
                        >
                          {getCategoryShareData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '11px' }} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="w-full md:w-2/5 flex flex-col gap-2">
                    {getCategoryShareData().map((entry, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                        <span className="text-3xs font-medium text-zinc-350">{entry.name} ({entry.value} items)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Chart 3: Payment Methods distribution */}
              <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg lg:col-span-2">
                <h3 className="text-xs font-extrabold text-zinc-400 uppercase tracking-wider mb-4 flex items-center gap-1.5 font-sans">
                  <span className="w-2 h-2 bg-amber-500 rounded-full animate-pulse"></span>
                  Payment Gateway Popularity (Completed Orders)
                </h3>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={getPaymentMethodData()} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                      <XAxis dataKey="name" stroke="#71717a" fontSize={10} tickLine={false} />
                      <YAxis stroke="#71717a" fontSize={10} tickLine={false} />
                      <Tooltip contentStyle={{ backgroundColor: '#18181b', borderColor: '#27272a', borderRadius: '12px', fontSize: '11px' }} />
                      <Bar dataKey="Orders" radius={[8, 8, 0, 0]}>
                        {getPaymentMethodData().map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
