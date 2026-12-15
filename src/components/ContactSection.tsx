import { useEffect, useState } from 'react';
import { ArrowUp, Check, Copy } from 'lucide-react';
import { OWNER } from '../data/portfolio';
import { scrollToTarget, scrollToTopImmediate } from '../hooks/useMotionEngine';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { Magnetic } from './Magnetic';

interface ContactSectionProps {
  onNavigateStory: () => void;
}

/**
 * Editorial Contact Finale with dual-layer magnetic email action,
 * copy feedback, live IST clock, and hairline architectural footer.
 */
export function ContactSection({ onNavigateStory }: ContactSectionProps) {
  const [copied, setCopied] = useState(false);
  const [istTime, setIstTime] = useState('--:-- IST');

  useEffect(() => {
    const syncClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        }).format(new Date());
        setIstTime(`${formatted} IST`);
      } catch {
        setIstTime('IST');
      }
    };
    syncClock();
    const id = window.setInterval(syncClock, 1000);
    return () => window.clearInterval(id);
  }, []);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(OWNER.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = `mailto:${OWNER.email}`;
    }
  };

  return (
    <footer
      id="contact"
      className="relative z-10 border-t border-white/15 bg-[#08080A] px-6 pb-12 pt-24 text-[#F2EFE9] sm:px-10 sm:pt-32 lg:px-16"
    >
      <div className="mx-auto max-w-[1440px]">
        <p className="font-mono-tech text-[11px] uppercase tracking-[0.22em] text-[#FF4D1C]">
          04 · CONTACT & AVAILABILITY
        </p>

        <h2 className="mt-6 max-w-5xl font-display text-[clamp(2.8rem,7.2vw,6.8rem)] font-medium leading-[0.94] tracking-[-0.035em]">
          Let&apos;s build something{' '}
          <span className="font-serif-editorial font-normal italic text-[#FF4D1C]">
            unforgettable.
          </span>
        </h2>

        {/* Direct Email + Dual-Layer Magnetic Copy Trigger */}
        <div className="mt-14 flex flex-wrap items-center gap-6 border-b border-white/15 pb-16">
          <Magnetic strength={16}>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/25 px-7 py-4 font-mono-tech text-xs uppercase tracking-[0.16em] text-[#F2EFE9] transition-colors duration-300 hover:border-[#FF4D1C] hover:text-[#08080A]"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 translate-y-full bg-[#FF4D1C] transition-transform duration-300 ease-out group-hover:translate-y-0"
              />
              <span className="relative z-10 inline-flex items-center gap-2.5">
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Copied {OWNER.email}
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy Email
                  </>
                )}
              </span>
            </button>
          </Magnetic>

          <a
            href={`mailto:${OWNER.email}`}
            className="link-underline font-display text-xl tracking-tight text-[#F2EFE9]/90 sm:text-2xl"
          >
            {OWNER.email}
          </a>

          <span
            role="status"
            aria-live="polite"
            className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#9B978E]"
          >
            {copied ? 'Copied to clipboard' : 'Open to Creative Dev & AI Internships'}
          </span>
        </div>

        {/* Two-Column Hairline Footer */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
              PAGES
            </p>
            <ul className="mt-4 space-y-2.5 font-mono-tech text-xs uppercase tracking-[0.14em]">
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget('work')}
                  className="link-underline text-[#F2EFE9]/85 hover:text-[#F2EFE9]"
                >
                  01 Work
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => scrollToTarget('capabilities')}
                  className="link-underline text-[#F2EFE9]/85 hover:text-[#F2EFE9]"
                >
                  02 Craft
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onNavigateStory}
                  className="link-underline text-[#FF4D1C]"
                >
                  03 Story Mode ↗
                </button>
              </li>
            </ul>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
              ELSEWHERE
            </p>
            <ul className="mt-4 space-y-2.5 font-mono-tech text-xs uppercase tracking-[0.14em]">
              <li>
                <a
                  href={OWNER.github}
                  target="_blank"
                  rel="noreferrer"
                  className="link-underline inline-flex items-center gap-2 text-[#F2EFE9]/85 hover:text-[#F2EFE9]"
                >
                  <GitHubIcon className="h-3.5 w-3.5" />
                  GitHub (@hirensansanwal)
                </a>
              </li>
              {OWNER.linkedin ? (
                <li>
                  <a
                    href={OWNER.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="link-underline inline-flex items-center gap-2 text-[#F2EFE9]/85 hover:text-[#F2EFE9]"
                  >
                    <LinkedInIcon className="h-3.5 w-3.5" />
                    LinkedIn
                  </a>
                </li>
              ) : (
                <li className="inline-flex items-center gap-2 text-[#9B978E]/70">
                  <LinkedInIcon className="h-3.5 w-3.5" />
                  LinkedIn · Coming Soon
                </li>
              )}
            </ul>
          </div>

          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
              ACADEMIC
            </p>
            <p className="mt-4 text-sm text-[#F2EFE9]/85">{OWNER.university}</p>
            <p className="mt-1 text-xs text-[#9B978E]">{OWNER.institute}</p>
          </div>

          <div className="flex flex-col items-start justify-between sm:items-end">
            <div className="text-left sm:text-right">
              <p className="font-mono-tech text-[10px] uppercase tracking-[0.2em] text-[#9B978E]">
                LOCAL TIME
              </p>
              <p className="mt-3 font-mono-tech text-xs text-[#F2EFE9] tabular-nums-tech">
                {istTime}
              </p>
            </div>
            <button
              type="button"
              onClick={scrollToTopImmediate}
              className="mt-6 inline-flex items-center gap-2 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#9B978E] transition-colors hover:text-[#FF4D1C]"
            >
              Back to top
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6 font-mono-tech text-[10px] uppercase tracking-[0.18em] text-[#9B978E]">
          <span>© 2026 {OWNER.name}</span>
          <span>{OWNER.storyMotto}</span>
        </div>
      </div>
    </footer>
  );
}
