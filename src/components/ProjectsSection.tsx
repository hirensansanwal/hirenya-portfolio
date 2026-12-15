import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ArrowUpRight, LayoutGrid, List } from 'lucide-react';
import { ARCHIVE_REPOS, PROJECTS, type ProjectItem } from '../data/portfolio';
import { motionRef } from '../hooks/useMotionEngine';
import { Magnetic } from './Magnetic';
import { ProjectPreviewCanvas } from './ProjectPreviewCanvas';
import type { StageTab } from './ProjectStage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface ProjectsSectionProps {
  onOpenProject: (project: ProjectItem, tab: StageTab) => void;
}

/**
 * Editorial Selected Work showcase with Dennis-Snellenberg Index floating preview
 * and asymmetric Grid spread. Zero enclosed card boxes.
 */
export function ProjectsSection({ onOpenProject }: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const floatRef = useRef<HTMLDivElement>(null);
  const gridItemsRef = useRef<(HTMLDivElement | null)[]>([]);

  const [viewMode, setViewMode] = useState<'index' | 'grid'>('index');
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [canHoverPointer, setCanHoverPointer] = useState(false);

  const quickXRef = useRef<gsap.QuickToFunc | null>(null);
  const quickYRef = useRef<gsap.QuickToFunc | null>(null);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setCanHoverPointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Floating shared preview cursor tracking
  useEffect(() => {
    const el = floatRef.current;
    if (!el || !canHoverPointer) return;

    quickXRef.current = gsap.quickTo(el, 'x', { duration: 0.34, ease: 'power3.out' });
    quickYRef.current = gsap.quickTo(el, 'y', { duration: 0.34, ease: 'power3.out' });

    const onMove = (e: MouseEvent) => {
      quickXRef.current?.(e.clientX + 28);
      quickYRef.current?.(e.clientY - 115);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('mousemove', onMove);
    };
  }, [canHoverPointer]);

  // Subtle scroll-velocity skew in grid view
  useGSAP(
    () => {
      if (!sectionRef.current) return;

      gsap.fromTo(
        '.work-reveal',
        { y: 28, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 76%',
            once: true,
          },
        }
      );

      if (viewMode === 'grid') {
        const updateSkew = () => {
          if (motionRef.current.reducedMotion) return;
          const v = gsap.utils.clamp(-4, 4, motionRef.current.smoothVelocity * 0.0022);
          gridItemsRef.current.forEach((node) => {
            if (node) gsap.set(node, { skewY: v });
          });
        };
        gsap.ticker.add(updateSkew);
        return () => {
          gsap.ticker.remove(updateSkew);
          gridItemsRef.current.forEach((node) => {
            if (node) gsap.set(node, { skewY: 0 });
          });
        };
      }
      return undefined;
    },
    { scope: sectionRef, dependencies: [viewMode] }
  );

  const activeProject = hoveredIdx !== null ? PROJECTS[hoveredIdx] : PROJECTS[0];

  return (
    <section
      id="work"
      ref={sectionRef}
      className="relative z-10 px-6 py-24 text-[#F2EFE9] sm:px-10 sm:py-32 lg:px-16"
    >
      <div className="mx-auto max-w-[1440px]">
        {/* Section Header + Index / Grid Toggle */}
        <div className="work-reveal flex flex-wrap items-end justify-between gap-6 border-b border-white/15 pb-8">
          <div>
            <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
              01 · SELECTED WORK
            </p>
            <h2 className="mt-3 font-display text-[clamp(2.2rem,5.2vw,4.8rem)] font-medium leading-[0.95] tracking-[-0.03em]">
              Four builds, zero{' '}
              <span className="font-serif-editorial font-normal italic text-[#F2EFE9]/85">
                placeholders.
              </span>
            </h2>
          </div>

          <div
            role="group"
            aria-label="Project layout mode"
            className="inline-flex items-center border border-white/20 p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode('index')}
              aria-pressed={viewMode === 'index'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                viewMode === 'index'
                  ? 'bg-[#F2EFE9] text-[#08080A]'
                  : 'text-[#9B978E] hover:text-[#F2EFE9]'
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Index
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              aria-pressed={viewMode === 'grid'}
              className={`inline-flex items-center gap-2 px-3.5 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#F2EFE9] text-[#08080A]'
                  : 'text-[#9B978E] hover:text-[#F2EFE9]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              Grid
            </button>
          </div>
        </div>

        {/* Mode A: Dennis Snellenberg Architectural Index Rows */}
        {viewMode === 'index' ? (
          <div
            className="relative"
            onMouseLeave={() => setHoveredIdx(null)}
          >
            {PROJECTS.map((project, idx) => {
              const isHovered = hoveredIdx === idx;
              const isDimmed = hoveredIdx !== null && !isHovered;

              return (
                <article
                  key={project.id}
                  onMouseEnter={(e) => {
                    if (floatRef.current) {
                      gsap.set(floatRef.current, { x: e.clientX + 28, y: e.clientY - 115 });
                    }
                    setHoveredIdx(idx);
                  }}
                  onFocus={() => setHoveredIdx(idx)}
                  onBlur={() => setHoveredIdx(null)}
                  className={`group relative border-b border-white/15 py-8 transition-opacity duration-300 sm:py-11 ${
                    isDimmed ? 'opacity-45' : 'opacity-100'
                  }`}
                >
                  <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12">
                    {/* Index + Domain */}
                    <div className="flex items-baseline gap-4 lg:col-span-3">
                      <span className="font-mono-tech text-xs text-[#FF4D1C] tabular-nums-tech">
                        /{project.index}
                      </span>
                      <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9B978E]">
                        {project.domain}
                      </span>
                    </div>

                    {/* Monumental Title Trigger */}
                    <div className="lg:col-span-5">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project, 'demo')}
                        className="text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF4D1C]"
                      >
                        <h3 className="font-display text-[clamp(2rem,4.3vw,4.3rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#F2EFE9] transition-transform duration-500 ease-out group-hover:translate-x-4">
                          {project.title}
                        </h3>
                      </button>
                      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#9B978E]">
                        {project.oneLiner}
                      </p>
                    </div>

                    {/* Actions + Year */}
                    <div className="flex flex-wrap items-center justify-between gap-4 lg:col-span-4 lg:justify-end">
                      <span className="font-mono-tech text-[11px] text-[#9B978E] tabular-nums-tech">
                        {project.year}
                      </span>

                      <div className="flex items-center gap-3">
                        <Magnetic strength={12}>
                          <button
                            type="button"
                            onClick={() => onOpenProject(project, 'demo')}
                            className="inline-flex items-center gap-2 border border-white/25 px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F2EFE9] transition-colors hover:border-[#FF4D1C] hover:bg-[#FF4D1C] hover:text-[#08080A]"
                          >
                            Live App
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </Magnetic>
                        <button
                          type="button"
                          onClick={() => onOpenProject(project, 'notes')}
                          className="link-underline font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#9B978E] transition-colors hover:text-[#F2EFE9]"
                        >
                          Notes
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {/* Cursor-Following Floating Live Generative Preview (Desktop Fine Pointer) */}
            {canHoverPointer && (
              <div
                ref={floatRef}
                aria-hidden="true"
                className="pointer-events-none fixed left-0 top-0 z-40 h-[230px] w-[340px] will-change-transform"
              >
                <div
                  className="relative h-full w-full origin-center overflow-hidden border border-white/20 bg-[#0F0F12] shadow-2xl transition-[opacity,transform] duration-300 ease-out"
                  style={{
                    opacity: hoveredIdx !== null ? 1 : 0,
                    transform: `scale(${hoveredIdx !== null ? 1 : 0.86})`,
                  }}
                >
                  <ProjectPreviewCanvas
                    kind={activeProject.previewKind}
                    active={hoveredIdx !== null}
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 bg-gradient-to-t from-[#08080A]/95 via-[#08080A]/60 to-transparent px-4 py-3">
                    <span className="truncate font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F2EFE9]">
                      {activeProject.metrics}
                    </span>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF4D1C] font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#08080A]">
                      View
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Mode B: Staggered Asymmetric Unboxed Editorial Grid */
          <div className="grid grid-cols-1 gap-x-12 gap-y-20 pt-14 md:grid-cols-2">
            {PROJECTS.map((project, idx) => (
              <div
                key={project.id}
                ref={(el) => {
                  gridItemsRef.current[idx] = el;
                }}
                className={`group will-change-transform ${idx % 2 === 1 ? 'md:mt-20' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onOpenProject(project, 'demo')}
                  aria-label={`Open live stage for ${project.title}`}
                  className="relative block aspect-[16/10] w-full overflow-hidden border border-white/15 bg-[#0F0F12] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF4D1C]"
                >
                  <ProjectPreviewCanvas kind={project.previewKind} active={true} />
                  <div className="absolute right-4 top-4 flex items-center gap-2 border border-white/20 bg-[#08080A]/80 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-[0.16em] text-[#F2EFE9] backdrop-blur-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#FF4D1C]" />
                    Launch Live
                  </div>
                </button>

                <div className="mt-5 border-b border-white/15 pb-6">
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#FF4D1C]">
                      /{project.index} · {project.domain}
                    </span>
                    <span className="font-mono-tech text-[11px] text-[#9B978E] tabular-nums-tech">
                      {project.year}
                    </span>
                  </div>
                  <h3 className="mt-2 font-display text-3xl font-medium tracking-tight text-[#F2EFE9]">
                    {project.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#9B978E]">
                    {project.oneLiner}
                  </p>
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
                    <span className="font-mono-tech text-[11px] text-[#F2EFE9]/75">
                      {project.metrics}
                    </span>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => onOpenProject(project, 'demo')}
                        className="link-underline font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F2EFE9]"
                      >
                        Live App ↗
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenProject(project, 'notes')}
                        className="link-underline font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9B978E] hover:text-[#F2EFE9]"
                      >
                        Architecture
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Supporting Open-Source Archive Strip (Hairline Ledger, Zero Cards) */}
        <div className="mt-24">
          <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#9B978E]">
            OPEN-SOURCE REPOSITORY ARCHIVE
          </p>
          <div className="mt-5 border-t border-white/15">
            {ARCHIVE_REPOS.map((repo) => (
              <div
                key={repo.id}
                className="flex flex-col justify-between gap-4 border-b border-white/15 py-5 sm:flex-row sm:items-center"
              >
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
                  <span className="font-display text-lg font-medium text-[#F2EFE9]">
                    {repo.title}
                  </span>
                  <span className="font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#FF4D1C]">
                    {repo.category}
                  </span>
                  <span className="text-sm text-[#9B978E]">{repo.oneLiner}</span>
                </div>

                <div className="flex shrink-0 items-center gap-5">
                  {repo.liveUrl && (
                    <a
                      href={repo.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="link-underline inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#F2EFE9]"
                    >
                      Live
                      <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                  <a
                    href={repo.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline inline-flex items-center gap-1 font-mono-tech text-[11px] uppercase tracking-[0.14em] text-[#9B978E] hover:text-[#F2EFE9]"
                  >
                    GitHub
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
