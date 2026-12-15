export interface ProjectItem {
  id: 'aether-glsl' | 'kinetix-ui' | 'tensor-lens' | 'type-garden';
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
  previewKind: 'sdf' | 'spring' | 'attention' | 'garden';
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
    id: 'aether-glsl',
    index: '01',
    title: 'Aether GLSL',
    domain: 'WebGL2 / SDF Raymarching',
    year: '2026',
    role: 'Shader Architecture & UI',
    oneLiner:
      'Pure GLSL ES 3.00 signed-distance-field studio rendering smooth metaballs, gyroid lattices, twisted manifolds, and silk waves on a single fullscreen triangle.',
    naiveVsReal:
      'Shipping a 1 MB 3D library for faceted polygons creates heavy startup cost and rigid geometry. Raw WebGL2 with gl_VertexID triangle geometry, tetrahedral analytical normals, and polynomial smooth-min (smin) renders organic surfaces at 60 fps in < 80 kB gzipped.',
    tech: ['WebGL2', 'GLSL ES 3.00', 'Signed Distance Fields', 'ACES Filmic', 'TypeScript'],
    metrics: '0 Three.js deps · 96-step raymarcher · PNG export',
    liveUrl: './demos/aether-glsl/index.html',
    githubUrl: 'https://github.com/hirensansanwal/aether-glsl',
    previewKind: 'sdf',
  },
  {
    id: 'kinetix-ui',
    index: '02',
    title: 'Kinetix UI',
    domain: 'Spring Physics & Micro-UI',
    year: '2026',
    role: 'Interaction & Motion Engineering',
    oneLiner:
      'Direct-manipulation lab powered by a custom second-order spring solver: Fitts’s Law radial menu, orthogonal precision scrubber, curve path slider, and velocity dock.',
    naiveVsReal:
      'Linear CSS transitions and naive 1:1 mouse sliders break when users scrub curved paths or drag past bounds. Solving inverse X-projection along cubic Beziers, rubber-band overdrag, and time-scaled Euler springs (1× / 0.25× Slow-Mo) keeps gestures physically locked.',
    tech: ['TypeScript', 'Second-Order Springs', 'SVG Clip-Paths', 'ARIA Semantics', 'React 19'],
    metrics: '4 live studies · 0.25× slow-mo debugger · 0 motion libs',
    liveUrl: './demos/kinetix-ui/index.html',
    githubUrl: 'https://github.com/hirensansanwal/kinetix-ui',
    previewKind: 'spring',
  },
  {
    id: 'tensor-lens',
    index: '03',
    title: 'TensorLens',
    domain: 'Transformer Self-Attention',
    year: '2026',
    role: 'ML Math & Visual Systems',
    oneLiner:
      'First-principles TypeScript multi-head self-attention engine visualizing query-key attention arcs, N×N probability matrices, sinusoidal encodings, and Shannon entropy.',
    naiveVsReal:
      'Static attention heatmaps obscure how temperature scaling (τ) and positional encodings reshape routing across heads. Live scaled dot-product softmax((QKᵀ / √dₖ) / τ) with interactive query locking exposes multi-head specialization in real time.',
    tech: ['TypeScript', 'Scaled Dot-Product Attention', 'SVG Beams', 'React 19', 'Tailwind v4'],
    metrics: '4 specialized heads · live τ entropy · 0 ML deps',
    liveUrl: './demos/tensor-lens/index.html',
    githubUrl: 'https://github.com/hirensansanwal/tensor-lens',
    previewKind: 'attention',
  },
  {
    id: 'type-garden',
    index: '04',
    title: 'TypeGarden',
    domain: 'Generative Typography',
    year: '2025',
    role: 'Generative Canvas & Craft',
    oneLiner:
      'Interactive typography canvas where every keystroke weaves deterministic multi-strand botanical vines over and under high-resolution serif letterforms.',
    naiveVsReal:
      'Drawing foliage purely behind or on top of glyphs looks pasted on. A 3-pass sandwich compositing pipeline samples serif glyph masks and threads prefix-stable parametric stems through depth-sorted layers.',
    tech: ['React', 'TypeScript', 'Canvas 2D', 'Parametric Curves', 'Vite'],
    metrics: '3-pass depth compositing · prefix-stable growth',
    liveUrl: 'https://hirensansanwal.github.io/TypeGarden/',
    githubUrl: 'https://github.com/hirensansanwal/TypeGarden',
    previewKind: 'garden',
  },
];

