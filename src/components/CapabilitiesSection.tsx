import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight } from 'lucide-react';
import { CAPABILITIES, OWNER } from '../data/portfolio';
import { motionRef, setLightAct } from '../hooks/useMotionEngine';
import { Magnetic } from './Magnetic';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface CapabilitiesSectionProps {
  onNavigateStory: () => void;
}

const MARQUEE_ITEMS = [
  'WEBGL2',
  'GLSL ES 3.00',
  'SIGNED DISTANCE FIELDS',
  'GSAP SCROLLTRIGGER',
  'LENIS INERTIA',
  'SECOND-ORDER SPRINGS',
  'TRANSFORMER ATTENTION',
  'TYPESCRIPT',
  'REACT 19',
];

/**
 * Act III Light-Mode Exhibition Section:
 * Warm Gallery Bone (#F1EFEA) curtain, velocity-reactive marquee,
 * de-boxed 3-column hairline grid, and academic grounding.
 */
export function CapabilitiesSection({ onNavigateStory }: CapabilitiesSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;

      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top 50%',
        end: 'bottom 50%',
        onEnter: () => setLightAct(true),
        onEnterBack: () => setLightAct(true),
        onLeave: () => setLightAct(false),
        onLeaveBack: () => setLightAct(false),
      });

      gsap.fromTo(
        '.cap-col',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '.cap-grid',
            start: 'top 80%',
            once: true,
          },
        }
      );

      // Velocity-coupled horizontal marquee offset
      let xPercent = 0;
      const tick = () => {
        if (!trackRef.current || motionRef.current.reducedMotion) return;
        const velBoost = Math.min(Math.abs(motionRef.current.smoothVelocity) * 0.00018, 0.25);
        xPercent -= 0.032 + velBoost;
        if (xPercent <= -50) xPercent = 0;
        gsap.set(trackRef.current, { xPercent });
      };
      gsap.ticker.add(tick);

      return () => {
        gsap.ticker.remove(tick);
      };
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative z-10 bg-[#F1EFEA] text-[#111113]"
    >
      {/* Curved Top Gallery Bone Divider */}
      <div className="pointer-events-none -mt-16 h-16 w-full overflow-hidden sm:-mt-24 sm:h-24">
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="h-full w-full fill-[#F1EFEA]"
        >
          <path d="M0,100 L1440,100 L1440,100 Q720,0 0,100 Z" />
        </svg>
      </div>

      {/* Velocity-Reactive Marquee Band */}
      <div className="overflow-hidden border-y border-[#111113]/15 py-5">
        <div
          ref={trackRef}
          className="flex w-max items-center gap-8 whitespace-nowrap will-change-transform"
        >
          {[0, 1].map((dup) => (
            <div key={dup} className="flex items-center gap-8" aria-hidden={dup === 1}>
              {MARQUEE_ITEMS.map((item) => (
                <div key={`${dup}-${item}`} className="flex items-center gap-8">
                  <span className="font-mono-tech text-xs uppercase tracking-[0.22em] text-[#111113]/85">
                    {item}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D1C]" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Header + 3-Column De-Boxed Hairline Capabilities */}
      <div className="mx-auto max-w-[1440px] px-6 py-24 sm:px-10 sm:py-32 lg:px-16">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-[#111113]/15 pb-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
              02 · CAPABILITIES & STACK
            </p>
            <h2 className="mt-4 font-display text-[clamp(2.3rem,5vw,4.5rem)] font-medium leading-[0.96] tracking-[-0.03em]">
              Crafted from shaders up to{' '}
              <span className="font-serif-editorial font-normal italic text-[#111113]/75">
                human motion.
              </span>
            </h2>
          </div>
          <p className="text-base leading-relaxed text-[#111113]/75 lg:col-span-5">
            No generic widget wrappers, no opaque frameworks hiding the math. Every visual instrument
            is engineered from first principles for frame pacing and tactile clarity.
          </p>
        </div>

        {/* Hairline 3-Column Pillars */}
        <div className="cap-grid grid grid-cols-1 divide-y divide-[#111113]/15 border-b border-[#111113]/15 md:grid-cols-3 md:divide-x md:divide-y-0">
          {CAPABILITIES.map((cap, idx) => (
            <div
              key={cap.index}
              className={`cap-col py-10 md:py-12 ${
                idx === 0 ? 'md:pr-10' : idx === 1 ? 'md:px-10' : 'md:pl-10'
              }`}
            >
              <span className="font-mono-tech text-xs text-[#FF4D1C] tabular-nums-tech">
                /{cap.index}
              </span>
              <h3 className="mt-5 font-display text-2xl font-medium tracking-tight text-[#111113]">
                {cap.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#111113]/75">{cap.summary}</p>
              <ul className="mt-7 space-y-2 border-t border-[#111113]/12 pt-5">
                {cap.details.map((item) => (
                  <li
                    key={item}
                    className="flex items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.12em] text-[#111113]/85"
                  >
                    <span>{item}</span>
                    <span className="text-[#FF4D1C]" aria-hidden="true">
                      +
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Authentic Academic Ledger + Story Mode Callout */}
        <div className="mt-16 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#111113]/60">
              ACADEMIC GROUNDING
            </p>
            <p className="mt-2 font-display text-xl font-medium text-[#111113] sm:text-2xl">
              {OWNER.university} · {OWNER.institute}
            </p>
            <p className="mt-1 text-sm text-[#111113]/70">{OWNER.degree}</p>
          </div>

          <Magnetic strength={16}>
            <button
              type="button"
              onClick={onNavigateStory}
              className="group inline-flex items-center gap-3 rounded-full bg-[#111113] px-7 py-4 font-mono-tech text-xs uppercase tracking-[0.18em] text-[#F1EFEA] transition-colors hover:bg-[#FF4D1C] hover:text-[#08080A]"
            >
              <span>Explore the Story</span>
              <ArrowUpRight
                className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
