import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { OWNER } from '../data/portfolio';
import { motionRef, scrollToTarget } from '../hooks/useMotionEngine';
import { Magnetic } from './Magnetic';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroSectionProps {
  onNavigateStory: () => void;
}

function formatISTTime(): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(new Date());
  } catch {
    return '--:--:--';
  }
}

export function HeroSection({ onNavigateStory }: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [istTime, setIstTime] = useState<string>(() => formatISTTime());

  useEffect(() => {
    const id = window.setInterval(() => setIstTime(formatISTTime()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useGSAP(
    () => {
      if (motionRef.current.reducedMotion) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
      tl.from('[data-hero-line]', {
        yPercent: 112,
        rotate: 1.4,
        duration: 0.85,
        stagger: 0.1,
        delay: 0.15,
      }).from(
        '[data-hero-meta]',
        {
          y: 16,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
        },
        '-=0.45'
      );

      gsap.to(contentRef.current, {
        yPercent: -14,
        opacity: 0.18,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="hero"
      ref={sectionRef}
      className="relative flex min-h-[100svh] flex-col justify-between px-6 pt-28 pb-8 text-[#F2EFE9] sm:px-10 sm:pt-32 sm:pb-10"
    >
      {/* Registration Crosshairs */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-20 font-mono-tech text-xs text-white/25 sm:left-10"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-20 font-mono-tech text-xs text-white/25 sm:right-10"
      >
        +
      </span>

      <div ref={contentRef} className="my-auto max-w-6xl will-change-transform">
        <p
          data-hero-meta
          className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#A8A49B]"
        >
          {OWNER.university} · {OWNER.institute}
        </p>

        <h1 className="mt-5 font-display text-[clamp(3.3rem,10.5vw,9.6rem)] font-semibold leading-[0.88] tracking-[-0.045em] text-[#F2EFE9]">
          <span className="mask-line block">
            <span data-hero-line className="inline-block">
              HIRENYA
            </span>
          </span>
          <span className="mask-line block">
            <span data-hero-line className="inline-block">
              SANSANWAL
            </span>
          </span>
        </h1>

        <div
          data-hero-meta
          className="mt-7 flex flex-col gap-6 sm:mt-10 sm:flex-row sm:items-end sm:justify-between"
        >
          <p className="max-w-lg text-base leading-relaxed text-[#D0CCC3] sm:text-xl">
            CS &amp; AI Engineer crafting{' '}
            <span className="font-serif-editorial text-2xl italic text-[#F2EFE9] sm:text-[1.65rem]">
              real-time shaders, tactile motion,
            </span>{' '}
            and transparent intelligence.
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <Magnetic strength={14}>
              <button
                type="button"
                onClick={() => scrollToTarget('work')}
                className="group inline-flex items-center gap-2.5 border border-[#F2EFE9] bg-[#F2EFE9] px-5 py-3 font-mono-tech text-[11px] font-medium uppercase tracking-[0.15em] text-[#08080A] transition-colors hover:border-[#FF4D1C] hover:bg-[#FF4D1C] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D1C]"
              >
                <span>Explore Work</span>
                <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
              </button>
            </Magnetic>

            <Magnetic strength={10}>
              <button
                type="button"
                onClick={onNavigateStory}
                className="inline-flex items-center gap-2 border border-white/25 bg-[#08080A]/60 px-5 py-3 font-mono-tech text-[11px] uppercase tracking-[0.15em] text-[#F2EFE9] backdrop-blur-sm transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D1C]"
              >
                <span>Read the Story</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </Magnetic>
          </div>
        </div>
      </div>

      {/* Bottom 4-Corner Telemetry Rail */}
      <div
        data-hero-meta
        className="flex flex-wrap items-center justify-between gap-4 border-t border-white/14 pt-4 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#A8A49B] tabular-nums-tech"
      >
        <div className="flex items-center gap-3">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF4D1C] opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-[#FF4D1C]" />
          </span>
          <span className="text-[#F2EFE9]">OPEN FOR ROLES &amp; COLLABS</span>
          <span className="hidden text-white/30 sm:inline">/</span>
          <span className="hidden sm:inline">DELHI, IN · {istTime} IST</span>
        </div>

        <button
          type="button"
          onClick={() => scrollToTarget('manifesto')}
          className="inline-flex items-center gap-2 text-[#A8A49B] transition-colors hover:text-[#F2EFE9]"
        >
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown className="h-3 w-3 text-[#FF4D1C]" />
        </button>
      </div>
    </section>
  );
}
