export interface ProjectItem {
  id: 'tensorforge' | 'continuum-ns2' | 'vector-rl' | 'monolith-dsp';
  index: string;
  title: string;
  domain: string;
  year: string;
  role: string;
  oneLiner: string;
  naiveVsReal: string;
  tech: string[];
  metrics: string;
  liveUrl: string;
  githubUrl: string;
  previewKind: 'tensorforge' | 'continuum' | 'vector' | 'monolith';
}

export interface ArchiveRepo {
  id: string;
  title: string;
  category: string;
  oneLiner: string;
  tech: string[];
  githubUrl: string;
  liveUrl?: string;
}

export interface CapabilityPillar {
  index: string;
  title: string;
  summary: string;
  details: string[];
}

export interface StoryChapterMeta {
  id: string;
  index: string;
  title: string;
  subtitle: string;
}

export interface JourneyPanel {
  index: string;
  kicker: string;
  title: string;
  emphasis: string;
  body: string;
  codeTitle: string;
  code: string[];
}

export interface ProofRow {
  index: string;
  metric: string;
  title: string;
  context: string;
  tag: string;
}

export const OWNER = {
  name: 'Hirenya Sansanwal',
  shortName: 'Hirenya',
  role: 'CS & AI Student · Creative Engineer',
  storyTagline: 'Student by day, creator every day.',
  storyMotto: 'Learning constantly, creating intentionally.',
  university: 'Rishihood University',
  institute: 'Newton School of Technology',
  degree: 'B.Tech in Computer Science & Artificial Intelligence',
  email: 'hirenyasansanwal@gmail.com',
  github: 'https://github.com/hirensansanwal',
  linkedin: '',
} as const;

export const PROJECTS: ProjectItem[] = [
  {
    id: 'tensorforge',
    index: '01',
    title: 'TENSORFORGE',
    domain: 'Autograd Transformer & WebGL2',
    year: '2026',
    role: 'ML Kernels, WebWorker & WebGL2 Lab',
    oneLiner:
      'Daylight Swiss AI Lab running a ~60.5K-param micro-GPT in pure Float32Array WebWorker kernels, paired with a live 3D WebGL2 Transformer topology & Checkpoint Time-Travel.',
    naiveVsReal:
      'Running autograd on the UI thread or allocating JS objects per tensor stalls frames via garbage collection. Pre-allocating contiguous Float32Array tapes in a WebWorker with exact analytical LayerNorm/GELU/softmax backward passes, global L2 clipping, and 18 Hz Transferable telemetry keeps 3D WebGL2 causal arc rendering locked at 60 fps.',
    tech: ['TypeScript', 'Float32Array Kernels', 'WebWorker', 'WebGL2', 'AdamW', 'React 19'],
    metrics: '0 ML deps · 32/32 gradcheck · 18 Hz Transferable',
    liveUrl: './demos/tensorforge/index.html',
    githubUrl: 'https://github.com/hirensansanwal/tensorforge',
    previewKind: 'tensorforge',
  },
  {
    id: 'continuum-ns2',
    index: '02',
    title: 'CONTINUUM // NS2',
    domain: 'WebGL2 Navier-Stokes & Optics',
    year: '2026',
    role: 'GPGPU Fluid Solver & Gallery Optics',
    oneLiner:
      'Full-bleed WebGL2 incompressible Navier-Stokes liquid studio featuring screen-space silk crest shading, Wind Tunnel airfoil streamlines, and an opt-in PDE X-Ray inspector.',
    naiveVsReal:
      '8-bit RGBA8 pressure textures fail Jacobi Poisson convergence and gl.NEAREST sampling causes stair-stepped isoline stippling. Ping-ponging RGBA16F FBOs (256² sim / 1024² dye) with a single-pass Neumann wall stencil, 36-iter Jacobi projection, and 4-tap manual bilinear isoline sampling produces silky streamlines and crisp pressure contours.',
    tech: ['WebGL2', 'GLSL ES 3.00', 'RGBA16F FBOs', 'Navier-Stokes', 'ACES Filmic', 'TypeScript'],
    metrics: '15 GLSL shaders · RGBA16F 256² sim · 36-iter Jacobi',
    liveUrl: './demos/continuum-ns2/index.html',
    githubUrl: 'https://github.com/hirensansanwal/continuum-ns2',
    previewKind: 'continuum',
  },
  {
    id: 'vector-rl',
    index: '03',
    title: 'VECTOR // RL',
    domain: 'TD3 Actor-Critic & Drift Physics',
    year: '2026',
    role: 'RL Engine, Vehicle Physics & Proving Ground',
    oneLiner:
      'Autonomous proving ground where 8 agents train a Twin-Critic TD3-Lite policy live with 9-beam LiDAR, 2D Dynamic Bicycle drift physics, projected steering arcs, and a custom Track Pen.',
    naiveVsReal:
      'Kinematic point-mass cars cannot drift, and naive nearest-point rewards encourage cross-lane teleportation or parking. Modeling front/rear tire slip angles (αf, αr, β) with Pacejka-lite lateral saturation, a local-window monotonic progress reward with anti-park penalty, and a 16,384-slot Float32Array Replay Buffer stabilizes live TD3 convergence.',
    tech: ['TypeScript', 'TD3-Lite RL', '2D Bicycle Drift', 'Catmull-Rom Spline', 'Canvas 2D', 'React 19'],
    metrics: '8 parallel agents · 16,384 replay buffer · 0 ML deps',
    liveUrl: './demos/vector-rl/index.html',
    githubUrl: 'https://github.com/hirensansanwal/vector-rl',
    previewKind: 'vector',
  },
  {
    id: 'monolith-dsp',
    index: '04',
    title: 'MONOLITH // DSP',
    domain: 'AudioWorklet PDE Synth & FFT',
    year: '2026',
    role: 'AudioWorklet DSP, Acoustics & Hardware UI',
    oneLiner:
      'Tactile anodized-aluminum 48 kHz AudioWorklet synthesizer combining a 6-string Karplus-Strong waveguide harp, a 36×36 2D FDTD drum membrane, and a custom Radix-2 FFT OLED.',
    naiveVsReal:
      'Using ScriptProcessor, tone libraries, or AnalyserNode hides sample-level physics and stalls on GC. Running an inline-Blob 48 kHz AudioWorklet with 1st-order Thiran allpass fractional delay, a CFL-clamped 24 kHz 2D FDTD membrane Hermite-upsampled to 48 kHz, zero-GC Transferable double-buffers, and a custom N=1024 Cooley-Tukey FFT guarantees glitch-free synthesis.',
    tech: ['WebAudio Worklet', '2D FDTD PDE', 'Karplus-Strong', 'Radix-2 FFT', 'TypeScript', 'React 19'],
    metrics: '48 kHz AudioWorklet · 36×36 FDTD · N=1024 Radix-2 FFT',
    liveUrl: './demos/monolith-dsp/index.html',
    githubUrl: 'https://github.com/hirensansanwal/monolith-dsp',
    previewKind: 'monolith',
  },
];

