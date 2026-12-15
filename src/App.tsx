import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProjectItem } from './data/portfolio';
import {
  scrollToTopImmediate,
  setRouteMotionState,
  useMotionEngine,
  type AppRoute,
} from './hooks/useMotionEngine';
import { LiquidFieldCanvas } from './scene/LiquidFieldCanvas';
import { CapabilitiesSection } from './components/CapabilitiesSection';
import { ContactSection } from './components/ContactSection';
import { CornerChrome } from './components/CornerChrome';
import { HeroSection } from './components/HeroSection';
import { ManifestoSection } from './components/ManifestoSection';
import { OpticalCursor } from './components/OpticalCursor';
import { Preloader } from './components/Preloader';
import { ProjectStage, type StageTab } from './components/ProjectStage';
import { ProjectsSection } from './components/ProjectsSection';
import { RouteCurtain, type CurtainState } from './components/RouteCurtain';
import { StoryPortalSection } from './components/StoryPortalSection';
import { AboutPage } from './components/about/AboutPage';

gsap.registerPlugin(ScrollTrigger);

function parseRouteHash(): AppRoute {
  return window.location.hash.toLowerCase().startsWith('#/about') ? 'about' : 'home';
}

export function App() {
  useMotionEngine();

  const [preloaded, setPreloaded] = useState(false);
  const [route, setRoute] = useState<AppRoute>(() => parseRouteHash());
  const [curtain, setCurtain] = useState<CurtainState>({
    active: false,
    phase: 'idle',
    targetRoute: 'about',
  });
  const [stageProject, setStageProject] = useState<ProjectItem | null>(null);
  const [stageTab, setStageTab] = useState<StageTab>('demo');

  useEffect(() => {
    setRouteMotionState(route);
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => window.clearTimeout(id);
  }, [route]);

  const navigateWithCurtain = useCallback((target: AppRoute) => {
    setCurtain({ active: true, phase: 'entering', targetRoute: target });

    window.setTimeout(() => {
      setCurtain({ active: true, phase: 'hold', targetRoute: target });
      window.location.hash = target === 'about' ? '#/about' : '#/';
      setRoute(target);
      scrollToTopImmediate();
    }, 440);

    window.setTimeout(() => {
      setCurtain({ active: true, phase: 'exiting', targetRoute: target });
      ScrollTrigger.refresh();
    }, 660);

    window.setTimeout(() => {
      setCurtain({ active: false, phase: 'idle', targetRoute: target });
    }, 1120);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteHash();
      if (next !== route && !curtain.active) {
        navigateWithCurtain(next);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [route, curtain.active, navigateWithCurtain]);

  const openProjectStage = useCallback((project: ProjectItem, tab: StageTab) => {
    setStageProject(project);
    setStageTab(tab);
  }, []);

  const closeProjectStage = useCallback(() => {
    setStageProject(null);
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#08080A] text-[#F2EFE9] selection:bg-[#FF4D1C] selection:text-[#08080A]">
      {!preloaded && <Preloader onComplete={() => setPreloaded(true)} />}

      {/* Fixed Raw WebGL2 SDF Raymarching / Silk Horizon Background */}
      <LiquidFieldCanvas />

      {/* Subtle Editorial Film Grain */}
      <div className="film-grain" aria-hidden="true" />

      {/* Optical Vermilion Cursor (auto-disabled over iframes & touch devices) */}
      <OpticalCursor suppressed={Boolean(stageProject)} />

      {/* 4-Corner Micro-Chrome (Home View) */}
      {route === 'home' && (
        <CornerChrome onNavigateStory={() => navigateWithCurtain('about')} />
      )}

      <main>
        {route === 'home' ? (
          <>
            <HeroSection onNavigateStory={() => navigateWithCurtain('about')} />
            <ManifestoSection />
            <ProjectsSection onOpenProject={openProjectStage} />
            <CapabilitiesSection onNavigateStory={() => navigateWithCurtain('about')} />
            <StoryPortalSection onNavigateStory={() => navigateWithCurtain('about')} />
            <ContactSection onNavigateStory={() => navigateWithCurtain('about')} />
          </>
        ) : (
          <AboutPage
            onReturnHome={() => navigateWithCurtain('home')}
            onOpenProject={openProjectStage}
          />
        )}
      </main>

      {/* Live Demo / Engineering Note Fullscreen Stage */}
      <ProjectStage
        project={stageProject}
        initialTab={stageTab}
        onClose={closeProjectStage}
      />

      {/* Curved-Skirt Editorial Route Curtain */}
      <RouteCurtain curtain={curtain} />
    </div>
  );
}

export default App;
