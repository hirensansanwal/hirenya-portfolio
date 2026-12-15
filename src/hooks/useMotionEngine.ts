import { useEffect, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export type AppRoute = 'home' | 'about';

export interface MotionState {
  progress: number;
  velocity: number;
  smoothVelocity: number;
  mouseX: number;
  mouseY: number;
  route: AppRoute;
  lightAct: boolean;
  storyChapter: number;
  storyHoverChapter: number | null;
  portalHover: boolean;
  reducedMotion: boolean;
}

function initialRoute(): AppRoute {
  if (typeof window !== 'undefined' && window.location.hash === '#/about') {
    return 'about';
  }
  return 'home';
}

export const motionRef: { current: MotionState } = {
  current: {
    progress: 0,
    velocity: 0,
    smoothVelocity: 0,
    mouseX: 0,
    mouseY: 0,
    route: initialRoute(),
    lightAct: false,
    storyChapter: 0,
    storyHoverChapter: null,
    portalHover: false,
    reducedMotion: false,
  },
};

type BoolListener = (v: boolean) => void;
type NumListener = (v: number) => void;

const lightActListeners = new Set<BoolListener>();
const chapterListeners = new Set<NumListener>();

let lenisInstance: Lenis | null = null;

export function setLightAct(active: boolean) {
  if (motionRef.current.lightAct === active) return;
  motionRef.current.lightAct = active;
  lightActListeners.forEach((cb) => cb(active));
}

export function setStoryChapter(idx: number) {
  const clamped = Math.max(0, Math.min(4, idx));
  if (motionRef.current.storyChapter === clamped) return;
  motionRef.current.storyChapter = clamped;
  chapterListeners.forEach((cb) => cb(clamped));
}

export function setStoryHoverChapter(idx: number | null) {
  motionRef.current.storyHoverChapter = idx;
}

export function setPortalHover(hovered: boolean) {
  motionRef.current.portalHover = hovered;
}

export function setRouteMotionState(route: AppRoute) {
  motionRef.current.route = route;
  motionRef.current.portalHover = false;
  motionRef.current.storyHoverChapter = null;
  if (route === 'about') {
    setLightAct(false);
    setStoryChapter(0);
  }
}

export function setScrollPaused(paused: boolean) {
  if (!lenisInstance) return;
  if (paused) lenisInstance.stop();
  else lenisInstance.start();
}

export function getLenis(): Lenis | null {
  return lenisInstance;
}

export function scrollToTarget(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenisInstance && !motionRef.current.reducedMotion) {
    lenisInstance.scrollTo(el, { duration: 1.15 });
  } else {
    el.scrollIntoView({ behavior: motionRef.current.reducedMotion ? 'auto' : 'smooth' });
  }
}

export function scrollToTopImmediate() {
  motionRef.current.progress = 0;
  motionRef.current.velocity = 0;
  motionRef.current.smoothVelocity = 0;
  if (lenisInstance) {
    lenisInstance.scrollTo(0, { immediate: true });
  }
  window.scrollTo(0, 0);
  setLightAct(false);
  ScrollTrigger.refresh();
}

export function useMotionEngine() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      motionRef.current.reducedMotion = mq.matches;
    };
    syncMotion();
    mq.addEventListener('change', syncMotion);

    const isTouch =
      window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: !mq.matches && !isTouch,
      wheelMultiplier: 0.95,
      syncTouch: false,
    });
    lenisInstance = lenis;

    const onScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      motionRef.current.progress = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      motionRef.current.velocity = lenis.velocity;
      ScrollTrigger.update();
    };

    lenis.on('scroll', onScroll);
    window.addEventListener('scroll', onScroll, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      motionRef.current.mouseX = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      motionRef.current.mouseY = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const tick = (time: number) => {
      lenis.raf(time * 1000);
      motionRef.current.smoothVelocity +=
        (motionRef.current.velocity - motionRef.current.smoothVelocity) * 0.1;
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    onScroll();

    return () => {
      mq.removeEventListener('change', syncMotion);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointerMove);
      gsap.ticker.remove(tick);
      lenis.off('scroll', onScroll);
      lenis.destroy();
      if (lenisInstance === lenis) lenisInstance = null;
    };
  }, []);
}

export function useIsLightAct(): boolean {
  const [light, setLight] = useState(motionRef.current.lightAct);
  useEffect(() => {
    setLight(motionRef.current.lightAct);
    lightActListeners.add(setLight);
    return () => {
      lightActListeners.delete(setLight);
    };
  }, []);
  return light;
}

export function useStoryChapter(): number {
  const [ch, setCh] = useState(motionRef.current.storyChapter);
  useEffect(() => {
    setCh(motionRef.current.storyChapter);
    chapterListeners.add(setCh);
    return () => {
      chapterListeners.delete(setCh);
    };
  }, []);
  return ch;
}
