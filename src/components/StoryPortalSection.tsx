import { ArrowRight } from 'lucide-react';
import { OWNER } from '../data/portfolio';
import { setPortalHover } from '../hooks/useMotionEngine';
import { Magnetic } from './Magnetic';

interface StoryPortalSectionProps {
  onNavigateStory: () => void;
}

/**
 * Curved return from Warm Gallery Bone back to Obsidian Night,
 * opening into the dedicated Story Mode (#/about).
 */
export function StoryPortalSection({ onNavigateStory }: StoryPortalSectionProps) {
  return (
    <section
      id="story-portal"
      className="relative z-10 bg-[#08080A] text-[#F2EFE9]"
    >
      {/* Curved Top Obsidian Return Skirt */}
      <div className="pointer-events-none bg-[#F1EFEA]">
        <svg
          viewBox="0 0 1440 100"
          preserveAspectRatio="none"
          className="block h-16 w-full fill-[#08080A] sm:h-24"
        >
          <path d="M0,100 L1440,100 L1440,100 Q720,0 0,100 Z" />
        </svg>
      </div>

      <div className="mx-auto max-w-[1440px] px-6 py-28 sm:px-10 sm:py-36 lg:px-16">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
              03 · THE STORY MODE
            </p>
            <h2 className="mt-5 font-display text-[clamp(2.5rem,6vw,5.4rem)] font-medium leading-[0.94] tracking-[-0.03em]">
              {OWNER.storyTagline}{' '}
              <span className="font-serif-editorial font-normal italic text-[#F2EFE9]/80">
                Inspect how it moves.
              </span>
            </h2>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#9B978E] sm:text-lg">
              Step into the dedicated full-bleed Story Mode: a pinned horizontal journey from 3D
              composition to shader math, plus three borderless slow-motion physics and Transformer
              experiments you can drag live.
            </p>
          </div>

          <div className="flex lg:col-span-4 lg:justify-end">
            <Magnetic strength={22}>
              <button
                type="button"
                onClick={onNavigateStory}
                onMouseEnter={() => setPortalHover(true)}
                onMouseLeave={() => setPortalHover(false)}
                onFocus={() => setPortalHover(true)}
                onBlur={() => setPortalHover(false)}
                className="group relative inline-flex h-44 w-44 flex-col items-center justify-center rounded-full border border-white/25 bg-[#0F0F12]/70 text-center transition-colors duration-300 hover:border-[#FF4D1C] hover:bg-[#FF4D1C] hover:text-[#08080A] sm:h-52 sm:w-52"
              >
                <span className="font-mono-tech text-[10px] uppercase tracking-[0.22em] opacity-75">
                  #/about
                </span>
                <span className="mt-2 font-display text-lg font-medium tracking-tight">
                  Enter the Story
                </span>
                <ArrowRight
                  className="mt-3 h-5 w-5 transition-transform duration-300 group-hover:translate-x-1.5"
                  aria-hidden="true"
                />
              </button>
            </Magnetic>
          </div>
        </div>
      </div>
    </section>
  );
}
