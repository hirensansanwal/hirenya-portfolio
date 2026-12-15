import type { AppRoute } from '../hooks/useMotionEngine';

export interface CurtainState {
  active: boolean;
  phase: 'idle' | 'entering' | 'hold' | 'exiting';
  targetRoute: AppRoute;
}

interface RouteCurtainProps {
  curtain: CurtainState;
}

/**
 * Curved-skirt full-screen editorial curtain transition inspired by Dennis Snellenberg.
 */
export function RouteCurtain({ curtain }: RouteCurtainProps) {
  const isIdle = !curtain.active && curtain.phase === 'idle';
  const translateY = isIdle
    ? 'translate3d(0, 116%, 0)'
    : curtain.phase === 'entering' || curtain.phase === 'hold'
      ? 'translate3d(0, 0%, 0)'
      : 'translate3d(0, -116%, 0)';

  const label = curtain.targetRoute === 'about' ? 'The Story' : 'Selected Work';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[90] flex items-center justify-center bg-[#08080A] text-[#F2EFE9] will-change-transform"
      style={{
        transform: translateY,
        opacity: isIdle ? 0 : 1,
        transition: isIdle ? 'none' : 'transform 460ms var(--ease-editorial)',
      }}
    >
      {/* Top Curved Skirt */}
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -top-20 left-0 h-20 w-full fill-[#08080A]"
      >
        <path d="M0,100 L1440,100 L1440,80 Q720,0 0,80 Z" />
      </svg>

      {/* Route Title */}
      <div
        className="flex items-center gap-3 font-display text-3xl font-medium tracking-tight transition-all duration-300 sm:text-5xl"
        style={{
          opacity: curtain.phase === 'hold' ? 1 : 0.6,
          transform:
            curtain.phase === 'exiting'
              ? 'translate3d(0, -18px, 0)'
              : 'translate3d(0, 0, 0)',
        }}
      >
        <span className="h-2.5 w-2.5 rounded-full bg-[#FF4D1C]" />
        <span>{label}</span>
      </div>

      {/* Bottom Curved Skirt */}
      <svg
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -bottom-20 left-0 h-20 w-full fill-[#08080A]"
      >
        <path d="M0,0 L1440,0 L1440,20 Q720,100 0,20 Z" />
      </svg>
    </div>
  );
}
