import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { Sparkles, Trophy, Gift, RefreshCw, X, HelpCircle, Check, Copy, Flame } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface RewardSegment {
  text: string;
  color: string;
  coupon: string;
  desc: string;
}

export const LuckyRewards: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { addToast } = useApp();
  const [activeTab, setActiveTab] = useState<'spin' | 'scratch'>('spin');
  const [copied, setCopied] = useState(false);

  // --- SPIN WHEEL STATES ---
  const [isSpinning, setIsSpinning] = useState(false);
  const [spinResult, setSpinResult] = useState<RewardSegment | null>(null);
  const [wheelRotation, setWheelRotation] = useState(0);

  // --- SCRATCH CARD STATES ---
  const [isScratched, setIsScratched] = useState(false);
  const [scratchProgress, setScratchProgress] = useState(0);
  const [scratchRevealedCoupon, setScratchRevealedCoupon] = useState('SCRATCH25');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawing = useRef(false);

  const segments: RewardSegment[] = [
    { text: '10% OFF', color: '#4f46e5', coupon: 'SAVE10', desc: '10% Discount on everything!' },
    { text: 'FREE SHIP', color: '#10b981', coupon: 'FREE_SHIP', desc: 'Zero delivery fee / ফ্রি ডেলিভারি' },
    { text: '15% OFF', color: '#f59e0b', coupon: 'EID15', desc: '15% Off Special Festival Deal' },
    { text: 'TRY AGAIN', color: '#6b7280', coupon: '', desc: 'No luck this time, try scratching instead!' },
    { text: '20% OFF', color: '#ec4899', coupon: 'TREND20', desc: 'Premium 20% discount applied!' },
    { text: '60% MEGA', color: '#ef4444', coupon: 'MEGA60', desc: 'MEGA 60% OFF Promotional Deal!' },
    { text: '5% OFF', color: '#8b5cf6', coupon: 'GET5', desc: 'Quick 5% extra discount' },
    { text: '30% LUCKY', color: '#06b6d4', coupon: 'LUCKY30', desc: 'Super lucky 30% Off voucher won!' },
  ];

  // Initialize Scratch Card Canvas
  useEffect(() => {
    if (activeTab === 'scratch' && isOpen) {
      initScratchCanvas();
    }
  }, [activeTab, isOpen]);

  const initScratchCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset scratch state
    setIsScratched(false);
    setScratchProgress(0);

    // High resolution scratch paint
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#cbd5e1'; // Silver gray color
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Add silver noise particles & text overlay for high-end look
    ctx.fillStyle = '#94a3b8';
    for (let i = 0; i < 500; i++) {
      ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2);
    }

    ctx.fillStyle = '#475569';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCRATCH TO REVEAL 🎁', canvas.width / 2, canvas.height / 2 - 5);
    ctx.font = '9px sans-serif';
    ctx.fillText('এখানে স্ক্র্যাচ করুন', canvas.width / 2, canvas.height / 2 + 12);

    // Pre-select a randomized high discount coupon for scratch card
    const coupons = ['SCRATCH25', 'MEGA60', 'FREE_SHIP', 'EID15', 'LUCKY30'];
    const chosen = coupons[Math.floor(Math.random() * coupons.length)];
    setScratchRevealedCoupon(chosen);
  };

  // Handle Lucky Spin Trigger
  const handleSpin = () => {
    if (isSpinning) return;

    setIsSpinning(true);
    setSpinResult(null);

    // Pick a randomized winning segment (excluding 'TRY AGAIN' sometimes for better user retention!)
    let winningIndex = Math.floor(Math.random() * segments.length);
    if (segments[winningIndex].text === 'TRY AGAIN' && Math.random() < 0.7) {
      winningIndex = (winningIndex + 1) % segments.length; // Re-roll to win!
    }

    const degreesPerSegment = 360 / segments.length;
    // Calculate final rotation to center the winning segment at top marker (270 degrees adjustment)
    const segmentCenterDeg = (winningIndex * degreesPerSegment) + (degreesPerSegment / 2);
    const extraSpins = 5 * 360; // Spin 5 times
    const targetRotation = extraSpins + (360 - segmentCenterDeg) + 270;

    setWheelRotation(targetRotation);

    setTimeout(() => {
      setIsSpinning(false);
      const won = segments[winningIndex];
      setSpinResult(won);
      
      if (won.coupon) {
        addToast(`Congratulations! You won the coupon: ${won.coupon}`, 'success');
      } else {
        addToast('Aww! Try scratching cards instead to win guaranteed prizes!', 'info');
      }
    }, 4000); // 4-second spin animation
  };

  // Reset Spin Wheel Game
  const resetSpin = () => {
    setWheelRotation(0);
    setSpinResult(null);
  };

  // Canvas Scratching Mechanisms
  const getMousePos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    
    // Check if touch event or mouse event
    if ('touches' in e) {
      if (e.touches.length === 0) return { x: 0, y: 0 };
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }
  };

  const scratch = (x: number, y: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();

    // Throttle calculation of scratch progress to save performance
    if (Math.random() < 0.15) {
      checkScratchPercentage();
    }
  };

  const checkScratchPercentage = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imgData.data;
    let transparentCount = 0;

    for (let i = 3; i < pixels.length; i += 4) {
      if (pixels[i] === 0) transparentCount++;
    }

    const percentage = (transparentCount / (canvas.width * canvas.height)) * 100;
    setScratchProgress(Math.round(percentage));

    if (percentage > 45 && !isScratched) {
      setIsScratched(true);
      // Auto clear remaining silver overlay
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      addToast(`Super Scratch! You unlocked coupon: ${scratchRevealedCoupon}`, 'success');
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    isDrawing.current = true;
    const pos = getMousePos(e);
    scratch(pos.x, pos.y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing.current || isScratched) return;
    const pos = getMousePos(e);
    scratch(pos.x, pos.y);
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
  };

  const copyToClipboard = (code: string) => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    addToast(`Coupon Code "${code}" copied! Paste at checkout.`, 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-55 flex items-center justify-center p-4 overflow-hidden">
        {/* Cinematic Backdrop blur */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-zinc-950/80 backdrop-blur-md"
        />

        {/* Modal Main Box */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 30 }}
          className="relative w-full max-w-md bg-white dark:bg-zinc-900 rounded-3xl border border-gray-150 dark:border-zinc-800 shadow-2xl p-6 overflow-hidden z-10"
        >
          {/* Top Decorative Lights */}
          <div className="absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-48 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

          {/* Modal Header */}
          <div className="flex justify-between items-center pb-3 border-b border-gray-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
                <Trophy className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white">
                  Lucky Rewards Zone / পুরস্কার মেলা
                </h3>
                <p className="text-[10px] text-zinc-400 font-bold">Spin or scratch to win discount coupon codes!</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-gray-50 hover:bg-gray-100 text-zinc-500 dark:bg-zinc-850 dark:hover:bg-zinc-800 dark:text-zinc-400 hover:text-zinc-900"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Game Selection Tabs */}
          <div className="grid grid-cols-2 gap-2 mt-4 bg-gray-50 dark:bg-zinc-950/50 p-1 rounded-2xl border border-gray-100 dark:border-zinc-850">
            <button
              onClick={() => setActiveTab('spin')}
              className={`py-2 px-3 rounded-xl font-bold text-2xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'spin'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-md border border-gray-100 dark:border-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              🎡 Spin Wheel / চাকা ঘুরান
            </button>
            <button
              onClick={() => setActiveTab('scratch')}
              className={`py-2 px-3 rounded-xl font-bold text-2xs uppercase tracking-wide transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'scratch'
                  ? 'bg-white dark:bg-zinc-900 text-indigo-600 dark:text-indigo-400 shadow-md border border-gray-100 dark:border-zinc-800'
                  : 'text-zinc-500 hover:text-zinc-900'
              }`}
            >
              🎁 Scratch Card / স্ক্র্যাচ কার্ড
            </button>
          </div>

          {/* GAME PANELS */}
          <div className="py-6 flex flex-col items-center justify-center min-h-[300px]">
            {activeTab === 'spin' ? (
              /* --- TAB 1: LUCKY SPIN WHEEL --- */
              <div className="flex flex-col items-center space-y-6 w-full">
                {/* SVG SPIN WHEEL CANVAS */}
                <div className="relative w-56 h-56 flex items-center justify-center select-none">
                  {/* Outer Glowing boundary frame */}
                  <div className="absolute inset-0 rounded-full border-4 border-zinc-900 dark:border-zinc-700 bg-zinc-950/5 shadow-lg flex items-center justify-center">
                    {/* Small light bulbs around the wheel */}
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping" />
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping delay-200" />
                    <div className="absolute left-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping delay-75" />
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping delay-150" />
                  </div>

                  {/* Top Pointer Indicator Arrow */}
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 z-20 w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-t-[18px] border-t-rose-600 drop-shadow-md" />

                  {/* Wheel container rotates dynamically with CSS */}
                  <div
                    style={{
                      transform: `rotate(${wheelRotation}deg)`,
                      transition: isSpinning ? 'transform 4.0s cubic-bezier(0.1, 0.8, 0.1, 1)' : 'none',
                    }}
                    className="w-48 h-48 rounded-full overflow-hidden shadow-inner relative border-2 border-zinc-950/80"
                  >
                    {/* Generate SVG wedges for segment details */}
                    <svg viewBox="0 0 100 100" className="w-full h-full">
                      {segments.map((seg, idx) => {
                        const startAngle = (idx * 360) / segments.length;
                        const endAngle = ((idx + 1) * 360) / segments.length;
                        
                        // Path calculations for wedge segments
                        const rad = Math.PI / 180;
                        const x1 = 50 + 50 * Math.cos(startAngle * rad);
                        const y1 = 50 + 50 * Math.sin(startAngle * rad);
                        const x2 = 50 + 50 * Math.cos(endAngle * rad);
                        const y2 = 50 + 50 * Math.sin(endAngle * rad);

                        // Rotation of text wedge
                        const textAngle = startAngle + (180 / segments.length);

                        return (
                          <g key={idx}>
                            <path
                              d={`M 50 50 L ${x1} ${y1} A 50 50 0 0 1 ${x2} ${y2} Z`}
                              fill={seg.color}
                              stroke="rgba(0,0,0,0.15)"
                              strokeWidth="0.5"
                            />
                            {/* Text curved path */}
                            <text
                              x="50"
                              y="16"
                              transform={`rotate(${textAngle + 90} 50 50)`}
                              fill="white"
                              fontSize="5.5"
                              fontWeight="900"
                              textAnchor="middle"
                            >
                              {seg.text}
                            </text>
                          </g>
                        );
                      })}
                      {/* Inner gold center cap pin */}
                      <circle cx="50" cy="50" r="8" fill="#f59e0b" stroke="#ffffff" strokeWidth="1.5" />
                    </svg>
                  </div>
                </div>

                {/* Spin CTA Trigger */}
                <div className="w-full flex flex-col items-center gap-2">
                  <button
                    onClick={handleSpin}
                    disabled={isSpinning}
                    className={`w-full max-w-xs py-3 px-6 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest transition-all shadow-md active:scale-95 flex items-center justify-center gap-2 border-b-4 border-indigo-800 disabled:opacity-50 disabled:pointer-events-none`}
                  >
                    <RefreshCw className={`w-4 h-4 ${isSpinning ? 'animate-spin' : ''}`} />
                    {isSpinning ? 'SPINNING WHEEL... / ঘুরছে' : 'SPIN NOW! / চাকা ঘুরান'}
                  </button>

                  <button
                    onClick={resetSpin}
                    className="text-4xs text-zinc-400 font-extrabold uppercase hover:text-zinc-600 tracking-wider"
                  >
                    Reset Position / রিসেট করুন
                  </button>
                </div>

                {/* Win Overlay results */}
                <AnimatePresence>
                  {spinResult && (
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="w-full bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/40 p-4 rounded-2xl flex flex-col items-center text-center space-y-2 relative"
                    >
                      <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-white font-black text-4xs uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-sm flex items-center gap-1">
                        <Gift className="w-3 h-3 animate-bounce" /> Unlocked Prize!
                      </div>
                      
                      <p className="text-2xs font-bold text-zinc-500 dark:text-zinc-400 pt-1">
                        Congratulations! You landed on:
                      </p>
                      
                      <h4 className="text-base font-black text-amber-600 dark:text-amber-400 font-mono uppercase">
                        {spinResult.text} Segment
                      </h4>

                      {spinResult.coupon ? (
                        <div className="space-y-2 w-full pt-1">
                          <p className="text-[10px] text-zinc-600 dark:text-zinc-400 font-semibold">{spinResult.desc}</p>
                          <div className="flex items-center justify-between gap-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-2 rounded-xl">
                            <span className="font-mono text-xs font-black text-indigo-600 dark:text-indigo-400 select-all tracking-wider">
                              {spinResult.coupon}
                            </span>
                            <button
                              onClick={() => copyToClipboard(spinResult.coupon)}
                              className="px-2.5 py-1 text-3xs font-black uppercase text-zinc-700 bg-gray-50 hover:bg-gray-100 rounded-lg border border-gray-150 inline-flex items-center gap-1 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700"
                            >
                              {copied ? <Check className="w-3 h-3 text-emerald-500" /> : <Copy className="w-3 h-3" />}
                              {copied ? 'Copied' : 'Copy'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-3xs text-zinc-400 font-bold">No Coupon won. Try spinning again or try scratching!</p>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* --- TAB 2: INTERACTIVE SCRATCH CARD --- */
              <div className="flex flex-col items-center space-y-6 w-full">
                <span className="text-4xs font-black uppercase tracking-widest text-zinc-400 text-center">
                  Hold mouse or touch and swipe to scratch!
                </span>

                {/* SCRATCH CONTAINER CARD */}
                <div className="relative w-64 h-36 bg-zinc-950 rounded-2xl overflow-hidden border border-zinc-800 flex flex-col justify-center items-center shadow-md">
                  {/* Secret details printed underneath the scratch paint */}
                  <div className="absolute inset-0 flex flex-col justify-center items-center p-4 text-center select-none bg-gradient-to-br from-zinc-900 to-indigo-950">
                    <div className="text-[10px] font-black tracking-widest text-indigo-400 uppercase mb-1">
                      GUARANTEED SCRATCH PRIZE!
                    </div>
                    <p className="text-[9px] text-zinc-400 font-semibold mb-2">Use this code at checkout to claim discount:</p>
                    <span className="font-mono text-lg font-black text-amber-300 tracking-wider select-all animate-pulse bg-white/5 px-3 py-1 rounded-xl border border-white/10">
                      {scratchRevealedCoupon}
                    </span>
                    <span className="text-[8px] text-emerald-400 font-bold block mt-1">
                      {scratchRevealedCoupon === 'FREE_SHIP' ? '100% Free Shipping!' : 'Flat 25% Off Storewide!'}
                    </span>
                  </div>

                  {/* Interactive Scratch Painting Canvas */}
                  <canvas
                    ref={canvasRef}
                    width={256}
                    height={144}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleMouseDown}
                    onTouchMove={handleMouseMove}
                    onTouchEnd={handleMouseUp}
                    className="absolute inset-0 cursor-crosshair touch-none"
                  />
                </div>

                {/* Progress bar / revealing status */}
                <div className="w-full max-w-xs space-y-1.5">
                  <div className="flex justify-between text-4xs font-black uppercase text-zinc-400 dark:text-zinc-600">
                    <span>Scratch Cleared</span>
                    <span>{scratchProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 rounded-full overflow-hidden">
                    <div 
                      style={{ width: `${scratchProgress}%` }}
                      className="h-full bg-emerald-500 rounded-full transition-all duration-150"
                    />
                  </div>
                </div>

                {/* Scratch Actions & Claim Voucher */}
                <div className="w-full flex flex-col items-center gap-2">
                  {isScratched ? (
                    <motion.button
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      onClick={() => copyToClipboard(scratchRevealedCoupon)}
                      className="w-full max-w-xs py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5 shadow-md"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Copy Coupon Code / কুপন কপি করুন
                    </motion.button>
                  ) : (
                    <span className="text-3xs text-zinc-400 font-extrabold uppercase">
                      Clear 45% or more to claim the prize!
                    </span>
                  )}

                  <button
                    onClick={initScratchCanvas}
                    className="text-4xs font-black text-zinc-500 uppercase hover:text-zinc-800 dark:hover:text-zinc-300 inline-flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" /> Get New Scratch Card / নতুন কার্ড
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Footer warning info */}
          <div className="border-t border-gray-100 dark:border-zinc-850/60 pt-3 text-center">
            <span className="text-[9px] font-semibold text-zinc-400 block leading-normal">
              * Limit 1 coupon code apply per purchase transaction. Unlocked coupons can be manually typed during checkouts.
            </span>
          </div>

        </motion.div>
      </div>
    </AnimatePresence>
  );
};
