import { useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { motionRef } from '../hooks/useMotionEngine';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STATEMENT_WORDS =
  'I build software that feels physical — uniting real-time GPU shaders, spring-driven interaction, and first-principles AI.'.split(
    ' '
  );

/**
 * Scrubbed per-word opacity illumination section anchored by architectural registration marks.
 */
export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (motionRef.current.reducedMotion) return;

      gsap.from('[data-hairline]', {
        scaleX: 0,
        transformOrigin: 'left center',
        duration: 0.75,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top 85%',
          once: true,
        },
      });

      gsap.fromTo(
        '[data-scrub-word]',
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.06,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 72%',
            end: 'bottom 68%',
            scrub: 0.55,
          },
        }
      );
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="manifesto"
      ref={sectionRef}
      className="relative z-10 px-6 py-28 text-[#F2EFE9] sm:px-10 sm:py-40"
    >
      <div className="mx-auto max-w-6xl">
        <div data-hairline className="h-px w-full bg-white/16" />

        <div className="mt-5 flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
          <span>00 / APPROACH</span>
          <span>+</span>
        </div>

        <div className="mt-14 grid grid-cols-1 gap-10 lg:grid-cols-12">
          <p className="font-display text-3xl font-medium leading-[1.12] tracking-[-0.03em] sm:text-5xl lg:col-span-10 lg:text-[3.65rem]">
            {STATEMENT_WORDS.map((word, idx) => {
              const isAccent = word === 'physical' || word === 'GPU' || word === 'AI.';
              return (
                <span key={`${word}-${idx}`}>
                  <span
                    data-scrub-word
                    className={`inline-block ${
                      isAccent ? 'font-serif-editorial italic text-[#FF4D1C] font-normal' : ''
                    }`}
                  >
                    {word}
                  </span>
                  {idx < STATEMENT_WORDS.length - 1 ? ' ' : ''}
                </span>
              );
            })}
          </p>
        </div>
      </div>
    </section>
  );
}