export const ARCHIVE_REPOS: ArchiveRepo[] = [
  {
    id: 'type-garden',
    title: 'TypeGarden',
    category: 'Generative Typography',
    oneLiner:
      'Interactive typography canvas weaving 3-pass depth-sorted botanical vines over and under live serif glyph masks.',
    tech: ['React', 'TypeScript', 'Canvas 2D', 'Parametric Curves', 'Vite'],
    githubUrl: 'https://github.com/hirensansanwal/TypeGarden',
    liveUrl: 'https://hirensansanwal.github.io/TypeGarden/',
  },
  {
    id: 'campus-delivery-matrix',
    title: 'campus-delivery-matrix',
    category: 'Full-Stack Logistics',
    oneLiner: 'Full-stack JavaScript + Prisma delivery coordination platform with automated tests.',
    tech: ['Node.js', 'Prisma', 'REST API', 'Tests'],
    githubUrl: 'https://github.com/hirensansanwal/campus-delivery-matrix',
  },
  {
    id: 'minimalist-2048-',
    title: 'minimalist-2048-',
    category: 'Interactive Web App',
    oneLiner: 'GPU-animated accessible 2048 built with React 19 and strict TypeScript precision.',
    tech: ['React 19', 'TypeScript', 'GPU Transforms', 'A11y'],
    githubUrl: 'https://github.com/hirensansanwal/minimalist-2048-',
    liveUrl: 'https://hirensansanwal.github.io/minimalist-2048-/',
  },
];

export const CAPABILITIES: CapabilityPillar[] = [
  {
    index: '01',
    title: 'Real-Time Graphics & Shaders',
    summary:
      'Authoring custom GLSL ES 3.00 raymarchers, signed distance fields, Fresnel dispersion, and high-DPI 2D canvas systems without heavy runtime overhead.',
    details: ['WebGL2 & GLSL ES 3.00', 'SDF Raymarching', 'Canvas 2D Pipelines', 'ACES Tone Mapping'],
  },
  {
    index: '02',
    title: 'Tactile Interaction & Motion',
    summary:
      'Choreographing scroll-scrubbed stories, velocity-coupled typography, dual-layer magnetic controls, and spring-damped UI that honors reduced-motion accessibility.',
    details: ['GSAP ScrollTrigger', 'Lenis Smooth Inertia', 'Second-Order Springs', 'WCAG AA Keyboard UI'],
  },
  {
    index: '03',
    title: 'First-Principles AI & Systems',
    summary:
      'Building neural attention math, optimization loops, and type-safe full-stack software from scratch so every abstraction is deeply understood.',
    details: ['TypeScript & React 19', 'Transformer Math', 'Node.js & Prisma', 'Automated Verification'],
  },
];

