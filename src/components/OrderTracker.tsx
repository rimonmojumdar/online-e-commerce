import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { Search, Loader2, Package, CheckCircle2, XCircle, Clock, Calendar, ShoppingBag, ArrowRight, ClipboardList } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { printInvoice } from '../utils/invoice';

export const OrderTracker: React.FC = () => {
  const { orders } = useApp();
  const [orderId, setOrderId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<any | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderId.trim()) return;

    setIsSearching(true);
    setHasSearched(false);

    // Simulate standard network delay for premium feel
    setTimeout(() => {
      const match = orders.find(
        (o) => o.id.toLowerCase().trim() === orderId.toLowerCase().trim()
      );
      setTrackedOrder(match || null);
      setIsSearching(false);
      setHasSearched(true);
    }, 750);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 rounded-3xl p-6 md:p-8 shadow-sm max-w-2xl mx-auto my-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-6 border-b border-gray-100 dark:border-zinc-800">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 dark:bg-indigo-500/20 px-3 py-1 text-4xs font-black tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
            Order Status / অর্ডার ট্র্যাকিং
          </span>
          <h3 className="text-xl font-black text-zinc-900 dark:text-white mt-1.5">
            Track Your Payment & Delivery
          </h3>
          <p className="text-2xs text-zinc-400 dark:text-zinc-500 mt-1 leading-relaxed">
            Enter your 4-digit unique Order ID (e.g. ORD-9842) provided upon manual bKash, Nagad, Rocket, or Bank checkout.
          </p>
        </div>
        <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 text-indigo-500 rounded-2xl hidden md:block">
          <Package className="w-6 h-6" />
        </div>
      </div>

      <form onSubmit={handleTrack} className="flex gap-2 mb-6">
        <div className="relative flex-1">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="Enter Order ID (e.g., ORD-9842)..."
            className="w-full rounded-xl border border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/60 py-3 pl-10 pr-4 text-xs text-zinc-800 dark:text-zinc-100 placeholder-zinc-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/15 transition-all font-mono uppercase font-black"
          />
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
            <Search className="h-4 w-4" />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSearching}
          className="rounded-xl bg-zinc-900 hover:bg-zinc-850 dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-950 text-white px-5 py-3 font-bold text-xs uppercase tracking-wider transition-colors inline-flex items-center gap-1.5"
        >
          {isSearching ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Tracking
            </>
          ) : (
            <>
              Track Status
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>

      {/* TRACKING DETAILS CONTAINER */}
      <AnimatePresence mode="wait">
        {hasSearched && trackedOrder && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-gray-50/50 dark:bg-zinc-950/40 border border-gray-150/70 dark:border-zinc-800 p-5 rounded-2xl space-y-4"
          >
            {/* Header detail */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-150 dark:border-zinc-850">
              <div className="space-y-0.5">
                <span className="text-4xs text-zinc-400 dark:text-zinc-500 uppercase font-black tracking-widest">Order Identifier</span>
                <h4 className="text-sm font-black text-zinc-900 dark:text-white font-mono">{trackedOrder.id}</h4>
              </div>
              <div className="text-right space-y-0.5">
                <span className="text-4xs text-zinc-400 dark:text-zinc-500 uppercase font-black tracking-widest">Order Placed</span>
                <p className="text-3xs text-zinc-500 font-bold">
                  {new Date(trackedOrder.date).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                  })}
                </p>
              </div>
            </div>

            {/* Status Visual Tracker */}
            <div className="grid grid-cols-3 gap-2 py-2">
              {/* Step 1: Placed */}
              <div className="text-center space-y-1.5">
                <div className="h-1 bg-indigo-500 rounded-full" />
                <span className="text-4xs font-black uppercase tracking-widest text-indigo-500 block">Placed</span>
              </div>

              {/* Step 2: Payment Verified */}
              <div className="text-center space-y-1.5">
                <div className={`h-1 rounded-full ${trackedOrder.status === 'accepted' ? 'bg-indigo-500' : trackedOrder.status === 'rejected' ? 'bg-rose-500' : 'bg-gray-200 dark:bg-zinc-800'}`} />
                <span className={`text-4xs font-black uppercase tracking-widest block ${
                  trackedOrder.status === 'accepted' ? 'text-indigo-500' : 
                  trackedOrder.status === 'rejected' ? 'text-rose-500 font-bold' : 'text-zinc-400 dark:text-zinc-600'
                }`}>
                  {trackedOrder.status === 'rejected' ? 'Rejected' : 'Verification'}
                </span>
              </div>

              {/* Step 3: Dispatched */}
              <div className="text-center space-y-1.5">
                <div className={`h-1 rounded-full ${trackedOrder.status === 'accepted' ? 'bg-emerald-500' : 'bg-gray-200 dark:bg-zinc-800'}`} />
                <span className={`text-4xs font-black uppercase tracking-widest block ${
                  trackedOrder.status === 'accepted' ? 'text-emerald-500 font-black' : 'text-zinc-400 dark:text-zinc-600'
                }`}>
                  Delivered
                </span>
              </div>
            </div>

            {/* Custom Status Card */}
            <div className={`p-4 rounded-xl border flex items-start gap-3.5 ${
              trackedOrder.status === 'pending' ? 'bg-amber-500/10 border-amber-500/20 text-amber-600 dark:text-amber-400' :
              trackedOrder.status === 'accepted' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600 dark:text-emerald-400' :
              'bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400'
            }`}>
              <div className="mt-0.5 shrink-0">
                {trackedOrder.status === 'pending' && <Clock className="w-5 h-5 animate-pulse" />}
                {trackedOrder.status === 'accepted' && <CheckCircle2 className="w-5 h-5" />}
                {trackedOrder.status === 'rejected' && <XCircle className="w-5 h-5" />}
              </div>
              <div>
                <h5 className="text-xs font-bold uppercase tracking-wider">
                  {trackedOrder.status === 'pending' && 'Manual Payment Reviewing / রিভিউ করা হচ্ছে'}
                  {trackedOrder.status === 'accepted' && 'Payment Approved & Dispatched / সফল হয়েছে'}
                  {trackedOrder.status === 'rejected' && 'Transaction Declined / বাতিল হয়েছে'}
                </h5>
                <p className="text-3xs text-zinc-500 dark:text-zinc-400 mt-1 leading-relaxed font-semibold">
                  {trackedOrder.status === 'pending' && `Admin Rimon is currently verifying your manual ${trackedOrder.paymentMethod.toUpperCase()} transaction (TxID: ${trackedOrder.paymentDetails.trxId || 'N/A'}). Please allow 1-2 hours for manual verification.`}
                  {trackedOrder.status === 'accepted' && `Transaction successful! Your ${trackedOrder.paymentMethod.toUpperCase()} payment of ৳${Math.round(trackedOrder.totalAmount * 120).toLocaleString()} BDT has been successfully verified. Packaging and dispatch has been initiated!`}
                  {trackedOrder.status === 'rejected' && `Your manual checkout was rejected. This is typically due to an invalid sender wallet number or transaction reference. Please contact customer support.`}
                </p>
              </div>
            </div>

            {/* Ordered Items summary list */}
            <div className="bg-white dark:bg-zinc-900 border border-gray-150/50 dark:border-zinc-850 p-4 rounded-xl space-y-2">
              <span className="text-4xs text-zinc-400 dark:text-zinc-500 uppercase font-black tracking-widest block">Ordered Items</span>
              <div className="divide-y divide-gray-100 dark:divide-zinc-800">
                {trackedOrder.items.map((item: any, idx: number) => (
                  <div key={idx} className="py-2 flex items-center justify-between text-2xs font-semibold text-zinc-800 dark:text-zinc-200">
                    <span className="truncate max-w-[240px]">{item.product.name}</span>
                    <div className="font-mono text-zinc-400 dark:text-zinc-500">
                      <span>x{item.quantity}</span>
                      <span className="mx-2">•</span>
                      <span className="text-zinc-800 dark:text-white font-bold">
                        ৳{Math.round(item.product.price * (1 - item.product.discountPercentage / 100) * 120 * item.quantity).toLocaleString()} BDT
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Print/Download Invoice Action */}
            <button
              type="button"
              onClick={() => printInvoice(trackedOrder)}
              className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-2.5 px-4 text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 shadow-md shadow-indigo-100 dark:shadow-none cursor-pointer"
            >
              <ClipboardList className="w-4 h-4" />
              Print Invoice Receipt / মেমো প্রিন্ট করুন
            </button>
          </motion.div>
        )}

        {hasSearched && !trackedOrder && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="bg-rose-500/5 dark:bg-rose-500/10 border border-rose-200/50 dark:border-rose-800/30 p-5 rounded-2xl text-center"
          >
            <div className="p-2 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-xl inline-block mb-2">
              <XCircle className="w-5 h-5" />
            </div>
            <h4 className="text-xs font-bold text-zinc-900 dark:text-white">Order Identifier Not Found</h4>
            <p className="text-3xs text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed font-semibold">
              We couldn't locate any active transaction matching <span className="font-mono font-black text-rose-500 uppercase">"{orderId}"</span>. Please double check the ID from your checkout slip or try again later.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
