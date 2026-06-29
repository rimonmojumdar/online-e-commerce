import React, { useState, useEffect } from 'react';
import { Timer, Flame } from 'lucide-react';

export const CountdownTimer: React.FC<{ size?: 'sm' | 'md' }> = ({ size = 'md' }) => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 8,
    minutes: 42,
    seconds: 15,
  });

  useEffect(() => {
    // Generate a consistent end-of-day target relative to the current local date
    const getTargetTime = () => {
      const now = new Date();
      const target = new Date();
      target.setHours(23, 59, 59, 999); // Midnight tonight
      
      // If we are extremely close to midnight, set it to 12 hours from now
      if (target.getTime() - now.getTime() < 600000) {
        target.setTime(now.getTime() + 8 * 60 * 60 * 1000); // 8 hours extension
      }
      return target;
    };

    const target = getTargetTime();

    const interval = setInterval(() => {
      const now = new Date();
      const diff = target.getTime() - now.getTime();

      if (diff <= 0) {
        // Reset countdown
        setTimeLeft({ hours: 23, minutes: 59, seconds: 59 });
      } else {
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft({ hours, minutes, seconds });
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatNumber = (num: number) => num.toString().padStart(2, '0');

  if (size === 'sm') {
    return (
      <div className="flex items-center gap-1.5 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/25 text-rose-500 font-mono text-3xs font-black">
        <Timer className="w-3 h-3 animate-pulse" />
        <span>ENDS: {formatNumber(timeLeft.hours)}h {formatNumber(timeLeft.minutes)}m {formatNumber(timeLeft.seconds)}s</span>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 bg-rose-600 dark:bg-rose-500 text-white rounded-2xl px-4 py-2 border-b-2 border-rose-700 dark:border-rose-600 shadow-md">
      <div className="flex items-center gap-1 shrink-0">
        <Flame className="w-4 h-4 text-amber-300 animate-bounce" />
        <span className="text-3xs font-black uppercase tracking-wider">Flash Sale Ends In / ফুরিয়ে যাওয়ার বাকি:</span>
      </div>
      <div className="flex items-center gap-1 font-mono font-black text-xs md:text-sm">
        <span className="bg-zinc-950/40 text-amber-300 px-2 py-0.5 rounded min-w-[24px] text-center">
          {formatNumber(timeLeft.hours)}
        </span>
        <span className="text-amber-200 animate-pulse">:</span>
        <span className="bg-zinc-950/40 text-amber-300 px-2 py-0.5 rounded min-w-[24px] text-center">
          {formatNumber(timeLeft.minutes)}
        </span>
        <span className="text-amber-200 animate-pulse">:</span>
        <span className="bg-zinc-950/40 text-amber-300 px-2 py-0.5 rounded min-w-[24px] text-center">
          {formatNumber(timeLeft.seconds)}
        </span>
      </div>
    </div>
  );
};
