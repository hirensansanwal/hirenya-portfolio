import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowLeft, ArrowUpRight, Layers, Volume2, VolumeX, X } from 'lucide-react';
import {
  JOURNEY_PANELS,
  OWNER,
  PROJECTS,
  PROOF_LEDGER,
  STORY_CHAPTERS,
  type ProjectItem,
} from '../../data/portfolio';
import {
  scrollToTarget,
  setStoryChapter,
  setStoryHoverChapter,
  useStoryChapter,
} from '../../hooks/useMotionEngine';
import { storyAudio } from '../../utils/ambientAudio';
import { Magnetic } from '../Magnetic';
import type { StageTab } from '../ProjectStage';
import { FullBleedCraftStage } from './FullBleedCraftStage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface AboutPageProps {
  onReturnHome: () => void;
  onOpenProject: (project: ProjectItem, tab: StageTab) => void;
}

/**
 * Full-bleed editorial Story Mode (#/about):
 * 4-corner Story HUD, right-edge chapter scrubber, GSAP desktop pinned horizontal cinema,
 * live slow-motion craft stage, and proof-of-craft ledger.
 */
export function AboutPage({ onReturnHome, onOpenProject }: AboutPageProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const horizontalWrapRef = useRef<HTMLDivElement>(null);
  const horizontalTrackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);

  const activeChapter = useStoryChapter();
  const [chaptersOpen, setChaptersOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(() => storyAudio.isEnabled());

  useEffect(() => {
    if (!chaptersOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setChaptersOpen(false);
        setStoryHoverChapter(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [chaptersOpen]);

  const handleToggleSound = () => {
    const next = storyAudio.toggle();
    setSoundEnabled(next);
  };

  useGSAP(
    () => {
      // Chapter ScrollTriggers (00..04)
      STORY_CHAPTERS.forEach((ch, idx) => {
        const el = document.getElementById(ch.id);
        if (!el) return;
        ScrollTrigger.create({
          trigger: el,
          start: 'top 45%',
          end: 'bottom 45%',
          onEnter: () => {
            setStoryChapter(idx);
            if (storyAudio.isEnabled()) storyAudio.playChapterChime(idx);
          },
          onEnterBack: () => {
            setStoryChapter(idx);
          },
        });
      });

      // Ch 01 Pinned Horizontal Cinema on Desktop (>= 1024px)
      const mm = gsap.matchMedia();
      mm.add('(min-width: 1024px) and (prefers-reduced-motion: no-preference)', () => {
        const wrap = horizontalWrapRef.current;
        const track = horizontalTrackRef.current;
        if (!wrap || !track) return;

        const panelsCount = JOURNEY_PANELS.length;
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: wrap,
            start: 'top top',
            end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerHeight * 2.4)}`,
            pin: true,
            scrub: 1,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(
          track,
          {
            xPercent: -((panelsCount - 1) * 100) / panelsCount,
            ease: 'none',
          },
          0
        );

        if (progressBarRef.current) {
          tl.fromTo(
            progressBarRef.current,
            { scaleX: 0 },
            { scaleX: 1, ease: 'none' },
            0
          );
        }
      });

      // Ch 03 Proof Ledger horizontal clip-path wipe reveals
      gsap.fromTo(
        '.proof-row',
        { clipPath: 'inset(0 100% 0 0)', opacity: 0.2 },
        {
          clipPath: 'inset(0 0% 0 0)',
          opacity: 1,
          duration: 0.75,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: '#story-03',
            start: 'top 72%',
            once: true,
          },
        }
      );

      return () => {
        mm.revert();
        setStoryHoverChapter(null);
        setStoryChapter(0);
      };
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} className="relative z-10 min-h-screen text-[#F2EFE9]">
      {/* Fixed 4-Corner Story HUD */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="pointer-events-auto">
          <Magnetic strength={12}>
            <button
              type="button"
              onClick={onReturnHome}
              className="inline-flex items-center gap-2 border border-white/20 bg-[#08080A]/80 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F2EFE9] backdrop-blur-md transition-colors hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Index
            </button>
          </Magnetic>
        </div>

        <div className="pointer-events-auto flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#08080A]/80 px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F2EFE9]/85 backdrop-blur-md transition-colors hover:border-white/45"
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#FF4D1C]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{soundEnabled ? 'Audio On' : 'Audio'}</span>
          </button>

          <button
            type="button"
            onClick={() => setChaptersOpen(true)}
            className="inline-flex items-center gap-2 border border-white/20 bg-[#08080A]/80 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F2EFE9] backdrop-blur-md transition-colors hover:border-[#FF4D1C]"
          >
            <Layers className="h-3.5 w-3.5 text-[#FF4D1C]" aria-hidden="true" />
            Chapters ({STORY_CHAPTERS[activeChapter]?.index ?? '00'})
          </button>
        </div>
      </header>

      {/* Right-Edge Vertical Chapter Tick Scrubber */}
      <nav
        aria-label="Story chapters"
        className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex"
      >
        {STORY_CHAPTERS.map((ch, idx) => {
          const active = idx === activeChapter;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => scrollToTarget(ch.id)}
              onMouseEnter={() => setStoryHoverChapter(idx)}
              onMouseLeave={() => setStoryHoverChapter(null)}
              className="group flex items-center gap-3 py-1 text-right"
            >
              <span
                className={`font-mono-tech text-[10px] uppercase tracking-[0.18em] transition-opacity ${
                  active ? 'text-[#FF4D1C] opacity-100' : 'text-[#9B978E] opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.index} · {ch.title}
              </span>
              <span
                className={`block h-[2px] transition-all duration-300 ${
                  active ? 'w-7 bg-[#FF4D1C]' : 'w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/70'
                }`}
              />
            </button>
          );
        })}
      </nav>

      {/* CHAPTER 00 · Opening */}
      <section
        id="story-00"
        className="relative flex min-h-[100svh] flex-col justify-between px-6 pb-14 pt-32 sm:px-10 lg:px-16"
      >
        <div className="mx-auto w-full max-w-[1440px]">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.24em] text-[#FF4D1C]">
            CH 00 · THE STORY
          </p>
          <h1 className="mt-6 max-w-5xl font-display text-[clamp(2.8rem,7.5vw,7rem)] font-medium leading-[0.94] tracking-[-0.035em]">
            {OWNER.storyTagline}{' '}
            <span className="font-serif-editorial font-normal italic text-[#F2EFE9]/80">
              {OWNER.storyMotto}
            </span>
          </h1>
          <p className="mt-8 max-w-2xl text-base leading-relaxed text-[#9B978E] sm:text-xl">
            From early graphic compositions and 3D object studies to real-time WebGL2 shaders,
            spring physics, and Transformer internals at{' '}
            <span className="text-[#F2EFE9]">
              {OWNER.institute}, {OWNER.university}
            </span>
            .
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#9B978E]">
          <span>SCROLL TO ENTER CHAPTER 01 · THE JOURNEY</span>
          <span className="text-[#FF4D1C]">00 / 04</span>
        </div>
      </section>

      {/* CHAPTER 01 · Pinned Horizontal Cinema (Desktop) / Clean Stack (Mobile) */}
      <section id="story-01" ref={horizontalWrapRef} className="relative border-t border-white/15">
        <div className="overflow-hidden">
          <div
            ref={horizontalTrackRef}
            className="flex flex-col lg:w-[400vw] lg:flex-row lg:will-change-transform"
          >
            {JOURNEY_PANELS.map((panel) => (
              <article
                key={panel.index}
                className="flex min-h-[75vh] w-full flex-col justify-between border-b border-white/15 px-6 py-20 sm:px-10 lg:h-[100svh] lg:w-screen lg:border-b-0 lg:border-r lg:px-16 lg:py-28"
              >
                <div className="mx-auto grid w-full max-w-[1320px] grid-cols-1 items-center gap-12 lg:grid-cols-12">
                  <div className="min-w-0 lg:col-span-7">
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
                      {panel.kicker}
                    </p>
                    <h2 className="mt-5 font-display text-[clamp(2.2rem,4.6vw,4.5rem)] font-medium leading-[0.98] tracking-[-0.03em]">
                      {panel.title}{' '}
                      <span className="font-serif-editorial font-normal italic text-[#FF4D1C]">
                        {panel.emphasis}
                      </span>
                    </h2>
                    <p className="mt-6 max-w-xl text-base leading-relaxed text-[#9B978E] sm:text-lg">
                      {panel.body}
                    </p>
                  </div>

                  {/* Minimal Hairline Code Specimen (Zero Glass Card Slop) */}
                  <div className="min-w-0 border-l-2 border-[#FF4D1C] pl-6 lg:col-span-5">
                    <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
                      {panel.codeTitle}
                    </p>
                    <pre className="mt-4 overflow-x-auto font-mono-tech text-xs leading-loose text-[#F2EFE9] sm:text-sm">
                      <code>{panel.code.join('\n')}</code>
                    </pre>
                  </div>
                </div>

                <div className="mx-auto mt-12 flex w-full max-w-[1320px] items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#9B978E]">
                  <span>BEAT {panel.index} OF 04</span>
                  <span className="hidden lg:inline">PINNED HORIZONTAL SEQUENCE</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom Scrubbed Progress Bar (Desktop Horizontal Indicator) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 hidden h-[2px] bg-white/10 lg:block"
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left bg-[#FF4D1C]"
            style={{ transform: 'scaleX(0)' }}
          />
        </div>
      </section>

      {/* CHAPTER 02 · Live Full-Bleed Craft Stage */}
      <section id="story-02" className="relative">
        <div className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-16">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
            CH 02 · LIVE CRAFT STAGE
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.03em]">
            Inspect the math at{' '}
            <span className="font-serif-editorial font-normal italic text-[#FF4D1C]">
              0.25× slow motion.
            </span>
          </h2>
        </div>

        <FullBleedCraftStage />
      </section>

      {/* CHAPTER 03 · Proof of Craft Ledger */}
      <section
        id="story-03"
        className="mx-auto max-w-[1440px] px-6 py-24 sm:px-10 sm:py-32 lg:px-16"
      >
        <div className="border-b border-white/15 pb-8">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
            CH 03 · PROOF OF CRAFT
          </p>
          <h2 className="mt-4 font-display text-[clamp(2.2rem,4.6vw,4.2rem)] font-medium leading-[0.98] tracking-[-0.03em]">
            Academic rigor & shipped instruments.
          </h2>
        </div>

        <div className="divide-y divide-white/15 border-b border-white/15">
          {PROOF_LEDGER.map((row) => (
            <div
              key={row.index}
              className="proof-row grid grid-cols-1 items-center gap-4 py-7 sm:grid-cols-12"
            >
              <span className="font-mono-tech text-xs text-[#FF4D1C] sm:col-span-1 tabular-nums-tech">
                /{row.index}
              </span>
              <span className="font-display text-2xl font-medium tracking-tight text-[#F2EFE9] sm:col-span-2">
                {row.metric}
              </span>
              <div className="sm:col-span-7">
                <h3 className="font-display text-lg font-medium text-[#F2EFE9]">{row.title}</h3>
                <p className="mt-1 text-sm text-[#9B978E]">{row.context}</p>
              </div>
              <span className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E] sm:col-span-2 sm:text-right">
                {row.tag}
              </span>
            </div>
          ))}
        </div>

        {/* Direct Live Launchers into Built Standalone Apps */}
        <div className="mt-14">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.2em] text-[#9B978E]">
            OPEN ANY BUILD IN FULLSCREEN STAGE
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => onOpenProject(p, 'demo')}
                className="inline-flex items-center gap-2 border border-white/20 px-4 py-2.5 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F2EFE9] transition-colors hover:border-[#FF4D1C] hover:bg-[#FF4D1C] hover:text-[#08080A]"
              >
                <span>{p.title}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 04 · Closing */}
      <section
        id="story-04"
        className="border-t border-white/15 px-6 py-28 sm:px-10 sm:py-36 lg:px-16"
      >
        <div className="mx-auto max-w-[1440px]">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
            CH 04 · WHAT&apos;S NEXT
          </p>
          <h2 className="mt-5 max-w-4xl font-display text-[clamp(2.5rem,5.8vw,5.2rem)] font-medium leading-[0.95] tracking-[-0.03em]">
            Open to creative engineering &amp;{' '}
            <span className="font-serif-editorial font-normal italic text-[#FF4D1C]">
              AI internships.
            </span>
          </h2>
          <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#9B978E] sm:text-lg">
            Reach out directly at{' '}
            <a href={`mailto:${OWNER.email}`} className="link-underline text-[#F2EFE9]">
              {OWNER.email}
            </a>{' '}
            or inspect every repository on GitHub.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Magnetic strength={16}>
              <button
                type="button"
                onClick={onReturnHome}
                className="inline-flex items-center gap-2.5 rounded-full bg-[#F2EFE9] px-7 py-4 font-mono-tech text-xs uppercase tracking-[0.16em] text-[#08080A] transition-colors hover:bg-[#FF4D1C]"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Return to Index
              </button>
            </Magnetic>
            <a
              href={OWNER.github}
              target="_blank"
              rel="noreferrer"
              className="link-underline font-mono-tech text-xs uppercase tracking-[0.16em] text-[#9B978E] hover:text-[#F2EFE9]"
            >
              github.com/hirensansanwal ↗
            </a>
          </div>
        </div>
      </section>

      {/* Borderless Fullscreen Chapter Index Modal */}
      {chaptersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Story chapters index"
          className="fixed inset-0 z-[80] flex flex-col justify-between bg-[#08080A]/95 px-6 py-8 backdrop-blur-lg sm:px-10 lg:px-16"
        >
          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between border-b border-white/15 pb-5">
            <span className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF4D1C]">
              CHAPTER INDEX
            </span>
            <button
              type="button"
              onClick={() => {
                setChaptersOpen(false);
                setStoryHoverChapter(null);
              }}
              aria-label="Close chapters index"
              className="inline-flex items-center gap-2 border border-white/20 px-4 py-2 font-mono-tech text-xs uppercase tracking-[0.16em] text-[#F2EFE9] hover:border-[#FF4D1C]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Close
            </button>
          </div>

          <div className="mx-auto w-full max-w-[1440px] divide-y divide-white/15 border-y border-white/15">
            {STORY_CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onMouseEnter={() => setStoryHoverChapter(idx)}
                onMouseLeave={() => setStoryHoverChapter(null)}
                onFocus={() => setStoryHoverChapter(idx)}
                onBlur={() => setStoryHoverChapter(null)}
                onClick={() => {
                  setChaptersOpen(false);
                  setStoryHoverChapter(null);
                  scrollToTarget(ch.id);
                }}
                className="group flex w-full flex-col justify-between gap-2 py-6 text-left transition-colors hover:bg-white/[0.03] sm:flex-row sm:items-center sm:px-4"
              >
                <div className="flex items-baseline gap-5">
                  <span className="font-mono-tech text-xs text-[#FF4D1C] tabular-nums-tech">
                    {ch.index}
                  </span>
                  <span className="font-display text-2xl font-medium tracking-tight text-[#F2EFE9] transition-transform duration-300 group-hover:translate-x-3 sm:text-4xl">
                    {ch.title}
                  </span>
                </div>
                <span className="text-sm text-[#9B978E]">{ch.subtitle}</span>
              </button>
            ))}
          </div>

          <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9B978E]">
            <span>{OWNER.name}</span>
            <span>#/about</span>
          </div>
        </div>
      )}
    </div>
  );
}
