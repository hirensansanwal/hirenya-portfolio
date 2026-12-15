import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { motionRef, useIsLightAct } from '../hooks/useMotionEngine';

interface OpticalCursorProps {
  suppressed?: boolean;
}

export function OpticalCursor({ suppressed = false }: OpticalCursorProps) {
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverInteractive, setHoverInteractive] = useState(false);
  const [visible, setVisible] = useState(false);
  const isLight = useIsLightAct();

  useEffect(() => {
    const fine = window.matchMedia('(pointer: fine)');
    const sync = () => setEnabled(fine.matches && !motionRef.current.reducedMotion);
    sync();
    fine.addEventListener('change', sync);
    return () => fine.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    if (!enabled || suppressed) return;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!ring || !dot) return;

    const rx = gsap.quickTo(ring, 'x', { duration: 0.34, ease: 'power3.out' });
    const ry = gsap.quickTo(ring, 'y', { duration: 0.34, ease: 'power3.out' });
    const dx = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' });
    const dy = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      setVisible(true);
      rx(e.clientX);
      ry(e.clientY);
      dx(e.clientX);
      dy(e.clientY);
    };

    const onOver = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest(
        'a, button, [role="button"], input'
      );
      setHoverInteractive(Boolean(target));
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [enabled, suppressed]);

  if (!enabled || suppressed) return null;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[75] transition-opacity duration-200 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div ref={ringRef} className="fixed left-0 top-0 -ml-3.5 -mt-3.5 h-7 w-7 will-change-transform">
        <div
          className={`h-full w-full rounded-full border transition-transform duration-200 ${
            hoverInteractive
              ? 'scale-150 border-[#FF4D1C]'
              : isLight
                ? 'scale-100 border-[#111113]/35'
                : 'scale-100 border-[#F2EFE9]/35'
          }`}
        />
      </div>
      <div
        ref={dotRef}
        className="fixed left-0 top-0 -ml-0.5 -mt-0.5 h-1 w-1 rounded-full bg-[#FF4D1C] will-change-transform"
      />
    </div>
  );
}
