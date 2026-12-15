import { useEffect, useState } from 'react';
import { motionRef } from '../hooks/useMotionEngine';

interface PreloaderProps {
  onComplete: () => void;
}

/**
 * Brief 0.85s condensed numeric preloader lifting cleanly with a curved SVG skirt.
 */
export function Preloader({ onComplete }: PreloaderProps) {
  const [count, setCount] = useState(0);
  const [lifting, setLifting] = useState(false);

  useEffect(() => {
    if (motionRef.current.reducedMotion) {
      onComplete();
      return;
    }

    const start = performance.now();
    const duration = 680;
    let rafId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, Math.max(0, (now - start) / duration));
      const eased = 1 - Math.pow(1 - p, 3);
      setCount(Math.round(eased * 100));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setLifting(true);
        window.setTimeout(onComplete, 480);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [onComplete]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[95] flex flex-col justify-between bg-[#08080A] px-6 py-8 text-[#F2EFE9] will-change-transform sm:px-12 sm:py-10"
      style={{
        transform: lifting ? 'translate3d(0, -112%, 0)' : 'translate3d(0, 0%, 0)',
        transition: 'transform 460ms var(--ease-editorial)',
      }}
    >
      <div className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#9B978E]">
        <span>HIRENYA SANSANWAL</span>
        <span>PORTFOLIO · 2026</span>
      </div>

      <div className="flex items-baseline justify-between">
        <span className="font-display text-6xl font-semibold tracking-tight tabular-nums-tech sm:text-8xl">
          {String(count).padStart(3, '0')}
        </span>
        <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF4D1C]">
          INITIALIZING SHADERS
        </span>
      </div>

      {/* Curved Bottom SVG Skirt */}
      <svg
        viewBox="0 0 1440 120"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-24 left-0 h-24 w-full fill-[#08080A]"
      >
        <path d="M0,0 L1440,0 L1440,20 Q720,120 0,20 Z" />
      </svg>
    </div>
  );
}
