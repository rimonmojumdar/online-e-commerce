import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { CheckCircle2, Package, Truck, ArrowRight, Sparkles, MapPin, ClipboardList, HelpCircle, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { printInvoice } from '../utils/invoice';

export const OrderSuccessModal: React.FC = () => {
  const { lastPlacedOrder, setLastPlacedOrder, formatPrice } = useApp();
  const [stage, setStage] = useState<'box-fall' | 'engine-rumble' | 'drive-off' | 'reveal-receipt'>('box-fall');

  useEffect(() => {
    if (!lastPlacedOrder) return;

    // Progression of the cute van delivery animation:
    // 0s - 1.5s: Box falls into the van
    // 1.5s - 2.8s: Engine starts, rumbles, smoke puffs
    // 2.8s - 4.0s: Van accelerates and drives off the screen
    // 4.0s+: Full premium invoice details fade in with a success check
    
    setStage('box-fall');

    const rumbleTimer = setTimeout(() => {
      setStage('engine-rumble');
    }, 1500);

    const driveTimer = setTimeout(() => {
      setStage('drive-off');
    }, 2800);

    const receiptTimer = setTimeout(() => {
      setStage('reveal-receipt');
    }, 4000);

    return () => {
      clearTimeout(rumbleTimer);
      clearTimeout(driveTimer);
      clearTimeout(receiptTimer);
    };
  }, [lastPlacedOrder]);

  if (!lastPlacedOrder) return null;

  const totalAmountInBDT = Math.round(lastPlacedOrder.totalAmount * 120);

  const handleTrackAndClose = () => {
    setLastPlacedOrder(null);
    setTimeout(() => {
      const trackerSection = document.getElementById('order-tracker-section');
      trackerSection?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-55 flex items-center justify-center p-4 overflow-hidden">
        {/* Deep blur backdrop for high-end cinematic aesthetic */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md"
        />

        {/* Cinematic Card Container */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-lg bg-white dark:bg-zinc-900 rounded-3xl border border-gray-150 dark:border-zinc-800 shadow-2xl p-6 md:p-8 overflow-hidden z-10"
        >
          {/* Animated Glow Spotlights */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Top-Right Close Button / বের হওয়ার বোতাম */}
          <button
            type="button"
            onClick={() => setLastPlacedOrder(null)}
            className="absolute top-4 right-4 z-20 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700 transition-all duration-200 cursor-pointer flex items-center justify-center gap-1.5 text-[10px] font-black uppercase tracking-wider"
            title="Close / বন্ধ করুন"
          >
            <X className="w-3.5 h-3.5" />
            <span>Close / বন্ধ করুন</span>
          </button>

          {/* STAGE 1, 2, 3: CARGO/TRUCK ANIMATION PLAYGROUND */}
          {stage !== 'reveal-receipt' && (
            <div className="h-64 flex flex-col justify-between items-center py-6 relative">
              <div className="text-center space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-4xs font-black tracking-widest text-indigo-600 dark:text-indigo-400 uppercase">
                  Order Dispatch Simulator
                </span>
                <h4 className="text-sm font-black text-zinc-900 dark:text-white uppercase tracking-wider">
                  {stage === 'box-fall' && 'Packing Your Shipment... / পার্সেল ভরা হচ্ছে'}
                  {stage === 'engine-rumble' && 'Starting Delivery Engine... / গাড়ি চালু হচ্ছে'}
                  {stage === 'drive-off' && 'On Its Way! Zooming... / গাড়ি চলে যাচ্ছে'}
                </h4>
              </div>

              {/* Animation Arena */}
              <div className="w-full relative h-36 flex items-center justify-center overflow-hidden bg-gray-50/50 dark:bg-zinc-950/40 rounded-2xl border border-gray-100 dark:border-zinc-800/80">
                {/* Simulated Road stripes scrolling backward */}
                <div className="absolute bottom-6 left-0 right-0 h-1 bg-zinc-200 dark:bg-zinc-800 flex justify-around overflow-hidden">
                  <div className={`w-8 h-full bg-zinc-300 dark:bg-zinc-700 rounded-full shrink-0 ${stage === 'drive-off' ? 'animate-[slide-left_0.4s_linear_infinite]' : stage === 'engine-rumble' ? 'animate-[slide-left_0.8s_linear_infinite]' : ''}`} />
                  <div className={`w-8 h-full bg-zinc-300 dark:bg-zinc-700 rounded-full shrink-0 ${stage === 'drive-off' ? 'animate-[slide-left_0.4s_linear_infinite]' : stage === 'engine-rumble' ? 'animate-[slide-left_0.8s_linear_infinite]' : ''}`} />
                  <div className={`w-8 h-full bg-zinc-300 dark:bg-zinc-700 rounded-full shrink-0 ${stage === 'drive-off' ? 'animate-[slide-left_0.4s_linear_infinite]' : stage === 'engine-rumble' ? 'animate-[slide-left_0.8s_linear_infinite]' : ''}`} />
                </div>

                {/* ANIMATED TRUCK & BOX WRAPPER */}
                <div className="relative w-72 h-24 flex items-end justify-center">
                  
                  {/* Delivery Van/Truck body */}
                  <motion.div
                    className="relative flex items-end"
                    animate={
                      stage === 'engine-rumble'
                        ? { y: [0, -2, 0, -1, 0], rotate: [0, 0.5, 0, -0.5, 0] }
                        : stage === 'drive-off'
                        ? { x: [0, 400] }
                        : { y: 0 }
                    }
                    transition={
                      stage === 'engine-rumble'
                        ? { repeat: Infinity, duration: 0.15 }
                        : stage === 'drive-off'
                        ? { ease: 'easeIn', duration: 1.2 }
                        : {}
                    }
                  >
                    {/* Exiting Smoke Puffs (Visible during engine rumble) */}
                    {stage === 'engine-rumble' && (
                      <div className="absolute left-[-16px] bottom-3 flex flex-col gap-0.5 pointer-events-none">
                        <span className="w-1.5 h-1.5 bg-zinc-400 dark:bg-zinc-600 rounded-full opacity-60 animate-ping" />
                        <span className="w-2.5 h-2.5 bg-zinc-400 dark:bg-zinc-600 rounded-full opacity-40 animate-pulse delay-75" />
                      </div>
                    )}

                    {/* Cute SVG/HTML custom-built Truck Body */}
                    <div className="relative bg-indigo-600 dark:bg-indigo-500 w-32 h-14 rounded-xl rounded-br-2xl shadow-md border-b-4 border-indigo-700/80 flex items-center justify-between px-3">
                      
                      {/* Cargo compartment hollow drop indicator */}
                      <div className="absolute top-0.5 left-2 w-16 h-10 border border-dashed border-white/25 rounded flex items-center justify-center">
                        {stage !== 'box-fall' ? (
                          <motion.div
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            className="bg-amber-500/90 text-white rounded p-1"
                          >
                            <Package className="w-4 h-4" />
                          </motion.div>
                        ) : (
                          <span className="text-[7px] text-white/30 uppercase font-black tracking-widest">LOADING</span>
                        )}
                      </div>

                      {/* Van Driver Cabin Windows */}
                      <div className="absolute right-1 top-1 bg-indigo-950/40 w-10 h-6 rounded-tr-lg rounded-bl-sm flex justify-end p-0.5">
                        <div className="w-4 h-full bg-white/20 rounded-tr" />
                      </div>

                      {/* Front headlights glow */}
                      <div className="absolute right-0 top-7 w-1.5 h-3 bg-amber-300 rounded-r-full shadow-lg shadow-amber-300" />

                      {/* Wheels */}
                      <div className="absolute -bottom-2.5 left-5 w-5 h-5 bg-zinc-900 border-2 border-white rounded-full flex items-center justify-center shadow">
                        <div className={`w-2.5 h-2.5 bg-zinc-600 rounded-full border border-dashed border-white/40 ${stage !== 'box-fall' ? 'animate-spin' : ''}`} />
                      </div>
                      <div className="absolute -bottom-2.5 right-6 w-5 h-5 bg-zinc-900 border-2 border-white rounded-full flex items-center justify-center shadow">
                        <div className={`w-2.5 h-2.5 bg-zinc-600 rounded-full border border-dashed border-white/40 ${stage !== 'box-fall' ? 'animate-spin' : ''}`} />
                      </div>
                    </div>
                  </motion.div>

                  {/* BOX / PARCEL THAT FALLS INTO THE TRUCK CARGO */}
                  {stage === 'box-fall' && (
                    <motion.div
                      initial={{ y: -120, x: -50, scale: 0.5, opacity: 0 }}
                      animate={{ y: -18, x: -50, scale: 1, opacity: 1 }}
                      transition={{
                        type: 'spring',
                        damping: 10,
                        stiffness: 120,
                        delay: 0.2
                      }}
                      className="absolute bg-amber-500 text-white p-2.5 rounded-xl border-2 border-amber-600 shadow-lg"
                    >
                      <Package className="w-5 h-5 animate-bounce" />
                    </motion.div>
                  )}
                </div>
              </div>

              {/* Status Indicator */}
              <div className="w-full flex justify-between px-6 text-3xs font-black uppercase text-zinc-400 dark:text-zinc-600">
                <span className={stage === 'box-fall' ? 'text-indigo-600 font-extrabold' : ''}>1. Parcel Load</span>
                <span className={stage === 'engine-rumble' ? 'text-indigo-600 font-extrabold' : ''}>2. Ignite</span>
                <span className={stage === 'drive-off' ? 'text-indigo-600 font-extrabold' : ''}>3. Dispatch</span>
              </div>
            </div>
          )}

          {/* STAGE 4: PREMIUM DETAILED RECIEPT SLIP REVEAL */}
          {stage === 'reveal-receipt' && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="space-y-6 py-2"
            >
              {/* Confetti Header */}
              <div className="text-center space-y-2">
                <div className="mx-auto w-12 h-12 rounded-full bg-emerald-500/10 dark:bg-emerald-500/20 border border-emerald-500/20 text-emerald-500 flex items-center justify-center shadow-md">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div>
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-3xs uppercase tracking-widest bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                    <Sparkles className="w-3 h-3 animate-pulse" />
                    Checkout Approved / সফল অর্ডার
                  </span>
                  <h3 className="text-lg md:text-xl font-black text-zinc-900 dark:text-white mt-2">
                    Payment Registered Successfully!
                  </h3>
                  <p className="text-3xs text-zinc-400 dark:text-zinc-500 mt-1">
                    Your manual {lastPlacedOrder.paymentMethod.toUpperCase()} request is under verification review.
                  </p>
                </div>
              </div>

              {/* Invoice slip layout */}
              <div className="bg-gray-50/50 dark:bg-zinc-950/40 border border-gray-150/75 dark:border-zinc-850 p-4 rounded-2xl relative overflow-hidden space-y-3.5">
                {/* Side notches representing coupon slip cut */}
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-white dark:bg-zinc-900 rounded-r-full border-r border-gray-150 dark:border-zinc-850" />
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-4 bg-white dark:bg-zinc-900 rounded-l-full border-l border-gray-150 dark:border-zinc-850" />

                <div className="flex justify-between text-3xs uppercase font-extrabold tracking-widest text-zinc-400 dark:text-zinc-500">
                  <span>Order Reference</span>
                  <span className="font-mono text-zinc-800 dark:text-zinc-200 font-black">{lastPlacedOrder.id}</span>
                </div>

                <div className="border-t border-dashed border-gray-200 dark:border-zinc-800 my-1" />

                {/* Items Summary list */}
                <div className="space-y-1.5">
                  <span className="text-4xs text-zinc-400 uppercase font-black tracking-widest">Ordered Goods</span>
                  <div className="max-h-24 overflow-y-auto space-y-1 pr-1.5">
                    {lastPlacedOrder.items.map((item, idx) => (
                      <div key={idx} className="flex justify-between text-2xs font-bold text-zinc-700 dark:text-zinc-350 leading-tight">
                        <span className="truncate max-w-[240px]">{item.product.name} (x{item.quantity})</span>
                        <span className="font-mono text-zinc-500 dark:text-zinc-400">
                          {formatPrice(item.product.price * (1 - item.product.discountPercentage / 100) * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-dashed border-gray-200 dark:border-zinc-800 my-1" />

                {/* Payment Gateway details */}
                <div className="grid grid-cols-2 gap-3 text-2xs font-semibold bg-white dark:bg-zinc-900/60 border border-gray-150/50 dark:border-zinc-850 p-3 rounded-xl">
                  <div>
                    <span className="text-4xs text-zinc-400 uppercase tracking-widest block mb-0.5">Payment Method</span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 uppercase">{lastPlacedOrder.paymentMethod}</span>
                  </div>
                  <div>
                    <span className="text-4xs text-zinc-400 uppercase tracking-widest block mb-0.5">
                      {lastPlacedOrder.paymentMethod === 'bank' ? 'Depositor Name' : 'Wallet Number'}
                    </span>
                    <span className="font-bold text-zinc-800 dark:text-zinc-200 font-mono truncate block">
                      {lastPlacedOrder.paymentMethod === 'bank'
                        ? lastPlacedOrder.paymentDetails.depositorName
                        : lastPlacedOrder.paymentDetails.senderNumber}
                    </span>
                  </div>
                  {lastPlacedOrder.paymentDetails.trxId && (
                    <div className="col-span-2 mt-1.5 border-t border-gray-100 dark:border-zinc-850/60 pt-1.5">
                      <span className="text-4xs text-zinc-400 uppercase tracking-widest block mb-0.5">Transaction ID (TxID)</span>
                      <span className="font-bold text-indigo-600 dark:text-indigo-400 font-mono text-3xs uppercase select-all bg-indigo-50/40 dark:bg-indigo-950/20 px-2 py-0.5 rounded border border-indigo-100/25">
                        {lastPlacedOrder.paymentDetails.trxId}
                      </span>
                    </div>
                  )}
                </div>

                {/* Amount details */}
                <div className="flex justify-between items-baseline pt-2">
                  <span className="text-xs font-black uppercase text-zinc-900 dark:text-white">Amount Paid</span>
                  <div className="text-right">
                    <p className="text-base font-black text-indigo-600 dark:text-indigo-400 font-mono">
                      ৳{totalAmountInBDT.toLocaleString()} BDT
                    </p>
                    <p className="text-[9px] text-zinc-400 font-bold">
                      ({formatPrice(lastPlacedOrder.totalAmount)} USD equivalent)
                    </p>
                  </div>
                </div>
              </div>

              {/* Download Invoice Option */}
              <button
                type="button"
                onClick={() => printInvoice(lastPlacedOrder)}
                className="w-full rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 shadow-lg shadow-indigo-100 dark:shadow-none"
              >
                <ClipboardList className="w-4 h-4" />
                Download Invoice Memo / মেমো ডাউনলোড
              </button>

              {/* Action row */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={handleTrackAndClose}
                  className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 hover:bg-zinc-100 dark:bg-zinc-950 dark:hover:bg-zinc-900 py-3 px-4 text-[11px] font-black uppercase tracking-wider text-zinc-700 dark:text-zinc-350 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MapPin className="w-3.5 h-3.5 text-indigo-500" />
                  Track Order / ট্র্যাক করুন
                </button>

                <button
                  type="button"
                  onClick={() => setLastPlacedOrder(null)}
                  className="rounded-xl bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 dark:text-zinc-950 text-white py-3 px-4 text-[11px] font-black uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  Continue Shopping / কেনাকাটা
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