export const ARCHIVE_REPOS: ArchiveRepo[] = [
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
    kicker: 'BEAT 01 · VISUAL FORM',
    title: 'Started with light, form, and',
    emphasis: 'composition.',
    body: 'Before writing production TypeScript, I learned graphic design and 3D object studies—discovering how proportion, negative space, and rim lighting turn raw shapes into quiet visual tension.',
    codeTitle: 'optics.fresnel.glsl',
    code: [
      'float fresnel = pow(1.0 - max(dot(N, V), 0.0), 3.2);',
      'vec3 rim = mix(boneInk, signalVermilion, fresnel);',
      'fragColor = vec4(acesToneMap(col + rim), 1.0);',
    ],
  },
  {
    index: '02',
    kicker: 'BEAT 02 · MOTION PHYSICS',
    title: 'Interfaces should obey',
    emphasis: 'real physics.',
    body: 'Static layouts forget how physical objects move. Integrating Lenis inertia, GSAP scrubbed timelines, and second-order Euler springs made every interaction interruptible and weighted.',
    codeTitle: 'spring.step.ts',
    code: [
      'const force = -k * (x - target) - c * vel;',
      'vel += force * (dt * timeScale);',
      'x += vel * (dt * timeScale);',
    ],
  },
  {
    index: '03',
    kicker: 'BEAT 03 · CS & AI FOUNDATIONS',
    title: 'Rishihood University ·',
    emphasis: 'NST.',
    body: 'Studying Computer Science & Artificial Intelligence at Newton School of Technology, Rishihood University—translating algorithms, linear algebra, and neural architectures into transparent code.',
    codeTitle: 'attention.softmax.ts',
    code: [
      'const logit = dot(Q[i], K[j]) / Math.sqrt(d_k);',
      'const weight = exp(logit / tau) / sumExp;',
      'const entropy = -sum(p * log2(p));',
    ],
  },
  {
    index: '04',
    kicker: 'BEAT 04 · LIVE SHIPS',
    title: 'Every project runs',
    emphasis: 'live in browser.',
    body: 'Zero slide decks, zero placeholder screenshots. From WebGL2 SDF raymarching to Transformer attention routing and generative typography, every work executes cleanly right here.',
    codeTitle: 'ship.manifest.ts',
    code: [
      'const suite = [AetherGLSL, KinetixUI, TensorLens, TypeGarden];',
      'assert(suite.every((app) => app.runsLive && app.strictTS));',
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
    metric: '0 Deps',
    title: 'Aether GLSL — Pure WebGL2 SDF Raymarching Studio',
    context: '4 analytical signed-distance worlds with tetrahedral normals & ACES tone mapping',
    tag: 'SHADERS',
  },
  {
    index: '03',
    metric: '0.25×',
    title: 'Kinetix UI — Second-Order Spring & Interaction Lab',
    context: 'Fitts radial menu, orthogonal precision scrubbing & Bezier inverse projection',
    tag: 'MOTION',
  },
  {
    index: '04',
    metric: '4 Heads',
    title: 'TensorLens — Scaled Dot-Product Attention Visualizer',
    context: 'Pure TypeScript Q/K/V matrix projection, temperature entropy & N×N heatmaps',
    tag: 'AI / ML',
  },
  {
    index: '05',
    metric: '3-Pass',
    title: 'TypeGarden — Generative Botanical Serif Canvas',
    context: 'Prefix-stable parametric vines woven over and under live serif glyph masks',
    tag: 'CANVAS',
  },
];
