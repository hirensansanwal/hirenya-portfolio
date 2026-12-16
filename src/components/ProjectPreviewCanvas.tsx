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

    const drawGridBackdrop = (step: number, alpha: number) => {
      ctx.strokeStyle = `rgba(242, 239, 233, ${alpha})`;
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

    const drawTensorForge = (t: number) => {
      drawGridBackdrop(28, 0.035);

      const layers = 5;
      const cx = width * 0.46;
      const cy = height * 0.5;
      const slabW = Math.min(width * 0.12, 46);
      const slabH = Math.min(height * 0.44, 108);
      const span = Math.min(width * 0.68, 290);
      const startX = cx - span * 0.5;

      // Subtle back-to-front neural slabs with instanced activation voxels
      const layerAnchors: { x: number; y: number }[][] = [];
      for (let l = 0; l < layers; l++) {
        const lx = startX + (l / (layers - 1)) * span;
        const tiltY = Math.sin(t * 0.7 + l * 0.6) * 4;
        const ly = cy + tiltY;

        // Isometric parallelogram slab
        const skew = 14;
        ctx.beginPath();
        ctx.moveTo(lx - slabW * 0.42, ly - slabH * 0.5 + skew);
        ctx.lineTo(lx + slabW * 0.42, ly - slabH * 0.5 - skew);
        ctx.lineTo(lx + slabW * 0.42, ly + slabH * 0.5 - skew);
        ctx.lineTo(lx - slabW * 0.42, ly + slabH * 0.5 + skew);
        ctx.closePath();
        ctx.fillStyle = l === 2 ? 'rgba(255, 77, 28, 0.08)' : 'rgba(56, 189, 248, 0.05)';
        ctx.fill();
        ctx.strokeStyle = l === 2 ? 'rgba(255, 77, 28, 0.55)' : 'rgba(242, 239, 233, 0.18)';
        ctx.lineWidth = 1;
        ctx.stroke();

        // Activation voxels
        const nodes: { x: number; y: number }[] = [];
        const rows = 5;
        const cols = 3;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const u = (c + 0.5) / cols - 0.5;
            const v = (r + 0.5) / rows - 0.5;
            const nx = lx + u * slabW * 0.62;
            const ny = ly + v * slabH * 0.76 - u * skew * 1.4;
            const energy = 0.5 + 0.5 * Math.sin(t * 2.6 - l * 0.8 + r * 0.9 + c * 1.3);
            if (c === 1) nodes.push({ x: nx, y: ny });
            ctx.fillStyle =
              energy > 0.72
                ? `rgba(255, 77, 28, ${0.4 + energy * 0.6})`
                : `rgba(56, 189, 248, ${0.18 + energy * 0.55})`;
            const size = 2.2 + energy * 2.2;
            ctx.fillRect(nx - size * 0.5, ny - size * 0.5, size, size);
          }
        }
        layerAnchors.push(nodes);
      }

      // Forward & backprop Bezier attention conduits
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
          const isBackprop = (l + i) % 2 === 1;
          ctx.strokeStyle = isBackprop ? 'rgba(255, 77, 28, 0.42)' : 'rgba(56, 189, 248, 0.32)';
          ctx.lineWidth = 1.1;
          ctx.stroke();

          // Traveling pulse bead
          const phase = ((t * (isBackprop ? -0.65 : 0.75) + l * 0.27 + i * 0.19) % 1 + 1) % 1;
          const inv = 1 - phase;
          const px = inv * inv * p0.x + 2 * inv * phase * midX + phase * phase * p1.x;
          const py = inv * inv * p0.y + 2 * inv * phase * arcY + phase * phase * p1.y;
          ctx.beginPath();
          ctx.arc(px, py, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = isBackprop ? '#FF4D1C' : '#38BDF8';
          ctx.fill();
        }
      }

      // Live loss sparkline corner strip (top-left to avoid badges/captions)
      const spX = 18;
      const spY = 18;
      const spW = 74;
      const spH = 26;
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.18)';
      ctx.strokeRect(spX, spY, spW, spH);
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        const loss = Math.exp(-u * 2.5) * 0.8 + Math.sin(u * 14 + t * 2) * 0.05;
        const x = spX + 3 + u * (spW - 6);
        const y = spY + spH - 4 - loss * (spH - 8);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#FF4D1C';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    };

    const drawContinuum = (t: number) => {
      const splitX = width * (0.56 + Math.sin(t * 0.45) * 0.14);
      const obsX = width * 0.27;
      const obsY = height * 0.5;
      const obsR = Math.min(width, height) * 0.095;

      // Left of curtain: glowing thermal / caustic streamlines around bluff cylinder
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, splitX, height);
      ctx.clip();

      const lanes = 13;
      for (let i = 0; i < lanes; i++) {
        const y0 = height * (0.14 + (i / (lanes - 1)) * 0.72);
        const distFromCenter = (y0 - obsY) / Math.max(1, obsR);
        ctx.beginPath();
        for (let s = 0; s <= 48; s++) {
          const u = s / 48;
          const x = u * width;
          const dx = x - obsX;
          const wake = x > obsX ? Math.min(1, dx / (width * 0.38)) : 0;
          const repel = Math.exp(-(dx * dx) / (obsR * obsR * 2.6)) * Math.sign(distFromCenter || 1) * obsR * 0.95 / (1 + Math.abs(distFromCenter) * 0.7);
          const vortex =
            wake *
            Math.sin(x * 0.042 - t * 4.2 + (distFromCenter >= 0 ? 0 : Math.PI)) *
            Math.exp(-Math.abs(distFromCenter) * 0.36) *
            20;
          const y = y0 + repel + vortex;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        const heat = 1 - Math.min(1, Math.abs(distFromCenter) * 0.25);
        ctx.strokeStyle =
          i % 3 === 0
            ? `rgba(255, 77, 28, ${0.28 + heat * 0.62})`
            : i % 3 === 1
              ? `rgba(255, 176, 32, ${0.22 + heat * 0.45})`
              : `rgba(56, 189, 248, ${0.2 + heat * 0.4})`;
        ctx.lineWidth = i % 3 === 0 ? 2 : 1.2;
        ctx.stroke();
      }
      ctx.restore();

      // Right of curtain: PDE X-Ray velocity quiver + pressure contour isolines
      ctx.save();
      ctx.beginPath();
      ctx.rect(splitX, 0, width - splitX, height);
      ctx.clip();
      drawGridBackdrop(22, 0.05);

      const cols = 14;
      const rows = 8;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const gx = ((c + 0.5) / cols) * width;
          const gy = ((r + 0.5) / rows) * height;
          if (gx < splitX + 6) continue;
          const phase = gx * 0.038 - t * 3.8 + gy * 0.02;
          const angle = Math.sin(phase) * 0.55;
          const len = 9 + Math.cos(phase * 0.7) * 3.5;
          const ex = gx + Math.cos(angle) * len;
          const ey = gy + Math.sin(angle) * len;
          ctx.beginPath();
          ctx.moveTo(gx, gy);
          ctx.lineTo(ex, ey);
          ctx.strokeStyle = Math.abs(angle) > 0.32 ? '#FF4D1C' : 'rgba(56, 189, 248, 0.78)';
          ctx.lineWidth = 1.3;
          ctx.stroke();
          ctx.fillStyle = '#F2EFE9';
          ctx.fillRect(ex - 1, ey - 1, 2, 2);
        }
      }
      ctx.restore();

      // Solid obstacle body
      ctx.beginPath();
      ctx.arc(obsX, obsY, obsR, 0, Math.PI * 2);
      ctx.fillStyle = '#14151B';
      ctx.fill();
      ctx.strokeStyle = '#F2EFE9';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Vertical X-Ray split curtain line
      ctx.beginPath();
      ctx.setLineDash([4, 4]);
      ctx.moveTo(splitX, 12);
      ctx.lineTo(splitX, height - 12);
      ctx.strokeStyle = '#FF4D1C';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.setLineDash([]);
    };

    const drawVectorRL = (t: number) => {
      drawGridBackdrop(24, 0.045);

      const cx = width * 0.5;
      const cy = height * 0.5;
      const rx = width * 0.34;
      const ry = height * 0.3;

      const trackPoint = (u: number) => {
        const a = u * Math.PI * 2;
        const x = cx + Math.cos(a) * rx * (1 + 0.18 * Math.cos(a * 2));
        const y = cy + Math.sin(a) * ry * (1 - 0.14 * Math.sin(a * 3));
        return { x, y };
      };

      // Track asphalt ribbon + double glowing rails
      const steps = 84;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = trackPoint(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.09)';
      ctx.lineWidth = 28;
      ctx.stroke();

      ctx.strokeStyle = 'rgba(0, 229, 255, 0.42)';
      ctx.lineWidth = 31;
      ctx.stroke();

      ctx.strokeStyle = '#0D0D11';
      ctx.lineWidth = 27;
      ctx.stroke();

      // Center racing dashed line
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const p = trackPoint(i / steps);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.closePath();
      ctx.setLineDash([5, 7]);
      ctx.strokeStyle = 'rgba(242, 239, 233, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.setLineDash([]);

      // Drift skid marks & 3 autonomous cars with 9-beam LiDAR fans
      const carOffsets = [0, 0.31, 0.64];
      for (let c = 0; c < carOffsets.length; c++) {
        const u = ((t * (0.14 + c * 0.012) + carOffsets[c]) % 1 + 1) % 1;
        const p = trackPoint(u);
        const pNext = trackPoint((u + 0.012) % 1);
        const heading = Math.atan2(pNext.y - p.y, pNext.x - p.x);

        // Trailing drift skid ribbon
        ctx.beginPath();
        for (let k = 0; k < 14; k++) {
          const ku = ((u - k * 0.006) % 1 + 1) % 1;
          const kp = trackPoint(ku);
          if (k === 0) ctx.moveTo(kp.x, kp.y);
          else ctx.lineTo(kp.x, kp.y);
        }
        ctx.strokeStyle = c === 0 ? 'rgba(255, 77, 28, 0.55)' : 'rgba(0, 229, 255, 0.28)';
        ctx.lineWidth = c === 0 ? 3 : 2;
        ctx.stroke();

        // 9-beam LiDAR fan on lead car
        if (c === 0) {
          for (let b = -4; b <= 4; b++) {
            const ba = heading + b * 0.28;
            const rayLen = 36 - Math.abs(b) * 3.5;
            const rxEnd = p.x + Math.cos(ba) * rayLen;
            const ryEnd = p.y + Math.sin(ba) * rayLen;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(rxEnd, ryEnd);
            ctx.strokeStyle = b === 0 ? 'rgba(255, 77, 28, 0.72)' : 'rgba(0, 229, 255, 0.35)';
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.fillStyle = '#00E5FF';
            ctx.fillRect(rxEnd - 1.2, ryEnd - 1.2, 2.4, 2.4);
          }
        }

        // Car chassis oriented along slip angle
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(heading + (c === 0 ? Math.sin(t * 4) * 0.24 : 0));
        ctx.fillStyle = c === 0 ? '#FF4D1C' : '#F2EFE9';
        ctx.fillRect(-6, -3.5, 12, 7);
        ctx.restore();
      }
    };

    const drawMonolithDSP = (t: number) => {
      drawGridBackdrop(26, 0.03);

      // 2.5D Chladni vibrating drum membrane mesh
      const grid = 13;
      const cx = width * 0.5;
      const cy = height * 0.41;
      const meshW = Math.min(width * 0.64, 220);
      const meshD = Math.min(height * 0.34, 92);

      const project = (gx: number, gz: number, disp: number) => {
        const u = gx / (grid - 1) - 0.5;
        const v = gz / (grid - 1) - 0.5;
        const px = cx + u * meshW * (1 - v * 0.22);
        const py = cy + v * meshD - disp;
        return { x: px, y: py };
      };

      const dispAt = (gx: number, gz: number) => {
        const u = gx / (grid - 1) - 0.5;
        const v = gz / (grid - 1) - 0.5;
        const r = Math.sqrt(u * u + v * v);
        const env = Math.max(0, 1 - r * 2.05);
        return (
          Math.sin(u * Math.PI * 3) *
          Math.sin(v * Math.PI * 3) *
          Math.cos(t * 4.5) *
          env *
          26
        );
      };

      for (let z = 0; z < grid; z++) {
        ctx.beginPath();
        for (let x = 0; x < grid; x++) {
          const pt = project(x, z, dispAt(x, z));
          if (x === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = z === 6 ? 'rgba(255, 77, 28, 0.88)' : 'rgba(242, 239, 233, 0.28)';
        ctx.lineWidth = z === 6 ? 1.6 : 1;
        ctx.stroke();
      }
      for (let x = 0; x < grid; x++) {
        ctx.beginPath();
        for (let z = 0; z < grid; z++) {
          const pt = project(x, z, dispAt(x, z));
          if (z === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = x === 6 ? 'rgba(255, 176, 32, 0.72)' : 'rgba(242, 239, 233, 0.16)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 6 illuminated Karplus-Strong harp strings + FFT spectrum bars below
      const baseY = height * 0.68;
      for (let s = 0; s < 6; s++) {
        const sy = baseY + s * 6.5;
        const activeStr = Math.floor(t * 1.4) % 6 === s;
        ctx.beginPath();
        for (let x = 26; x <= width - 26; x += 6) {
          const u = (x - 26) / Math.max(1, width - 52);
          const amp = (activeStr ? 5.2 : 1.4) * Math.sin(u * Math.PI);
          const y = sy + Math.sin(u * Math.PI * (s + 2) + t * (8 + s * 2)) * amp;
          if (x === 26) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = activeStr ? '#FF4D1C' : 'rgba(242, 239, 233, 0.34)';
        ctx.lineWidth = activeStr ? 1.7 : 1;
        ctx.stroke();
      }
    };

    const draw = (t: number) => {
      ctx.fillStyle = '#0D0D11';
      ctx.fillRect(0, 0, width, height);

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
