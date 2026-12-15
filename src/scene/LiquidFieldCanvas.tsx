import { useEffect, useRef, useState } from 'react';
import { motionRef } from '../hooks/useMotionEngine';

const VERT_SRC = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  float x = -1.0 + float((gl_VertexID & 1) << 2);
  float y = -1.0 + float((gl_VertexID & 2) << 1);
  vUv = vec2(x, y) * 0.5 + 0.5;
  gl_Position = vec4(x, y, 0.0, 1.0);
}
`;

const FRAG_SRC = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uProgress;
uniform float uVelocity;
uniform float uMode; // 0 = Home liquid sculpture, 1 = Story horizon wave
uniform float uChapter;
uniform float uPortal;
uniform float uLightAct;

in vec2 vUv;
out vec4 fragColor;

float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

mat2 rot(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, -s, s, c);
}

float mapHome(vec3 p) {
  float aspectBias = step(1.15, uResolution.x / max(1.0, uResolution.y));
  // Shift focal mass gracefully right on wide desktop so hero headline breathes
  vec3 q = p - vec3(aspectBias * 0.85 * (1.0 - smoothstep(0.0, 0.25, uProgress)), 0.0, 0.0);
  q.xz *= rot(uTime * 0.16 + uProgress * 1.9 + uMouse.x * 0.25);
  q.yz *= rot(uMouse.y * 0.18 + sin(uTime * 0.22) * 0.12);

  float stretch = 1.0 + uPortal * 0.22 + abs(uVelocity) * 0.025;
  vec3 p1 = q - vec3(sin(uTime * 0.65) * 0.42 * stretch, cos(uTime * 0.5) * 0.28, 0.15);
  vec3 p2 = q - vec3(-sin(uTime * 0.55) * 0.48, sin(uTime * 0.72) * 0.34, -0.22);
  vec3 p3 = q - vec3(cos(uTime * 0.48) * 0.24, -cos(uTime * 0.6) * 0.38, sin(uTime * 0.5) * 0.34);

  float d = length(p1) - 0.78;
  d = smin(d, length(p2) - 0.62, 0.62);
  d = smin(d, length(p3) - 0.52, 0.55);
  // Subtle organic liquid surface ripple
  d += sin(q.x * 3.4 + uTime * 1.1) * cos(q.y * 3.1 - uTime * 0.8) * 0.024;
  return d * 0.85;
}

float mapStory(vec3 p) {
  float freq = 1.35 + uChapter * 0.18;
  float wave =
    sin(p.x * freq + uTime * 0.55 + uMouse.x * 0.8) *
    cos(p.z * (freq * 0.85) - uTime * 0.42 + uMouse.y * 0.6) * 0.36 +
    sin(p.x * 2.9 - p.z * 2.2 + uTime * 0.75) * 0.09;
  float floorSurf = p.y + 0.55 - wave;
  // Floating central focal droplet in Story Opening
  float orb = length(p - vec3(0.75, 0.18 + sin(uTime * 0.7) * 0.1, -0.4)) - 0.55;
  float orbWeight = 1.0 - smoothstep(0.0, 0.25, uProgress);
  return mix(floorSurf * 0.75, smin(floorSurf * 0.75, orb, 0.65), orbWeight);
}

float mapScene(vec3 p) {
  return uMode < 0.5 ? mapHome(p) : mapStory(p);
}

vec3 calcNormal(vec3 p) {
  const float h = 0.0012;
  const vec2 k = vec2(1.0, -1.0);
  return normalize(
    k.xyy * mapScene(p + k.xyy * h) +
    k.yyx * mapScene(p + k.yyx * h) +
    k.yxy * mapScene(p + k.yxy * h) +
    k.xxx * mapScene(p + k.xxx * h)
  );
}

vec3 aces(vec3 x) {
  return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / min(uResolution.x, uResolution.y);

  // Camera glides smoothly backward in middle sections so hero stays calm and uncluttered
  float midRecede = uMode < 0.5 ? sin(clamp(uProgress, 0.0, 1.0) * 3.14159) * 1.45 : 0.0;
  vec3 ro = vec3(uMouse.x * 0.22, uMouse.y * 0.14 + (uMode > 0.5 ? 0.55 : 0.0), (uMode > 0.5 ? 4.15 : 3.45) + midRecede - uPortal * 0.45);
  vec3 ta = vec3(uMode > 0.5 ? 0.0 : -0.32, uMode > 0.5 ? -0.35 : 0.0, 0.0);
  vec3 ww = normalize(ta - ro);
  vec3 uu = normalize(cross(ww, vec3(0.0, 1.0, 0.0)));
  vec3 vv = cross(uu, ww);
  vec3 rd = normalize(uv.x * uu + uv.y * vv + 1.65 * ww);

  vec3 bg = vec3(0.0025, 0.0025, 0.0032);
  vec3 col = bg;

  float t = 0.0;
  float hit = -1.0;
  for (int i = 0; i < 72; i++) {
    vec3 p = ro + rd * t;
    float d = mapScene(p);
    if (d < 0.002) {
      hit = t;
      break;
    }
    if (t > 12.0) break;
    t += d;
  }

  if (hit > 0.0) {
    vec3 p = ro + rd * hit;
    vec3 n = calcNormal(p);
    vec3 v = -rd;

    vec3 keyDir = normalize(vec3(1.6, 2.2, 1.8));
    vec3 rimDir = normalize(vec3(-2.0, -0.6, -1.2));

    float diff = max(dot(n, keyDir), 0.0);
    float rimDiff = max(dot(n, rimDir), 0.0);
    vec3 halfVec = normalize(keyDir + v);
    float spec = pow(max(dot(n, halfVec), 0.0), 42.0);
    float fresnel = pow(1.0 - max(dot(n, v), 0.0), 4.6);

    vec3 obsidian = vec3(0.007, 0.007, 0.011);
    vec3 boneLight = vec3(0.95, 0.93, 0.89);
    vec3 vermilion = vec3(1.0, 0.302, 0.11);

    float vermilionBoost = 0.72 + uPortal * 0.85;
    col = obsidian;
    col += diff * boneLight * 0.11;
    col += rimDiff * vec3(0.18, 0.19, 0.24) * 0.24;
    col += spec * boneLight * 0.28;
    col += fresnel * mix(boneLight * 0.36, vermilion, 0.6 + 0.3 * sin(uTime * 0.5)) * vermilionBoost;

    float fog = 1.0 - exp(-0.024 * hit * hit);
    col = mix(col, bg, fog);
  }

  // Attenuate smoothly during Gallery Bone light act and Story middle scroll for crisp typography contrast
  float scrollFade = uMode < 0.5
    ? mix(0.82, 0.16, smoothstep(0.10, 0.28, uProgress) * (1.0 - smoothstep(0.76, 0.92, uProgress)))
    : mix(0.42, 0.18, smoothstep(0.08, 0.40, uProgress));
  scrollFade *= (1.0 - uLightAct * 0.78);

  col = mix(bg, col, clamp(scrollFade + uPortal * 0.55, 0.10, 0.88));
  col = aces(col * 1.1);
  col = pow(col, vec3(1.0 / 2.2));
  fragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const s = gl.createShader(type);
  if (!s) throw new Error('Shader alloc failed');
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(s) || 'Compile error';
    gl.deleteShader(s);
    throw new Error(log);
  }
  return s;
}

export function LiquidFieldCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    if (!gl) {
      setFallback(true);
      return;
    }

    let prog: WebGLProgram;
    try {
      const vs = compile(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || 'Link error');
      }
    } catch {
      setFallback(true);
      return;
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);

    const uRes = gl.getUniformLocation(prog, 'uResolution');
    const uTime = gl.getUniformLocation(prog, 'uTime');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uProgress = gl.getUniformLocation(prog, 'uProgress');
    const uVelocity = gl.getUniformLocation(prog, 'uVelocity');
    const uMode = gl.getUniformLocation(prog, 'uMode');
    const uChapter = gl.getUniformLocation(prog, 'uChapter');
    const uPortal = gl.getUniformLocation(prog, 'uPortal');
    const uLightAct = gl.getUniformLocation(prog, 'uLightAct');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const w = Math.max(1, Math.floor(window.innerWidth * dpr));
      const h = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
    };

    resize();
    window.addEventListener('resize', resize);

    const onLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    const onRestored = () => setFallback(false);
    canvas.addEventListener('webglcontextlost', onLost);
    canvas.addEventListener('webglcontextrestored', onRestored);

    const start = performance.now();
    let mx = 0;
    let my = 0;
    let portalMix = 0;
    let lightMix = 0;
    let rafId = 0;

    const render = (now: number) => {
      const m = motionRef.current;
      mx += (m.mouseX - mx) * 0.08;
      my += (m.mouseY - my) * 0.08;
      portalMix += ((m.portalHover ? 1 : 0) - portalMix) * 0.1;
      lightMix += ((m.lightAct ? 1 : 0) - lightMix) * 0.08;

      const t = m.reducedMotion ? 1.5 : Math.max(0, (now - start) * 0.001);
      const chapter = m.storyHoverChapter ?? m.storyChapter;

      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform2f(uMouse, mx, my);
      gl.uniform1f(uProgress, m.progress);
      gl.uniform1f(uVelocity, m.smoothVelocity);
      gl.uniform1f(uMode, m.route === 'about' ? 1.0 : 0.0);
      gl.uniform1f(uChapter, chapter);
      gl.uniform1f(uPortal, portalMix);
      gl.uniform1f(uLightAct, lightMix);

      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (!m.reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(circle_at_70%_42%,rgba(255,77,28,0.14),rgba(18,18,22,0.9)_45%,#08080A_80%)]"
      />
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas
        ref={canvasRef}
        className="block h-full w-full"
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_74%_44%,transparent_18%,rgba(8,8,10,0.68)_82%)]" />
    </div>
  );
}
