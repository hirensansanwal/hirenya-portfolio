import { useEffect, useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { motionRef } from '../hooks/useMotionEngine';

interface MagneticProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Dual-layer magnetic wrapper: outer container shifts at `strength` px while
 * inner `.magnetic-inner` shifts at 55% for subtle tactile parallax depth.
 */
export function Magnetic({ children, strength = 14, className = '' }: MagneticProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    if (motionRef.current.reducedMotion || !window.matchMedia('(pointer: fine)').matches) {
      return;
    }

    const ox = gsap.quickTo(outer, 'x', { duration: 0.4, ease: 'power3.out' });
    const oy = gsap.quickTo(outer, 'y', { duration: 0.4, ease: 'power3.out' });
    const ix = gsap.quickTo(inner, 'x', { duration: 0.35, ease: 'power3.out' });
    const iy = gsap.quickTo(inner, 'y', { duration: 0.35, ease: 'power3.out' });

    const onMove = (e: PointerEvent) => {
      const rect = outer.getBoundingClientRect();
      const nx = (e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width / 2);
      const ny = (e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height / 2);
      ox(nx * strength);
      oy(ny * strength);
      ix(nx * strength * 0.55);
      iy(ny * strength * 0.55);
    };

    const onLeave = () => {
      ox(0);
      oy(0);
      ix(0);
      iy(0);
    };

    outer.addEventListener('pointermove', onMove);
    outer.addEventListener('pointerleave', onLeave);
    return () => {
      outer.removeEventListener('pointermove', onMove);
      outer.removeEventListener('pointerleave', onLeave);
    };
  }, [strength]);

  return (
    <div ref={outerRef} className={`inline-block will-change-transform ${className}`}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
