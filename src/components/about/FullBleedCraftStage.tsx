import { useEffect, useRef, useState } from 'react';
import { motionRef } from '../../hooks/useMotionEngine';

type StageInstrument = 'liquid' | 'spring' | 'attention';

const INSTRUMENTS: { id: StageInstrument; code: string; label: string; hint: string }[] = [
  {
    id: 'liquid',
    code: '01',
    label: 'Liquid Field',
    hint: 'Move cursor across canvas to bend harmonic equipotential iso-contours.',
  },
  {
    id: 'spring',
    code: '02',
    label: 'Spring Physics',
    hint: 'Click or drag anywhere to impulse the coupled second-order mass-spring node.',
  },
  {
    id: 'attention',
    code: '03',
    label: 'Attention Beams',
    hint: 'Hover or tap tokens to shift Q·Kᵀ softmax routing and sharpen focus.',
  },
];

const ATTN_TOKENS = ['Light', 'form', 'obeys', 'real', 'physics', 'in', 'motion'];

/**
 * Full-bleed edge-to-edge 100svh interactive laboratory stage for Story Mode Ch 02.
 * Inspired by Rauno Freiberg (rauno.me): zero enclosed card chrome, direct manipulation,
 * 1× / 0.25× Slow-Motion toggle.
 */
