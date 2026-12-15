import { useEffect, useState } from 'react';
import { ExternalLink, Loader2, Play, Terminal, X } from 'lucide-react';
import { GitHubIcon } from './BrandIcons';
import type { ProjectItem } from '../data/portfolio';
import { setScrollPaused } from '../hooks/useMotionEngine';

export type StageTab = 'demo' | 'notes';

interface ProjectStageProps {
  project: ProjectItem | null;
  initialTab: StageTab;
  onClose: () => void;
}

/**
 * Full-screen architectural project inspection stage (live demo iframe or concise engineering notes).
 */
export function ProjectStage({ project, initialTab, onClose }: ProjectStageProps) {
  const [tab, setTab] = useState<StageTab>(initialTab);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTab(initialTab);
    setLoaded(false);
  }, [initialTab, project?.id]);

  useEffect(() => {
    if (!project) return;
    setScrollPaused(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      setScrollPaused(false);
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="stage-title"
      className="fixed inset-0 z-[85] flex flex-col bg-[#08080A] text-[#F2EFE9]"
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/14 px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-4">
          <span className="font-mono-tech text-xs text-[#FF4D1C] tabular-nums-tech">
            {project.index}
          </span>
          <div>
            <h3 id="stage-title" className="font-display text-lg font-semibold tracking-tight">
              {project.title}
            </h3>
            <p className="font-mono-tech text-[10px] uppercase tracking-wider text-[#9B978E]">
              {project.domain} · {project.year}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-white/15">
            <button
              type="button"
              onClick={() => setTab('demo')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider transition ${
                tab === 'demo'
                  ? 'bg-[#F2EFE9] font-medium text-[#08080A]'
                  : 'text-[#A8A49B] hover:text-white'
              }`}
            >
              <Play className="h-3 w-3 fill-current" />
              <span>Live App</span>
            </button>
            <button
              type="button"
              onClick={() => setTab('notes')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider transition ${
                tab === 'notes'
                  ? 'bg-[#F2EFE9] font-medium text-[#08080A]'
                  : 'text-[#A8A49B] hover:text-white'
              }`}
            >
              <Terminal className="h-3 w-3" />
              <span>Engineering</span>
            </button>
          </div>

          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden items-center gap-1.5 border border-white/15 px-3 py-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[#F2EFE9] transition hover:border-[#FF4D1C] hover:text-[#FF4D1C] sm:inline-flex"
          >
            <span>New Tab</span>
            <ExternalLink className="h-3 w-3" />
          </a>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${project.title} GitHub repository`}
            className="inline-flex h-8 w-8 items-center justify-center border border-white/15 text-[#F2EFE9] transition hover:border-[#FF4D1C] hover:text-[#FF4D1C]"
          >
            <GitHubIcon className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close project stage"
            className="inline-flex items-center gap-1.5 bg-[#FF4D1C] px-3.5 py-1.5 font-mono-tech text-[11px] font-medium uppercase tracking-wider text-[#08080A] transition hover:bg-white"
          >
            <X className="h-3.5 w-3.5" />
            <span>Close</span>
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="relative flex-1 overflow-y-auto">
        {tab === 'demo' ? (
          <div className="relative h-full w-full bg-[#08080A]">
            {!loaded && (
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 text-[#A8A49B]">
                <Loader2 className="h-5 w-5 animate-spin text-[#FF4D1C]" />
                <span className="font-mono-tech text-xs uppercase tracking-widest">
                  Booting {project.title}...
                </span>
              </div>
            )}
            <iframe
              src={project.liveUrl}
              title={`${project.title} Interactive Runtime`}
              onLoad={() => setLoaded(true)}
              className="h-full w-full border-0"
              allow="accelerometer; autoplay; fullscreen"
            />
          </div>
        ) : (
          <div className="mx-auto max-w-4xl px-6 py-12 sm:px-10 sm:py-16">
            <p className="font-mono-tech text-xs uppercase tracking-[0.2em] text-[#FF4D1C]">
              {project.metrics}
            </p>
            <h4 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-5xl">
              {project.title}
            </h4>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#D0CCC3] sm:text-lg">
              {project.oneLiner}
            </p>

            <div className="mt-10 border-t border-white/14 pt-8">
              <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#9B978E]">
                Why the Naive Approach Fails
              </p>
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#F2EFE9]">
                {project.naiveVsReal}
              </p>
            </div>

            <dl className="mt-10 divide-y divide-white/12 border-y border-white/12 font-mono-tech text-xs">
              <div className="grid grid-cols-12 gap-4 py-4">
                <dt className="col-span-4 uppercase text-[#9B978E]">Role</dt>
                <dd className="col-span-8 text-[#F2EFE9]">{project.role}</dd>
              </div>
              <div className="grid grid-cols-12 gap-4 py-4">
                <dt className="col-span-4 uppercase text-[#9B978E]">Stack</dt>
                <dd className="col-span-8 text-[#F2EFE9]">{project.tech.join(' / ')}</dd>
              </div>
              <div className="grid grid-cols-12 gap-4 py-4">
                <dt className="col-span-4 uppercase text-[#9B978E]">Source</dt>
                <dd className="col-span-8">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#FF4D1C] hover:underline"
                  >
                    {project.githubUrl} ↗
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        )}
      </div>
    </div>
  );
}
