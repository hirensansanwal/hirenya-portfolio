import { useEffect, useRef } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectPreviewCanvasProps {
  kind: ProjectItem['previewKind'];
  active: boolean;
}

/**
 * Lightweight DPR-aware generative canvas preview rendered inside Work floating floater and Grid plates.
 */
export function ProjectPreviewCanvas({ kind, active }: ProjectPreviewCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 1.2;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const draw = (t: number) => {
      ctx.fillStyle = '#0D0D11';
      ctx.fillRect(0, 0, width, height);

      if (kind === 'sdf') {
        const cx = width * 0.5;
        const cy = height * 0.5;
        for (let i = 0; i < 16; i++) {
          const r = 18 + i * 11 + Math.sin(t * 1.4 + i * 0.4) * 6;
          ctx.beginPath();
          for (let a = 0; a <= 64; a++) {
            const ang = (a / 64) * Math.PI * 2;
            const wobble = Math.sin(ang * 3 + t + i * 0.3) * 8;
            const x = cx + Math.cos(ang) * (r + wobble);
            const y = cy + Math.sin(ang) * (r * 0.68 + wobble * 0.6);
            if (a === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.strokeStyle =
            i === 11 ? 'rgba(255, 77, 28, 0.85)' : `rgba(242, 239, 233, ${0.06 + (i / 16) * 0.25})`;
          ctx.lineWidth = i === 11 ? 1.8 : 1;
          ctx.stroke();
        }
      } else if (kind === 'spring') {
        const midY = height * 0.52;
        ctx.strokeStyle = 'rgba(242,239,233,0.12)';
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(24, midY);
        ctx.lineTo(width - 24, midY);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        for (let x = 24; x <= width - 24; x += 4) {
          const u = (x - 24) / Math.max(1, width - 48);
          const env = Math.exp(-u * 3.8);
          const y = midY - Math.cos(u * 22 - t * 2.2) * env * height * 0.32;
          if (x === 24) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = '#FF4D1C';
        ctx.lineWidth = 2.2;
        ctx.stroke();

        // Radial ring accent
        const rx = width * 0.22;
        ctx.beginPath();
        ctx.arc(rx, midY, 34, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(242,239,233,0.28)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        const a = t * 1.1;
        ctx.beginPath();
        ctx.arc(rx + Math.cos(a) * 34, midY + Math.sin(a) * 34, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = '#FF4D1C';
        ctx.fill();
      } else if (kind === 'attention') {
        const count = 8;
        const yBase = height * 0.78;
        const focus = Math.floor((t * 0.7) % count);
        const xs = Array.from({ length: count }, (_, i) => ((i + 0.8) / (count + 0.6)) * width);
        for (let i = 0; i < count; i++) {
          const w = i === focus ? 1 : Math.exp(-Math.abs(i - focus) * 0.55);
          ctx.beginPath();
          const midX = (xs[focus] + xs[i]) / 2;
          const arcH = 26 + Math.abs(xs[i] - xs[focus]) * 0.42;
          ctx.moveTo(xs[focus], yBase);
          ctx.quadraticCurveTo(midX, yBase - arcH, xs[i], yBase);
          ctx.strokeStyle =
            i === focus ? '#F2EFE9' : `rgba(255, 77, 28, ${Math.max(0.15, w)})`;
          ctx.lineWidth = Math.max(1, w * 3.6);
          ctx.stroke();

          ctx.fillStyle = i === focus ? '#FF4D1C' : 'rgba(242,239,233,0.65)';
          ctx.fillRect(xs[i] - 8, yBase + 8, 16, 4);
        }
      } else {
        // TypeGarden
        ctx.strokeStyle = 'rgba(255,77,28,0.65)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (let x = width * 0.14; x <= width * 0.86; x += 5) {
          const u = (x - width * 0.14) / (width * 0.72);
          const y = height * 0.52 + Math.sin(u * 8 + t) * 24;
          if (x === width * 0.14) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        ctx.font = `italic ${Math.round(Math.min(width, height) * 0.54)}px "Instrument Serif", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#F2EFE9';
        ctx.fillText('Aa', width * 0.5, height * 0.52);
      }
    };

    const tick = () => {
      time += activeRef.current ? 0.025 : 0.008;
      draw(time);
      rafId = requestAnimationFrame(tick);
    };

    if (reduced) {
      draw(1.2);
    } else {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [kind]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
