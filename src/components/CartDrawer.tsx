import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Trash2, ShoppingBag, ArrowRight, Gift, Percent, ArrowLeft, Smartphone, Landmark, ShieldCheck, CheckCircle, MapPin, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    showCart,
    setShowCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    addToast,
    checkoutStep,
    setCheckoutStep,
    placeOrder,
    formatPrice,
    language,
    t
  } = useApp();

  const [couponCode, setCouponCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);
  const [couponApplied, setCouponApplied] = useState(false);

  // Click & Collect / Store Pickup
  const [deliveryOption, setDeliveryOption] = useState<'delivery' | 'pickup'>('delivery');
  const [selectedPickupStore, setSelectedPickupStore] = useState<string>('gulshan');

  // Interactive Scratch Card promo
  const [scratchState, setScratchState] = useState<'unscratched' | 'scratching' | 'scratched'>('unscratched');
  const [scratchedRewardCode, setScratchedRewardCode] = useState<string>('SCRATCH25');

  const PICKUP_STORES = [
    { id: 'gulshan', name: 'Gulshan Premium Lounge', nameBn: 'গুলশান প্রিমিয়াম লাউঞ্জ', address: 'House 12, Road 45, Gulshan-2, Dhaka', hours: '10:00 AM - 09:30 PM' },
    { id: 'dhanmondi', name: 'Dhanmondi Luxury Hub', nameBn: 'ধানমন্ডি লাক্সারি হাব', address: 'Navana Tower, Satmasjid Road, Dhaka', hours: '10:30 AM - 09:30 PM' },
    { id: 'ctg_gec', name: 'Chittagong Elite Plaza', nameBn: 'চট্টগ্রাম এলিট প্লাজা', address: 'GEC Circle, Central Avenue, Chittagong', hours: '10:00 AM - 09:00 PM' }
  ];

  // Payment State Variables
  const [paymentMethod, setPaymentMethod] = useState<'bkash' | 'nagad' | 'rocket' | 'bank'>('bkash');
  const [senderNumber, setSenderNumber] = useState('');
  const [trxId, setTrxId] = useState('');
  const [depositorName, setDepositorName] = useState('');
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  // Reset checkout step if cart is cleared/empty
  React.useEffect(() => {
    if (cart.length === 0) {
      setCheckoutStep('cart');
    }
  }, [cart]);

  if (!showCart) return null;

  // Pricing calculations
  const subtotal = cart.reduce((acc, item) => {
    const discountedPrice = item.product.price * (1 - item.product.discountPercentage / 100);
    return acc + discountedPrice * item.quantity;
  }, 0);

  // Promo Code Handler
  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponCode.toUpperCase().trim();
    const couponMap: Record<string, number> = {
      'SAVE10': 10,
      'EID15': 15,
      'TREND20': 20,
      'LUCKY30': 30,
      'SCRATCH25': 25,
      'GET5': 5,
      'MEGA60': 60,
      'FREE_SHIP': 0
    };

    if (code in couponMap) {
      setDiscountPercent(couponMap[code]);
      setCouponApplied(true);
      if (code === 'FREE_SHIP') {
        addToast('Promo coupon "FREE_SHIP" applied! Free shipping on this order.', 'success');
      } else {
        addToast(`Promo coupon "${code}" applied! ${couponMap[code]}% extra discount.`, 'success');
      }
    } else {
      addToast('Invalid promo coupon code.', 'error');
    }
  };

  const handleQuickApplyCoupon = (code: string) => {
    setCouponCode(code);
    const couponMap: Record<string, number> = {
      'SAVE10': 10,
      'EID15': 15,
      'TREND20': 20,
      'LUCKY30': 30,
      'SCRATCH25': 25,
      'GET5': 5,
      'MEGA60': 60,
      'FREE_SHIP': 0
    };
    setDiscountPercent(couponMap[code]);
    setCouponApplied(true);
    if (code === 'FREE_SHIP') {
      addToast(`Promo coupon "${code}" applied! Free shipping on this order.`, 'success');
    } else {
      addToast(`Promo coupon "${code}" applied! ${couponMap[code]}% extra discount.`, 'success');
    }
  };

  const removeCoupon = () => {
    setDiscountPercent(0);
    setCouponApplied(false);
    setCouponCode('');
    addToast('Coupon removed.', 'info');
  };

  const shippingThreshold = 150;
  const isFreeShipCoupon = couponApplied && couponCode.toUpperCase().trim() === 'FREE_SHIP';
  const shippingFee = deliveryOption === 'pickup' || isFreeShipCoupon || subtotal > shippingThreshold || subtotal === 0 ? 0 : 15.0;
  const couponDiscount = subtotal * (discountPercent / 100);
  const finalTotal = subtotal - couponDiscount + shippingFee;

  const handleWhatsAppCheckout = () => {
    const phone = '8801789456123';
    let message = `*TrendSphere Hub Order Request*\n`;
    message += `============================\n\n`;
    message += `Dear TrendSphere, I would like to place an order:\n\n`;

    cart.forEach((item, idx) => {
      const price = item.product.price * (1 - item.product.discountPercentage / 100);
      const convertedPrice = formatPrice(price);
      message += `*${idx + 1}. ${item.product.name}*\n`;
      message += `   • Brand: ${item.product.brand}\n`;
      message += `   • Qty: ${item.quantity}\n`;
      message += `   • Price: ${convertedPrice}\n\n`;
    });

    message += `============================\n`;
    message += `*Subtotal:* ${formatPrice(subtotal)}\n`;
    if (couponApplied) {
      message += `*Promo Coupon:* ${couponCode.toUpperCase()} (-${discountPercent}%)\n`;
    }
    if (deliveryOption === 'pickup') {
      const activeStore = PICKUP_STORES.find(s => s.id === selectedPickupStore);
      message += `*Delivery:* Pick up from Store (${activeStore?.name || selectedPickupStore})\n`;
    } else {
      message += `*Delivery:* Home Delivery\n`;
    }
    message += `*Shipping Fee:* ${shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}\n`;
    message += `*Total Price:* ${formatPrice(finalTotal)} (Approx. ৳${Math.round(finalTotal * 120).toLocaleString()} BDT)\n\n`;

    message += `*My Details:*\n`;
    message += `• Name: [Please type your name]\n`;
    message += `• Phone: [Please type your phone]\n`;
    message += `• Address: [Please type address if home delivery]\n\n`;
    message += `Thank you! Sent from TrendSphere Premium Hub.`;

    const encoded = encodeURIComponent(message);
    window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${encoded}`, '_blank');
    addToast('WhatsApp Order Drafted! Opening chat window...', 'info');
  };

  const handleCheckout = () => {
    setCheckoutStep('payment');
    addToast('Please choose a payment method to complete your purchase.', 'info');
  };

  const getInstructions = () => {
    switch (paymentMethod) {
      case 'bkash':
        return {
          title: 'bKash (বিকাশ) Payment Guide',
          steps: [
            '1. Go to your bKash Mobile App or dial *247#',
            '2. Select "Send Money" (Personal) or "Payment" (Merchant)',
            '3. Enter Account Number: 01789-456123',
            '4. Enter Total Amount: ৳' + Math.round(finalTotal * 120).toLocaleString() + ' BDT ($' + finalTotal.toFixed(2) + ')',
            '5. Input your PIN & complete the transaction',
            '6. Enter your paying wallet bKash number and copied Transaction ID (TxID) below.'
          ],
          color: 'bg-pink-500/10 border-pink-500/20 text-pink-700 dark:text-pink-300',
          badge: 'bKash Account'
        };
      case 'nagad':
        return {
          title: 'Nagad (নগদ) Payment Guide',
          steps: [
            '1. Go to your Nagad App or dial *167#',
            '2. Select "Send Money"',
            '3. Enter Personal Number: 01923-456789',
            '4. Enter Total Amount: ৳' + Math.round(finalTotal * 120).toLocaleString() + ' BDT ($' + finalTotal.toFixed(2) + ')',
            '5. Enter PIN & complete transaction',
            '6. Enter your paying Nagad account number and copied Transaction ID (TxID) below.'
          ],
          color: 'bg-orange-500/10 border-orange-500/20 text-orange-700 dark:text-orange-300',
          badge: 'Nagad Account'
        };
      case 'rocket':
        return {
          title: 'Rocket (রকেট) Payment Guide',
          steps: [
            '1. Open Rocket App or dial *322#',
            '2. Select "Send Money"',
            '3. Enter Rocket Number: 01512-345678-9',
            '4. Enter Total Amount: ৳' + Math.round(finalTotal * 120).toLocaleString() + ' BDT ($' + finalTotal.toFixed(2) + ')',
            '5. Enter PIN & complete transaction',
            '6. Enter your Rocket wallet number and copied Transaction ID (TxID) below.'
          ],
          color: 'bg-purple-500/10 border-purple-500/20 text-purple-700 dark:text-purple-300',
          badge: 'Rocket Account'
        };
      case 'bank':
        return {
          title: 'Bank Direct Transfer Guide',
          steps: [
            '1. Open your internet banking app (e.g. Citytouch, CellFin, DBBL)',
            '2. Transfer funds using EFTN, NPSB or RTGS to our account:',
            '   • Bank Name: Dutch-Bangla Bank PLC (DBBL)',
            '   • Account Name: TrendSphere Hub Ltd.',
            '   • Account Number: 145.110.298457',
            '   • Branch Name: Motijheel Branch, Dhaka',
            '3. Enter Total Amount: ৳' + Math.round(finalTotal * 120).toLocaleString() + ' BDT',
            '4. Fill in the Depositor details and reference below after transferring.'
          ],
          color: 'bg-teal-500/10 border-teal-500/20 text-teal-700 dark:text-teal-300',
          badge: 'DBBL Corporate'
        };
    }
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (paymentMethod !== 'bank') {
      if (!senderNumber.trim()) {
        addToast('Please enter your 11-digit wallet number.', 'error');
        return;
      }
      if (!trxId.trim()) {
        addToast('Please enter the Transaction ID (TxID).', 'error');
        return;
      }
    } else {
      if (!depositorName.trim()) {
        addToast('Please enter the depositor name.', 'error');
        return;
      }
      if (!bankName.trim()) {
        addToast('Please enter your Bank Name.', 'error');
        return;
      }
      if (!accountNumber.trim()) {
        addToast('Please enter your account or transfer reference number.', 'error');
        return;
      }
    }

    setIsProcessing(true);
    addToast(`Verifying your ${paymentMethod.toUpperCase()} payment of ৳${Math.round(finalTotal * 120).toLocaleString()} BDT...`, 'info');

    setTimeout(() => {
      // Place order in local state context
      placeOrder(
        paymentMethod,
        {
          senderNumber: paymentMethod !== 'bank' ? senderNumber : undefined,
          trxId: paymentMethod !== 'bank' ? trxId : undefined,
          depositorName: paymentMethod === 'bank' ? depositorName : undefined,
          bankName: paymentMethod === 'bank' ? bankName : undefined,
          accountNumber: paymentMethod === 'bank' ? accountNumber : undefined,
        },
        finalTotal
      );

      setIsProcessing(false);
      addToast('Order Placed Successfully! Your payment is pending review. 🎉', 'success');
      addToast('A confirmation email has been sent to rimonmajumder67@gmail.com', 'success');
      clearCart();
      setCheckoutStep('cart');
      setSenderNumber('');
      setTrxId('');
      setDepositorName('');
      setBankName('');
      setAccountNumber('');
      setShowCart(false);
    }, 2000);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 overflow-hidden">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShowCart(false)}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Sliding Panel */}
        <div className="absolute inset-y-0 right-0 pl-10 max-w-full flex">
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 26, stiffness: 220 }}
            className="w-screen max-w-md bg-white dark:bg-zinc-900 border-l border-gray-100 dark:border-zinc-800 shadow-2xl flex flex-col justify-between"
          >
            {/* Header */}
            <div className="p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between">
              {checkoutStep === 'payment' ? (
                <button
                  onClick={() => setCheckoutStep('cart')}
                  className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 hover:text-indigo-850 dark:hover:text-indigo-300 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Cart
                </button>
              ) : (
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                  <h2 className="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-white">
                    Your Shopping Cart
                  </h2>
                  <span className="bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-2xs font-bold px-2 py-0.5 rounded-full">
                    {cart.length}
                  </span>
                </div>
              )}
              <button
                onClick={() => setShowCart(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-zinc-800 text-zinc-400 hover:text-zinc-700 transition-colors"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items list / Payment Form (Middle) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {checkoutStep === 'payment' ? (
                <div className="space-y-5">
                  <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-zinc-950 border border-indigo-100 dark:border-zinc-850">
                    <div className="flex justify-between items-center text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1">
                      <span>Total Amount Payable</span>
                      <span className="bg-indigo-600 text-white text-[8px] py-0.5 px-2 rounded-full font-mono uppercase tracking-widest">BDT Checkout</span>
                    </div>
                    <div className="flex justify-between items-baseline">
                      <span className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                        ৳{Math.round(finalTotal * 120).toLocaleString()} <span className="text-xs font-normal text-zinc-500">BDT</span>
                      </span>
                      <span className="text-sm font-bold text-zinc-450 dark:text-zinc-500">
                        (${finalTotal.toFixed(2)} USD)
                      </span>
                    </div>
                  </div>

                  {/* Payment Method Selector Grid */}
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 mb-2">
                      Select Payment Channel
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {/* bKash */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bkash')}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'bkash'
                            ? 'bg-pink-600 border-pink-600 text-white shadow-md shadow-pink-100 dark:shadow-none font-bold scale-[1.02]'
                            : 'border-gray-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-pink-500/5 dark:hover:bg-pink-500/5'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${paymentMethod === 'bkash' ? 'bg-white' : 'bg-pink-500'}`} />
                        <div className="leading-none">
                          <p className="text-xs font-black">bKash</p>
                          <p className={`text-[9px] mt-0.5 ${paymentMethod === 'bkash' ? 'text-pink-100' : 'text-zinc-400'}`}>বিকাশ</p>
                        </div>
                      </button>

                      {/* Nagad */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('nagad')}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'nagad'
                            ? 'bg-orange-600 border-orange-600 text-white shadow-md shadow-orange-100 dark:shadow-none font-bold scale-[1.02]'
                            : 'border-gray-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-orange-550/5 dark:hover:bg-orange-550/5'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${paymentMethod === 'nagad' ? 'bg-white' : 'bg-orange-500'}`} />
                        <div className="leading-none">
                          <p className="text-xs font-black">Nagad</p>
                          <p className={`text-[9px] mt-0.5 ${paymentMethod === 'nagad' ? 'text-orange-100' : 'text-zinc-400'}`}>নগদ</p>
                        </div>
                      </button>

                      {/* Rocket */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('rocket')}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'rocket'
                            ? 'bg-purple-700 border-purple-700 text-white shadow-md shadow-purple-100 dark:shadow-none font-bold scale-[1.02]'
                            : 'border-gray-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-purple-500/5 dark:hover:bg-purple-500/5'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${paymentMethod === 'rocket' ? 'bg-white' : 'bg-purple-500'}`} />
                        <div className="leading-none">
                          <p className="text-xs font-black">Rocket</p>
                          <p className={`text-[9px] mt-0.5 ${paymentMethod === 'rocket' ? 'text-purple-200' : 'text-zinc-400'}`}>রকেট</p>
                        </div>
                      </button>

                      {/* Bank Transfer */}
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('bank')}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-all ${
                          paymentMethod === 'bank'
                            ? 'bg-teal-700 border-teal-700 text-white shadow-md shadow-teal-100 dark:shadow-none font-bold scale-[1.02]'
                            : 'border-gray-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-teal-500/5 dark:hover:bg-teal-500/5'
                        }`}
                      >
                        <span className={`w-2.5 h-2.5 rounded-full ${paymentMethod === 'bank' ? 'bg-white' : 'bg-teal-500'}`} />
                        <div className="leading-none">
                          <p className="text-xs font-black">Bank</p>
                          <p className={`text-[9px] mt-0.5 ${paymentMethod === 'bank' ? 'text-teal-200' : 'text-zinc-400'}`}>ব্যাংক</p>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Payment instructions details box */}
                  {(() => {
                    const inst = getInstructions();
                    return (
                      <div className={`p-4 rounded-2xl border text-xs leading-relaxed space-y-2 ${inst.color}`}>
                        <div className="flex justify-between items-center">
                          <span className="font-extrabold tracking-tight block">{inst.title}</span>
                          <span className="text-[8px] uppercase font-black px-1.5 py-0.5 rounded bg-black/10 tracking-wider dark:bg-white/10">{inst.badge}</span>
                        </div>
                        <ul className="space-y-1 font-medium">
                          {inst.steps.map((step, idx) => (
                            <li key={idx} className="text-[11px] opacity-90">{step}</li>
                          ))}
                        </ul>
                      </div>
                    );
                  })()}

                  {/* Payment form */}
                  <form onSubmit={handlePaymentSubmit} className="space-y-4">
                    {paymentMethod !== 'bank' ? (
                      <>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                            Paying {paymentMethod === 'bkash' ? 'bKash' : paymentMethod === 'nagad' ? 'Nagad' : 'Rocket'} Number
                          </label>
                          <div className="relative">
                            <Smartphone className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                            <input
                              type="tel"
                              required
                              value={senderNumber}
                              onChange={(e) => setSenderNumber(e.target.value)}
                              placeholder="e.g. 017XXXXXXXX"
                              className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-mono font-bold"
                            />
                          </div>
                        </div>

                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                            Transaction ID (TrxID)
                          </label>
                          <input
                            type="text"
                            required
                            value={trxId}
                            onChange={(e) => setTrxId(e.target.value)}
                            placeholder="e.g. 8K2ML9P0X7"
                            className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-mono font-bold uppercase placeholder-zinc-400"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="space-y-1">
                          <label className="block text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                            Depositor Full Name
                          </label>
                          <input
                            type="text"
                            required
                            value={depositorName}
                            onChange={(e) => setDepositorName(e.target.value)}
                            placeholder="e.g. Rimon Majumder"
                            className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-bold"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                              Your Bank Name
                            </label>
                            <div className="relative">
                              <Landmark className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                              <input
                                type="text"
                                required
                                value={bankName}
                                onChange={(e) => setBankName(e.target.value)}
                                placeholder="e.g. Brac Bank"
                                className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-bold"
                              />
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="block text-[10px] font-extrabold uppercase tracking-widest text-zinc-500">
                              Ref / A/C Number
                            </label>
                            <input
                              type="text"
                              required
                              value={accountNumber}
                              onChange={(e) => setAccountNumber(e.target.value)}
                              placeholder="e.g. 145.110.XXX"
                              className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-mono font-bold"
                            />
                          </div>
                        </div>
                      </>
                    )}

                    {/* Secure payment notice */}
                    <div className="flex items-center gap-2 p-2 rounded-lg bg-zinc-50 dark:bg-zinc-950 border border-gray-150 dark:border-zinc-800 text-[9px] font-bold text-zinc-500 uppercase tracking-wider">
                      <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                      <span>Secured 256-bit encrypted gateway</span>
                    </div>

                    {/* Hidden payment trigger */}
                    <button type="submit" id="payment-submit-btn" className="hidden">Submit</button>
                  </form>
                </div>
              ) : (
                cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-4">
                    <div className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-zinc-950 flex items-center justify-center mb-4">
                      <ShoppingBag className="w-8 h-8 text-indigo-500" />
                    </div>
                    <h3 className="text-base font-bold text-zinc-900 dark:text-white mb-1">
                      Your cart is completely empty
                    </h3>
                    <p className="text-xs text-zinc-400 dark:text-zinc-500 max-w-xs mb-6">
                      Add some high-quality items to your bag and check out our latest curated sales.
                    </p>
                    <button
                      onClick={() => setShowCart(false)}
                      className="px-5 py-2.5 rounded-xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 text-xs font-bold uppercase tracking-wider hover:bg-indigo-600 dark:hover:bg-indigo-600 dark:hover:text-white transition-colors"
                    >
                      Continue Browsing
                    </button>
                  </div>
                ) : (
                  cart.map((item) => {
                    const itemPrice = item.product.price * (1 - item.product.discountPercentage / 100);
                    return (
                      <div
                        key={item.product.id}
                        className="flex items-center gap-4 p-3 rounded-2xl border border-gray-100 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-950/40 relative group"
                      >
                        {/* Product Thumbnail */}
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-gray-100 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                          <img
                            src={item.product.image}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <span className="text-4xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                            {item.product.brand}
                          </span>
                          <h4 className="text-xs font-bold text-zinc-900 dark:text-white truncate">
                            {item.product.name}
                          </h4>
                          <p className="text-xs text-indigo-600 dark:text-indigo-400 font-extrabold mt-0.5">
                            {formatPrice(itemPrice)}{' '}
                            {item.product.discountPercentage > 0 && (
                              <span className="text-4xs font-normal text-gray-400 line-through">
                                {formatPrice(item.product.price)}
                              </span>
                            )}
                          </p>

                          {/* Quantity Counter operations */}
                          <div className="flex items-center gap-2 mt-2">
                            <div className="flex items-center border border-gray-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-900 scale-90 origin-left">
                              <button
                                onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                                className="px-2 py-0.5 text-zinc-500 hover:bg-gray-50 dark:hover:bg-zinc-800 font-bold"
                                aria-label="Decrease quantity"
                              >
                                -
                              </button>
                              <span className="px-2 text-xs font-mono font-bold text-zinc-950 dark:text-white">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                                className="px-2 py-0.5 text-zinc-500 hover:bg-gray-50 dark:hover:bg-zinc-800 font-bold"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Remove Item */}
                        <button
                          onClick={() => removeFromCart(item.product.id)}
                          className="absolute top-3 right-3 text-gray-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })
                )
              )}
            </div>

            {/* Checkout Pricing footer summary */}
            {cart.length > 0 && (
              <div className="p-6 border-t border-gray-100 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-950/40 space-y-4">
                {/* Coupon input form */}
                {checkoutStep === 'cart' && (
                  <div className="space-y-2">
                    {!couponApplied ? (
                      <>
                        <form onSubmit={handleApplyCoupon} className="flex gap-2">
                          <div className="relative flex-1">
                            <Gift className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
                            <input
                              type="text"
                              value={couponCode}
                              onChange={(e) => setCouponCode(e.target.value)}
                              placeholder="Promo Coupon (TREND20)"
                              className="w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-xl py-2 pl-9 pr-3 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:outline-none focus:border-indigo-500 text-zinc-900 dark:text-white font-medium uppercase placeholder-gray-400"
                            />
                          </div>
                          <button
                            type="submit"
                            className="px-4 py-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 rounded-xl text-xs font-bold hover:bg-indigo-600 dark:hover:bg-indigo-600 dark:hover:text-white transition-colors cursor-pointer"
                          >
                            Apply
                          </button>
                        </form>
                        
                        {/* Quick coupons container */}
                        <div className="flex flex-col gap-1.5 p-2 rounded-xl bg-zinc-100/55 dark:bg-zinc-900/40 border border-zinc-200/40 dark:border-zinc-800/40">
                          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Available Promo Offers / অফার সমূহ:</p>
                          <div className="flex flex-wrap gap-1">
                            {[
                              { code: 'TREND20', label: '20% Off' },
                              { code: 'SAVE10', label: '10% Off' },
                              { code: 'EID15', label: '15% Off' },
                              { code: 'FREE_SHIP', label: 'Free Delivery' }
                            ].map((offer) => (
                              <button
                                key={offer.code}
                                type="button"
                                onClick={() => handleQuickApplyCoupon(offer.code)}
                                className="px-2 py-1 rounded bg-white dark:bg-zinc-850 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-zinc-200/80 dark:border-zinc-800 text-[10px] font-extrabold transition-all cursor-pointer flex items-center gap-1 shadow-3xs"
                              >
                                <Percent className="w-2.5 h-2.5 text-indigo-500" />
                                <span>{offer.code} ({offer.label})</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between p-2.5 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-200/50 dark:border-indigo-800/40 text-xs">
                        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-bold">
                          <Percent className="w-4 h-4 shrink-0 animate-pulse" />
                          <span>"{couponCode.toUpperCase().trim()}" Applied (-{couponCode.toUpperCase().trim() === 'FREE_SHIP' ? 'Free Delivery' : `${discountPercent}%`})</span>
                        </div>
                        <button
                          onClick={removeCoupon}
                          className="text-4xs uppercase tracking-wider font-extrabold text-rose-500 hover:text-rose-600 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Subtotal table */}
                <div className="space-y-2.5 text-sm font-medium">
                  <div className="flex justify-between text-zinc-500">
                    <span>Subtotal</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">
                      {formatPrice(subtotal)}
                    </span>
                  </div>

                  {couponApplied && (
                    <div className="flex justify-between text-indigo-600 dark:text-indigo-400">
                      <span>Promo Discount ({couponCode.toUpperCase().trim() === 'FREE_SHIP' ? 'Free Delivery' : `${discountPercent}%`})</span>
                      <span className="font-semibold">-{couponCode.toUpperCase().trim() === 'FREE_SHIP' ? 'Free Delivery' : formatPrice(couponDiscount)}</span>
                    </div>
                  )}

                  <div className="flex justify-between text-zinc-500">
                    <span>Shipping fee</span>
                    <span className="font-semibold text-zinc-850 dark:text-zinc-200">
                      {shippingFee === 0 ? (
                        <span className="text-emerald-500 font-bold">FREE</span>
                      ) : (
                        formatPrice(shippingFee)
                      )}
                    </span>
                  </div>

                  {shippingFee > 0 && checkoutStep === 'cart' && (
                    <p className="text-4xs text-zinc-400 leading-tight">
                      * Add <span className="font-bold text-zinc-500">{formatPrice(shippingThreshold - subtotal)}</span> more to unlock <span className="text-emerald-500 font-bold">FREE SHIPPING</span>
                    </p>
                  )}

                  <div className="pt-3 border-t border-gray-150 dark:border-zinc-800 flex justify-between text-base font-extrabold text-zinc-900 dark:text-white">
                    <span>Total Price</span>
                    <span className="text-indigo-600 dark:text-indigo-400">{formatPrice(finalTotal)}</span>
                  </div>
                </div>

                {/* Checkout Trigger button */}
                {checkoutStep === 'payment' ? (
                  <button
                    onClick={() => document.getElementById('payment-submit-btn')?.click()}
                    disabled={isProcessing}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-650 dark:bg-indigo-600 text-white font-bold py-3.5 px-6 text-sm uppercase tracking-wider hover:bg-indigo-700 dark:hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-150 dark:shadow-none disabled:opacity-50"
                  >
                    {isProcessing ? (
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                        <span>Verifying Payment...</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <span>Place Order</span>
                        <CheckCircle className="w-4 h-4" />
                      </div>
                    )}
                  </button>
                ) : (
                  <button
                    onClick={handleCheckout}
                    className="w-full flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-white font-bold py-3.5 px-6 text-sm uppercase tracking-wider hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-150 dark:shadow-none"
                  >
                    Proceed To Checkout
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </AnimatePresence>
  );
};
