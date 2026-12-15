import { useEffect, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { OWNER } from '../data/portfolio';
import { scrollToTarget, useIsLightAct } from '../hooks/useMotionEngine';
import { Magnetic } from './Magnetic';

interface CornerChromeProps {
  onNavigateStory: () => void;
}

/**
 * Minimal 4-corner editorial navigation (no floating glass pills).
 * Polarity flips ink cleanly between Obsidian Dark and Warm Gallery Bone.
 */
export function CornerChrome({ onNavigateStory }: CornerChromeProps) {
  const isLight = useIsLightAct();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  const inkClass = isLight ? 'text-[#111113]' : 'text-[#F2EFE9]';
  const mutedClass = isLight ? 'text-[#57534A] hover:text-[#111113]' : 'text-[#A8A49B] hover:text-[#F2EFE9]';

  const jumpTo = (id: string) => {
    setDrawerOpen(false);
    scrollToTarget(id);
  };

  return (
    <>
      <header
        className={`pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-6 py-6 transition-colors duration-500 sm:px-10 ${inkClass}`}
      >
        <Magnetic strength={8}>
          <button
            type="button"
            onClick={() => jumpTo('hero')}
            className="pointer-events-auto font-display text-sm font-semibold uppercase tracking-[0.12em] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4D1C]"
          >
            {OWNER.shortName}
            <span className="text-[#FF4D1C]">.</span>
          </button>
        </Magnetic>

        <nav
          aria-label="Primary navigation"
          className="pointer-events-auto hidden items-center gap-8 font-mono-tech text-[11px] uppercase tracking-[0.16em] md:flex"
        >
          <button
            type="button"
            onClick={() => jumpTo('work')}
            className={`link-underline py-1 transition-colors ${mutedClass}`}
          >
            01 Work
          </button>
          <button
            type="button"
            onClick={() => jumpTo('capabilities')}
            className={`link-underline py-1 transition-colors ${mutedClass}`}
          >
            02 Practice
          </button>
          <button
            type="button"
            onClick={onNavigateStory}
            className="link-underline inline-flex items-center gap-1 py-1 text-[#FF4D1C]"
          >
            <span>03 Story</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => jumpTo('contact')}
            className={`link-underline py-1 transition-colors ${mutedClass}`}
          >
            04 Contact
          </button>
        </nav>

        {/* Mobile Compact Trigger */}
        <div className="pointer-events-auto flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={onNavigateStory}
            className="inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#FF4D1C]"
          >
            <span>Story</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((v) => !v)}
            className={`inline-flex h-10 w-10 items-center justify-center rounded-full border transition-colors ${
              isLight
                ? 'border-[#111113]/20 bg-[#F1EFEA] text-[#111113]'
                : 'border-white/20 bg-[#08080A] text-[#F2EFE9]'
            }`}
          >
            {drawerOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Fullscreen Editorial Slide Drawer */}
      {drawerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#08080A] px-6 py-8 text-[#F2EFE9] md:hidden"
        >
          <div className="flex items-center justify-between border-b border-white/12 pb-4">
            <span className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#9B978E]">
              Navigation
            </span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="divide-y divide-white/12 border-y border-white/12">
            {[
              ['01', 'Selected Work', () => jumpTo('work')],
              ['02', 'Practice & Capabilities', () => jumpTo('capabilities')],
              [
                '03',
                'The Story of a Builder',
                () => {
                  setDrawerOpen(false);
                  onNavigateStory();
                },
              ],
              ['04', 'Contact', () => jumpTo('contact')],
            ].map(([num, label, action]) => (
              <button
                key={String(num)}
                type="button"
                onClick={action as () => void}
                className="flex w-full items-baseline justify-between py-5 text-left"
              >
                <span className="font-display text-3xl font-medium tracking-tight">
                  {label as string}
                </span>
                <span className="font-mono-tech text-xs text-[#FF4D1C]">{num as string}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between font-mono-tech text-[11px] text-[#9B978E]">
            <span>{OWNER.email}</span>
            <span>IST</span>
          </div>
        </div>
      )}
    </>
  );
}
