import { useEffect, useRef } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectPreviewCanvasProps {
  kind: ProjectItem['previewKind'];
  active: boolean;
}

/**
 * Lightweight DPR-aware generative canvas preview rendered inside Work floating floater and Grid plates.
 * Each previewKind mirrors the distinct V2 aesthetic world of its flagship application.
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
    let time = 1.8;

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

    const drawGridBackdrop = (step: number, strokeStyle: string) => {
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = step; x < width; x += step) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
      }
      for (let y = step; y < height; y += step) {
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
      }
      ctx.stroke();
    };

    // 01 TENSORFORGE — Daylight Swiss AI Lab (#F2F0EA archival ground + Indigo/Emerald/Rose/Ochre)
    const drawTensorForge = (t: number) => {
      ctx.fillStyle = '#F2F0EA';
      ctx.fillRect(0, 0, width, height);
      drawGridBackdrop(26, 'rgba(22, 22, 24, 0.05)');

      const layers = 5;
      const cx = width * 0.52;
      const cy = height * 0.52;
      const slabW = Math.min(width * 0.12, 46);
      const slabH = Math.min(height * 0.44, 106);
      const span = Math.min(width * 0.66, 286);
      const startX = cx - span * 0.5;

      const slabColors = ['#0D9488', '#5B3DF5', '#D97706', '#5B3DF5', '#E11D48'];
      const layerAnchors: { x: number; y: number }[][] = [];

      for (let l = 0; l < layers; l++) {
        const lx = startX + (l / (layers - 1)) * span;
        const ly = cy + Math.sin(t * 0.7 + l * 0.6) * 3.5;
        const skew = 13;

        ctx.beginPath();
        ctx.moveTo(lx - slabW * 0.42, ly - slabH * 0.5 + skew);
        ctx.lineTo(lx + slabW * 0.42, ly - slabH * 0.5 - skew);
        ctx.lineTo(lx + slabW * 0.42, ly + slabH * 0.5 - skew);
        ctx.lineTo(lx - slabW * 0.42, ly + slabH * 0.5 + skew);
        ctx.closePath();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
        ctx.fill();
        ctx.strokeStyle = slabColors[l];
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const nodes: { x: number; y: number }[] = [];
        const rows = 5;
        const cols = 3;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const u = (c + 0.5) / cols - 0.5;
            const v = (r + 0.5) / rows - 0.5;
            const nx = lx + u * slabW * 0.6;
            const ny = ly + v * slabH * 0.74 - u * skew * 1.4;
            const energy = 0.5 + 0.5 * Math.sin(t * 2.4 - l * 0.8 + r * 0.9 + c * 1.3);
            if (c === 1) nodes.push({ x: nx, y: ny });
            ctx.beginPath();
            ctx.arc(nx, ny, 1.6 + energy * 1.3, 0, Math.PI * 2);
            ctx.fillStyle =
              l === 4
                ? `rgba(225, 29, 72, ${0.4 + energy * 0.55})`
                : l === 0
                  ? `rgba(13, 148, 136, ${0.45 + energy * 0.5})`
                  : `rgba(91, 61, 245, ${0.32 + energy * 0.65})`;
            ctx.fill();
          }
        }
        layerAnchors.push(nodes);
      }

      // Indigo causal attention arcs & Rose gradient pulses
      for (let l = 0; l < layers - 1; l++) {
        const aNodes = layerAnchors[l];
        const bNodes = layerAnchors[l + 1];
        for (let i = 0; i < aNodes.length; i++) {
          const j = (i + (l % 2 === 0 ? 1 : 2)) % bNodes.length;
          const p0 = aNodes[i];
          const p1 = bNodes[j];
          const midX = (p0.x + p1.x) * 0.5;
          const arcY = Math.min(p0.y, p1.y) - 18 - ((i + l) % 3) * 8;
          ctx.beginPath();
          ctx.moveTo(p0.x, p0.y);
          ctx.quadraticCurveTo(midX, arcY, p1.x, p1.y);
          const isBackprop = (l + i) % 3 === 2;
          ctx.strokeStyle = isBackprop ? 'rgba(225, 29, 72, 0.36)' : 'rgba(91, 61, 245, 0.34)';
          ctx.lineWidth = 1.15;
          ctx.stroke();

          const phase = ((t * (isBackprop ? -0.6 : 0.72) + l * 0.25 + i * 0.19) % 1 + 1) % 1;
          const inv = 1 - phase;
          const px = inv * inv * p0.x + 2 * inv * phase * midX + phase * phase * p1.x;
          const py = inv * inv * p0.y + 2 * inv * phase * arcY + phase * phase * p1.y;
          ctx.beginPath();
          ctx.arc(px, py, 2.3, 0, Math.PI * 2);
          ctx.fillStyle = isBackprop ? '#E11D48' : '#5B3DF5';
          ctx.fill();
        }
      }

      // Top-left Swiss loss sparkline card
      const spX = 16;
      const spY = 16;
      const spW = 78;
      const spH = 28;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(spX, spY, spW, spH);
      ctx.strokeStyle = '#E4E1D9';
      ctx.strokeRect(spX, spY, spW, spH);
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const loss = Math.exp(-u * 2.5) * 0.8 + Math.sin(u * 14 + t * 2) * 0.04;
        const x = spX + 4 + u * (spW - 8);
        const y = spY + spH - 5 - loss * (spH - 10);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#0D9488';
      ctx.lineWidth = 1.6;
      ctx.stroke();
    };

    // 02 CONTINUUM // NS2 — Full-Bleed Iridescent Silk Gallery Liquid Studio (#050712 void)
    const drawContinuum = (t: number) => {
      ctx.fillStyle = '#050712';
      ctx.fillRect(0, 0, width, height);

      const palette = [
        { core: 'rgba(139, 92, 246, 0.75)', glow: 'rgba(139, 92, 246, 0.16)' }, // Electric violet
        { core: 'rgba(45, 212, 191, 0.72)', glow: 'rgba(45, 212, 191, 0.14)' }, // Aquamarine
        { core: 'rgba(236, 72, 153, 0.68)', glow: 'rgba(236, 72, 153, 0.14)' }, // Rose-magenta
        { core: 'rgba(248, 250, 252, 0.55)', glow: 'rgba(248, 250, 252, 0.09)' }, // Pearl crest
      ];

      // Ambient fluid bloom plumes
      for (let p = 0; p < 4; p++) {
        const bx = width * (0.24 + p * 0.18) + Math.cos(t * 0.7 + p * 1.7) * 26;
        const by = height * (0.34 + (p % 2) * 0.3) + Math.sin(t * 0.9 + p * 1.4) * 22;
        const rad = Math.min(width, height) * 0.38;
        const grad = ctx.createRadialGradient(bx, by, 2, bx, by, rad);
        grad.addColorStop(0, palette[p].glow);
        grad.addColorStop(1, 'rgba(5, 7, 18, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, width, height);
      }

      // Silky vortex curl ribbons
      const ribbons = 12;
      for (let i = 0; i < ribbons; i++) {
        const c = palette[i % palette.length];
        const yBase = height * (0.18 + (i / (ribbons - 1)) * 0.64);
        ctx.beginPath();
        for (let s = 0; s <= 56; s++) {
          const u = s / 56;
          const x = u * width;
          const swirlA = Math.sin(u * 5.2 - t * 1.6 + i * 0.45) * 18;
          const swirlB = Math.cos(u * 9.5 + t * 1.1 - i * 0.3) * 9;
          const y = yBase + swirlA + swirlB;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = c.core;
        ctx.lineWidth = i % 4 === 3 ? 1.15 : 2.1;
        ctx.stroke();
      }
    };

    // 03 VECTOR // RL — Waymo Autonomous Proving Ground (#0B101B navy, #121A2B tarmac, #10B981 emerald, #818CF8 LiDAR)
    const drawVectorRL = (t: number) => {
      ctx.fillStyle = '#0B101B';
      ctx.fillRect(0, 0, width, height);
      drawGridBackdrop(24, 'rgba(203, 213, 225, 0.04)');

      const cx = width * 0.5;
      const cy = height * 0.52;
      const rx = width * 0.35;
      const ry = height * 0.31;

      const trackPoint = (u: number) => {
        const a = u * Math.PI * 2;
        const x = cx + Math.cos(a) * rx * (1 + 0.16 * Math.cos(a * 2));
        const y = cy + Math.sin(a) * ry * (1 - 0.14 * Math.sin(a * 3));
        return { x, y };
      };

      const steps = 84;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = trackPoint(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();

      // Clean #CBD5E1 curbs + #121A2B matte tarmac
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.45)';
      ctx.lineWidth = 31;
      ctx.stroke();

      ctx.strokeStyle = '#121A2B';
      ctx.lineWidth = 28;
      ctx.stroke();

      // Dashed centerline
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = trackPoint(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.setLineDash([5, 7]);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      const carOffsets = [0, 0.32, 0.66];
      for (let c = 0; c < carOffsets.length; c++) {
        const u = ((t * (0.14 + c * 0.01) + carOffsets[c]) % 1 + 1) % 1;
        const p = trackPoint(u);
        const pNext = trackPoint((u + 0.014) % 1);
        const heading = Math.atan2(pNext.y - p.y, pNext.x - p.x);

        // Translucent slate-rubber drift skid marks
        ctx.beginPath();
        for (let k = 0; k < 14; k++) {
          const ku = ((u - k * 0.006) % 1 + 1) % 1;
          const kp = trackPoint(ku);
          if (k === 0) ctx.moveTo(kp.x, kp.y);
          else ctx.lineTo(kp.x, kp.y);
        }
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Lead inspected vehicle: Waymo Emerald trajectory arc + soft Periwinkle 9-beam LiDAR fan
        if (c === 0) {
          for (let b = -4; b <= 4; b++) {
            const ba = heading + b * 0.26;
            const rayLen = 38 - Math.abs(b) * 3.5;
            const rxEnd = p.x + Math.cos(ba) * rayLen;
            const ryEnd = p.y + Math.sin(ba) * rayLen;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(rxEnd, ryEnd);
            ctx.strokeStyle = 'rgba(129, 140, 248, 0.42)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = '#818CF8';
            ctx.fillRect(rxEnd - 1, ryEnd - 1, 2, 2);
          }

          // Projected emerald steering trajectory arc ahead of lead car
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          for (let k = 1; k <= 10; k++) {
            const fp = trackPoint((u + k * 0.009) % 1);
            ctx.lineTo(fp.x, fp.y);
          }
          ctx.strokeStyle = '#34D399';
          ctx.lineWidth = 2;
          ctx.stroke();
        }

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(heading + (c === 0 ? Math.sin(t * 4) * 0.16 : 0));
        ctx.fillStyle = c === 0 ? '#10B981' : '#94A3B8';
        ctx.fillRect(-6, -3.5, 12, 7);
        ctx.restore();
      }
    };

    // 04 MONOLITH // DSP — Physical Anodized Aluminum Synth on warm stone #E6E3DC desk
    const drawMonolithDSP = (t: number) => {
      // Warm architectural stone desk
      ctx.fillStyle = '#E6E3DC';
      ctx.fillRect(0, 0, width, height);

      // Bead-blasted anodized silver aluminum unibody chassis
      const pad = 12;
      const cw = width - pad * 2;
      const ch = height - pad * 2;
      ctx.fillStyle = '#D6D3CC';
      ctx.fillRect(pad, pad, cw, ch);
      ctx.strokeStyle = '#2A2927';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(pad, pad, cw, ch);

      // Flush black hardened-glass OLED screen (top-left inside chassis)
      const ox = pad + 12;
      const oy = pad + 12;
      const ow = cw * 0.62;
      const oh = ch * 0.62;
      ctx.fillStyle = '#111214';
      ctx.fillRect(ox, oy, ow, oh);
      ctx.strokeStyle = '#2A2927';
      ctx.strokeRect(ox, oy, ow, oh);

      // 2.5D Chladni drum membrane inside OLED
      const grid = 11;
      const mcx = ox + ow * 0.5;
      const mcy = oy + oh * 0.38;
      const mw = ow * 0.68;
      const md = oh * 0.36;

      for (let z = 0; z < grid; z++) {
        ctx.beginPath();
        for (let x = 0; x < grid; x++) {
          const u = x / (grid - 1) - 0.5;
          const v = z / (grid - 1) - 0.5;
          const r = Math.sqrt(u * u + v * v);
          const env = Math.max(0, 1 - r * 2.05);
          const disp = Math.sin(u * Math.PI * 3) * Math.sin(v * Math.PI * 3) * Math.cos(t * 4.5) * env * 12;
          const px = mcx + u * mw * (1 - v * 0.22);
          const py = mcy + v * md - disp;
          if (x === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = z === 5 ? '#38BDF8' : 'rgba(248, 250, 252, 0.24)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Live FFT spectrum bars along OLED bottom
      const bars = 18;
      const barSpan = ow - 16;
      const barW = barSpan / bars - 1.5;
      for (let b = 0; b < bars; b++) {
        const amp = Math.max(0.12, Math.abs(Math.sin(t * 3.4 + b * 0.65)) * Math.exp(-b * 0.08));
        const bh = amp * (oh * 0.28);
        ctx.fillStyle = b < 5 ? '#C84B31' : '#D99B43';
        ctx.fillRect(ox + 8 + b * (barW + 1.5), oy + oh - 6 - bh, barW, bh);
      }

      // 4 OP-1 Field color-coded knurled encoders on right
      const encColors = ['#253B6E', '#B07D3B', '#6B7075', '#C84B31'];
      const exStart = ox + ow + 14;
      const ew = cw - ow - 38;
      const cols = 2;
      for (let i = 0; i < 4; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cxEnc = exStart + (col + 0.5) * (ew / cols);
        const cyEnc = oy + (row + 0.5) * (oh * 0.5);
        const rEnc = Math.min(ew / 4.6, oh * 0.17);
        ctx.beginPath();
        ctx.arc(cxEnc, cyEnc, rEnc, 0, Math.PI * 2);
        ctx.fillStyle = '#EAE7E1';
        ctx.fill();
        ctx.strokeStyle = '#2A2927';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        const ang = -Math.PI * 0.75 + (0.5 + 0.4 * Math.sin(t + i)) * Math.PI * 1.2;
        ctx.beginPath();
        ctx.moveTo(cxEnc, cyEnc);
        ctx.lineTo(cxEnc + Math.cos(ang) * rEnc * 0.85, cyEnc + Math.sin(ang) * rEnc * 0.85);
        ctx.strokeStyle = encColors[i];
        ctx.lineWidth = 2.4;
        ctx.stroke();
      }

      // Full-width recessed 6-string Karplus-Strong harp bed at bottom
      const hx = pad + 12;
      const hy = oy + oh + 10;
      const hw = cw - 24;
      const hh = ch - oh - 34;
      ctx.fillStyle = '#111214';
      ctx.fillRect(hx, hy, hw, hh);
      for (let s = 0; s < 6; s++) {
        const sy = hy + ((s + 0.8) / 6.6) * hh;
        const plucked = Math.floor(t * 1.4) % 6 === s;
        ctx.beginPath();
        for (let x = hx + 8; x <= hx + hw - 8; x += 6) {
          const u = (x - hx - 8) / Math.max(1, hw - 16);
          const amp = (plucked ? 3.2 : 0.8) * Math.sin(u * Math.PI);
          const y = sy + Math.sin(u * Math.PI * (s + 2) + t * (9 + s * 2)) * amp;
          if (x === hx + 8) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = plucked ? '#C84B31' : 'rgba(229, 173, 94, 0.55)';
        ctx.lineWidth = plucked ? 1.5 : 1;
        ctx.stroke();
      }
    };

    const draw = (t: number) => {
      if (kind === 'tensorforge') {
        drawTensorForge(t);
      } else if (kind === 'continuum') {
        drawContinuum(t);
      } else if (kind === 'vector') {
        drawVectorRL(t);
      } else {
        drawMonolithDSP(t);
      }
    };

    const tick = () => {
      time += activeRef.current ? 0.025 : 0.008;
      draw(time);
      rafId = requestAnimationFrame(tick);
    };

    if (reduced) {
      draw(1.8);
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