export const STORY_CHAPTERS: StoryChapterMeta[] = [
  {
    id: 'story-00',
    index: '00',
    title: 'Opening',
    subtitle: 'Where visual curiosity became engineering discipline.',
  },
  {
    id: 'story-01',
    index: '01',
    title: 'The Journey',
    subtitle: 'Four beats from graphic form to real-time systems.',
  },
  {
    id: 'story-02',
    index: '02',
    title: 'Live Craft Stage',
    subtitle: 'Three edge-to-edge instruments you can inspect in slow motion.',
  },
  {
    id: 'story-03',
    index: '03',
    title: 'Proof of Craft',
    subtitle: 'Academic grounding and verified in-browser software.',
  },
  {
    id: 'story-04',
    index: '04',
    title: "What's Next",
    subtitle: 'Open to creative engineering & AI internships.',
  },
];

export const JOURNEY_PANELS: JourneyPanel[] = [
  {
    index: '01',
    kicker: 'BEAT 01 · VISUAL FORM & OPTICS',
    title: 'Started with light, fluid, and',
    emphasis: 'composition.',
    body: 'Before writing production TypeScript, I studied 3D form, proportion, and rim lighting—evolving from static compositions into real-time RGBA16F Navier-Stokes solvers and inverse-Jacobian refractive caustics.',
    codeTitle: 'optics.caustics.glsl',
    code: [
      'float jac = abs(det(mat2(1.0) - eta * hessianRho(uv)));',
      'vec3 col = beerLambert(rho) * (I0 / max(jac, 0.12));',
      'fragColor = vec4(acesToneMap(col), 1.0);',
    ],
  },
  {
    index: '02',
    kicker: 'BEAT 02 · PHYSICAL SYSTEMS',
    title: 'Software should obey',
    emphasis: 'real physics.',
    body: 'Whether solving 2D FDTD wave PDEs at 48 kHz inside an AudioWorklet or integrating Pacejka-lite tire slip angles in a Dynamic Bicycle model, grounding motion and acoustics in continuous math makes systems feel alive.',
    codeTitle: 'fdtd.membrane.ts',
    code: [
      'const lap = u[n] + u[s] + u[e] + u[w] - 4 * u[c];',
      'const uNext = (2 * u[c] - uPrev[c] + lambdaSq * lap) * damp;',
      'out[i] = Math.tanh(hermite4pt(uNext));',
    ],
  },
  {
    index: '03',
    kicker: 'BEAT 03 · CS & AI FOUNDATIONS',
    title: 'Rishihood University ·',
    emphasis: 'NST.',
    body: 'Studying Computer Science & Artificial Intelligence at Newton School of Technology, Rishihood University—implementing analytical Transformer autograd, AdamW, and Twin-Critic TD3-Lite in zero-GC Float32Arrays.',
    codeTitle: 'microgpt.grad.ts',
    code: [
      'const dLogits = softmaxProb - oneHotTarget;',
      'globalClipL2(grads, 1.0);',
      'adamWStep(params, grads, m, v, lr, weightDecay);',
    ],
  },
  {
    index: '04',
    kicker: 'BEAT 04 · LIVE SHIPS',
    title: 'Every system runs',
    emphasis: 'live in browser.',
    body: 'Zero slide decks, zero mocked telemetry. From WebWorker Transformer backprop and GPU Navier-Stokes to 8-agent TD3 drift racing and 48 kHz acoustic synthesis, every instrument executes live right here.',
    codeTitle: 'ship.manifest.ts',
    code: [
      'const suite = [TensorForge, ContinuumNS2, VectorRL, MonolithDSP];',
      'assert(suite.every((app) => app.runsLive && app.zeroMockMath));',
      '// Learning constantly, creating intentionally.',
    ],
  },
];

export const PROOF_LEDGER: ProofRow[] = [
  {
    index: '01',
    metric: 'B.Tech',
    title: 'CS & Artificial Intelligence · Rishihood University (NST)',
    context: 'Newton School of Technology — DSA, Linear Algebra, Neural Architectures & Systems',
    tag: 'EDUCATION',
  },
  {
    index: '02',
    metric: '32/32',
    title: 'TENSORFORGE — Pure Float32Array Micro-GPT & 3D WebGL2 HUD',
    context: '~60.9K-param causal Transformer in WebWorker with finite-diff verified analytical backprop',
    tag: 'AUTOGRAD / 3D',
  },
  {
    index: '03',
    metric: 'RGBA16F',
    title: 'CONTINUUM // NS2 — WebGL2 Navier-Stokes & Caustic Optics Lab',
    context: '15 GLSL ES 3.00 shaders, 36-iter Jacobi Poisson, Neumann walls & PDE X-Ray Curtain',
    tag: 'GPGPU / CFD',
  },
  {
    index: '04',
    metric: '8 Agents',
    title: 'VECTOR // RL — Multi-Agent TD3-Lite & Dynamic Bicycle Drift Lab',
    context: '16,384-slot Float32Array replay buffer, 9-beam LiDAR & live Critic Q(s,a) scope',
    tag: 'RL / PHYSICS',
  },
  {
    index: '05',
    metric: '48 kHz',
    title: 'MONOLITH // DSP — AudioWorklet Acoustic Physics & FFT Rack',
    context: '6-string Thiran Karplus-Strong harp, 36×36 2D FDTD drum & N=1024 Radix-2 FFT',
    tag: 'DSP / PDE',
  },
];