export function FullBleedCraftStage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [instrument, setInstrument] = useState<StageInstrument>('liquid');
  const [slowMo, setSlowMo] = useState(false);
  const [fpsDisplay, setFpsDisplay] = useState(60);

  const instrumentRef = useRef<StageInstrument>(instrument);
  const timeScaleRef = useRef(1);
  const lockedTokenRef = useRef(3);

  useEffect(() => {
    instrumentRef.current = instrument;
  }, [instrument]);

  useEffect(() => {
    timeScaleRef.current = slowMo ? 0.25 : 1.0;
  }, [slowMo]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let simTime = 0;
    let lastTs = performance.now();
    let fpsAccumulator = 0;
    let fpsFrames = 0;

    // Interactive pointer state normalized (0..1)
    const ptr = { x: 0.5, y: 0.5, active: false };

    // Second-order spring system state (pixels relative to center)
    const spring = {
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      targetX: 0,
      targetY: 0,
      trail: [] as Array<{ x: number; y: number }>,
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      ptr.x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(rect.width, 1)));
      ptr.y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(rect.height, 1)));
      ptr.active = true;

      if (instrumentRef.current === 'spring') {
        spring.targetX = (ptr.x - 0.5) * width * 0.65;
        spring.targetY = (ptr.y - 0.5) * height * 0.52;
      } else if (instrumentRef.current === 'attention') {
        const idx = Math.floor(ptr.x * ATTN_TOKENS.length);
        lockedTokenRef.current = Math.max(0, Math.min(ATTN_TOKENS.length - 1, idx));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      onPointerMove(e);
      if (instrumentRef.current === 'spring') {
        spring.vx += ((ptr.x - 0.5) * width - spring.x) * 3.2;
        spring.vy += ((ptr.y - 0.5) * height - spring.y) * 3.2;
      }
    };

    const onPointerLeave = () => {
      ptr.active = false;
      spring.targetX = 0;
      spring.targetY = 0;
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerleave', onPointerLeave);

    const drawLiquid = () => {
      const cx = width * 0.5;
      const cy = height * 0.52;
      const px = ptr.active ? ptr.x * width : cx + Math.cos(simTime * 0.9) * width * 0.14;
      const py = ptr.active ? ptr.y * height : cy + Math.sin(simTime * 1.1) * height * 0.12;

      const bands = 14;
      for (let b = 0; b < bands; b++) {
        const t = b / bands;
        const radius = Math.min(width, height) * (0.08 + t * 0.36);
        ctx.beginPath();
        const steps = 84;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const baseX = cx + Math.cos(a) * radius;
          const baseY = cy + Math.sin(a) * radius * 0.72;
          const dx = baseX - px;
          const dy = baseY - py;
          const dist = Math.hypot(dx, dy) + 1e-4;
          const push = Math.exp(-dist / 170) * 44;
          const wave = Math.sin(a * 4 + simTime * 2.1 - b * 0.35) * (9 + t * 14);
          const x = baseX + (dx / dist) * push + Math.cos(a) * wave;
          const y = baseY + (dy / dist) * push + Math.sin(a) * wave;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        const isAccent = b === 4 || b === 9;
        ctx.strokeStyle = isAccent
          ? `rgba(255, 77, 28, ${0.75 - t * 0.35})`
          : `rgba(242, 239, 233, ${0.32 - t * 0.22})`;
        ctx.lineWidth = isAccent ? 1.6 : 1;
        ctx.stroke();
      }

      // Pointer focus core
      ctx.beginPath();
      ctx.arc(px, py, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#FF4D1C';
      ctx.fill();
    };

    const drawSpring = (scaledDt: number) => {
      const k = 160;
      const c = 11.5;
      const ax = -k * (spring.x - spring.targetX) - c * spring.vx;
      const ay = -k * (spring.y - spring.targetY) - c * spring.vy;
      spring.vx += ax * scaledDt;
      spring.vy += ay * scaledDt;
      spring.x += spring.vx * scaledDt;
      spring.y += spring.vy * scaledDt;

      const cx = width * 0.5;
      const cy = height * 0.52;
      const absX = cx + spring.x;
      const absY = cy + spring.y;
      const anchorX = cx + spring.targetX;
      const anchorY = cy + spring.targetY;

      spring.trail.push({ x: absX, y: absY });
      if (spring.trail.length > 64) spring.trail.shift();

      // Axis hairline reticle
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - width * 0.32, cy);
      ctx.lineTo(cx + width * 0.32, cy);
      ctx.moveTo(cx, cy - height * 0.28);
      ctx.lineTo(cx, cy + height * 0.28);
      ctx.stroke();

      // Velocity path trail
      if (spring.trail.length > 1) {
        for (let i = 1; i < spring.trail.length; i++) {
          const alpha = (i / spring.trail.length) * 0.72;
          ctx.beginPath();
          ctx.moveTo(spring.trail[i - 1].x, spring.trail[i - 1].y);
          ctx.lineTo(spring.trail[i].x, spring.trail[i].y);
          ctx.strokeStyle = `rgba(255, 77, 28, ${alpha})`;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }

      // Coupled spring tether
      ctx.beginPath();
      ctx.setLineDash([4, 6]);
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(absX, absY);
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.45)';
      ctx.lineWidth = 1.25;
      ctx.stroke();
      ctx.setLineDash([]);

      // Target anchor
      ctx.beginPath();
      ctx.arc(anchorX, anchorY, 8, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.5)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Mass node
      const speed = Math.hypot(spring.vx, spring.vy);
      const radius = 18 + Math.min(speed * 0.015, 16);
      ctx.beginPath();
      ctx.arc(absX, absY, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#FF4D1C';
      ctx.fill();
    };

    const drawAttention = () => {
      const n = ATTN_TOKENS.length;
      const qIdx = lockedTokenRef.current;
      const startX = width * 0.14;
      const spanX = width * 0.72;
      const baseY = height * 0.62;
      const tau = slowMo ? 0.45 : 0.78;

      const scores = ATTN_TOKENS.map((_, j) => {
        const dist = Math.abs(j - qIdx);
        const harmonic = 0.55 * Math.cos(simTime * 1.4 + j * 1.1);
        return Math.exp((-dist * 0.48 + harmonic) / tau);
      });
      const sum = scores.reduce((a, b) => a + b, 0);
      const weights = scores.map((s) => s / sum);

      const qX = startX + (qIdx / (n - 1)) * spanX;

      ATTN_TOKENS.forEach((tok, j) => {
        const kX = startX + (j / (n - 1)) * spanX;
        const w = weights[j];
        const midX = (qX + kX) * 0.5;
        const arcH = Math.min(height * 0.36, 90 + Math.abs(j - qIdx) * 38);

        ctx.beginPath();
        ctx.moveTo(qX, baseY - 22);
        ctx.quadraticCurveTo(midX, baseY - arcH, kX, baseY - 22);
        ctx.strokeStyle = `rgba(255, 77, 28, ${0.12 + w * 0.88})`;
        ctx.lineWidth = 1 + w * 4.5;
        ctx.stroke();

        // Token label
        const isQuery = j === qIdx;
        ctx.font = `${isQuery ? '600' : '400'} ${width < 640 ? 12 : 16}px "Space Grotesk", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillStyle = isQuery ? '#FF4D1C' : `rgba(242, 239, 233, ${0.4 + w * 0.6})`;
        ctx.fillText(tok, kX, baseY + 12);

        // Weight readout
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.fillStyle = isQuery ? '#F2EFE9' : 'rgba(155, 151, 142, 0.85)';
        ctx.fillText(w.toFixed(2), kX, baseY + 34);
      });
    };

    const renderFrame = (now: number) => {
      const rawDt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const scale = motionRef.current.reducedMotion ? 0.15 : timeScaleRef.current;
      const scaledDt = rawDt * scale;
      simTime += scaledDt;

      fpsAccumulator += rawDt;
      fpsFrames += 1;
      if (fpsAccumulator >= 0.5) {
        setFpsDisplay(Math.round(fpsFrames / fpsAccumulator));
        fpsAccumulator = 0;
        fpsFrames = 0;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = 'rgba(8, 8, 10, 0.92)';
      ctx.fillRect(0, 0, width, height);

      if (instrumentRef.current === 'liquid') drawLiquid();
      else if (instrumentRef.current === 'spring') drawSpring(scaledDt);
      else drawAttention();

      raf = window.requestAnimationFrame(renderFrame);
    };

    raf = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [slowMo]);

  const activeMeta = INSTRUMENTS.find((i) => i.id === instrument) ?? INSTRUMENTS[0];

  return (
    <div
      ref={containerRef}
      className="relative h-[100svh] min-h-[600px] w-full overflow-hidden border-y border-white/15 bg-[#08080A]"
    >
      <canvas
        ref={canvasRef}
        aria-label={`Interactive craft instrument: ${activeMeta.label}`}
        className="absolute inset-0 block h-full w-full cursor-crosshair"
      />

      {/* Minimal Borderless Top Ruler Controls */}
      <div className="pointer-events-none relative z-10 flex flex-wrap items-center justify-between gap-4 px-6 pt-20 sm:px-10 lg:px-16">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-4">
          {INSTRUMENTS.map((item) => {
            const active = item.id === instrument;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setInstrument(item.id)}
                className={`border px-3.5 py-2 font-mono-tech text-[10px] uppercase tracking-[0.18em] transition-colors sm:text-[11px] ${
                  active
                    ? 'border-[#FF4D1C] bg-[#FF4D1C] text-[#08080A]'
                    : 'border-white/20 bg-[#08080A]/75 text-[#F2EFE9]/80 hover:border-white/50'
                }`}
              >
                {item.code} {item.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setSlowMo((v) => !v)}
          aria-pressed={slowMo}
          className={`pointer-events-auto inline-flex items-center gap-2 border px-4 py-2 font-mono-tech text-[11px] uppercase tracking-[0.18em] transition-colors ${
            slowMo
              ? 'border-[#FF4D1C] bg-[#FF4D1C]/15 text-[#FF4D1C]'
              : 'border-white/20 bg-[#08080A]/75 text-[#F2EFE9]/85 hover:border-white/50'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${slowMo ? 'bg-[#FF4D1C]' : 'bg-[#F2EFE9]/50'}`}
          />
          {slowMo ? '0.25× Slow Motion' : '1.0× Real Time'}
        </button>
      </div>

      {/* Minimal Bottom Telemetry Rail */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 bg-[#08080A]/65 px-6 py-4 backdrop-blur-sm sm:px-10 lg:px-16">
        <p className="font-mono-tech text-[11px] text-[#9B978E]">{activeMeta.hint}</p>
        <div className="flex items-center gap-5 font-mono-tech text-[11px] uppercase tracking-[0.16em] text-[#F2EFE9]/85 tabular-nums-tech">
          <span>TIME {slowMo ? '0.25×' : '1.00×'}</span>
          <span>{fpsDisplay} FPS</span>
        </div>
      </div>
    </div>
  );
}
