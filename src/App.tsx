import { useState, useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { ArrowDown, Sparkles } from 'lucide-react';
import { BackgroundCanvas } from './components/3d/BackgroundCanvas';
import { CyberCursor } from './components/cursor/CyberCursor';
import { Navbar } from './components/navigation/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { SmartphoneShowcaseSection } from './components/sections/SmartphoneShowcaseSection';
import { AboutSection } from './components/sections/AboutSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { TimelineSection } from './components/sections/TimelineSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/navigation/Footer';
import { CVDownloadModal } from './components/modals/CVDownloadModal';
import { SectionReveal } from './components/ui/SectionReveal';

// Smooth cubic ease-in-out for cinematic glides
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function App() {
  const [isCVModalOpen, setIsCVModalOpen] = useState(false);
  const [heroPromptState, setHeroPromptState] = useState<{
    visible: boolean;
    scrollStep: 0 | 1;
  }>({ visible: false, scrollStep: 0 });
  const lenisRef = useRef<Lenis | null>(null);
  const unlockAndProceedRef = useRef<(() => void) | null>(null);

  const handleProceedFromHero = useCallback(() => {
    unlockAndProceedRef.current?.();
  }, []);

  useEffect(() => {
    // Force browser to always start at the top on every visit/reload
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    // Weighted, flicker-free smooth scrolling via Lenis
    const lenis = new Lenis({
      lerp: 0.055,
      wheelMultiplier: 0.34,
      touchMultiplier: 1.0,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    // ------------------------------------------------------------------
    // 2-Scroll Hero Completion Gate + "Click here to know more about Me"
    // - Frames 1..240 finish first at heroEnd
    // - Scroll 1 at heroEnd highlights the "Click here to know more about Me" button
    // - Scroll 2 (or clicking the button) smoothly glides to #smartphone
    // ------------------------------------------------------------------
    let heroSettledAt: number | null = null;
    let scroll1At: number | null = null;
    let heroUnlocked = false;
    let isStepping = false;
    let stepResetTimer: number | null = null;

    const glideToElement = (targetEl: HTMLElement) => {
      isStepping = true;
      lenis.scrollTo(targetEl, {
        duration: 1.5,
        easing: easeInOutCubic,
        onComplete: () => {
          isStepping = false;
        },
      });
      if (stepResetTimer !== null) window.clearTimeout(stepResetTimer);
      stepResetTimer = window.setTimeout(() => {
        isStepping = false;
      }, 1600);
    };

    const unlockAndProceed = () => {
      const smartphoneEl = document.getElementById('smartphone');
      if (!smartphoneEl || isStepping) return;
      heroUnlocked = true;
      scroll1At = null;
      setHeroPromptState({ visible: false, scrollStep: 0 });
      glideToElement(smartphoneEl);
    };

    unlockAndProceedRef.current = unlockAndProceed;

    const handleWheel = (e: WheelEvent) => {
      // Never intercept inner scrollable containers (phone, terminal, modals)
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-lenis-prevent]')) return;

      if (Math.abs(e.deltaY) < 1) return;

      const heroEl = document.getElementById('hero');
      const smartphoneEl = document.getElementById('smartphone');
      if (!heroEl || !smartphoneEl) return;

      const heroEnd = heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - window.innerHeight);
      const currentY = lenis.scroll ?? window.scrollY;

      // Re-arm gate if visitor scrolls back up inside the hero animation
      if (currentY < heroEnd - 100) {
        heroUnlocked = false;
        heroSettledAt = null;
        scroll1At = null;
        setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        return;
      }

      // Never block upward scrolling
      if (e.deltaY < 0) {
        if (currentY <= heroEnd + 40) {
          setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        }
        return;
      }

      // While gliding smoothly to #smartphone, keep Lenis uninterrupted
      if (isStepping) {
        e.preventDefault();
        return;
      }

      // Once user completes the Hero frames (reaches heroEnd)
      if (!heroUnlocked && currentY >= heroEnd - 14 && currentY < smartphoneEl.offsetTop - 24) {
        const now = performance.now();

        if (heroSettledAt === null) {
          heroSettledAt = now;
          scroll1At = null;
          e.preventDefault();
          e.stopPropagation();
          lenis.scrollTo(heroEnd, { immediate: true });
          setHeroPromptState({ visible: true, scrollStep: 0 });
          return;
        }

        // Absorb tail momentum from arriving at frame 240 (260ms)
        if (now - heroSettledAt < 260) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        // SCROLL 1: Highlight CTA button & pause briefly before Scroll 2
        if (scroll1At === null) {
          scroll1At = now;
          setHeroPromptState({ visible: true, scrollStep: 1 });
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        // Absorb lingering burst from Scroll 1 (260ms fixed reference — never resets!)
        if (now - scroll1At < 260) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }

        // SCROLL 2: Second scroll immediately unlocks & moves to next page
        e.preventDefault();
        e.stopPropagation();
        unlockAndProceed();
      }
    };

    const unsubscribeScroll = lenis.on('scroll', ({ scroll }) => {
      const heroEl = document.getElementById('hero');
      if (!heroEl) return;
      const heroEnd = heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - window.innerHeight);

      if (scroll < heroEnd - 100) {
        heroUnlocked = false;
        heroSettledAt = null;
        scroll1At = null;
        setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        return;
      }

      if (heroUnlocked || isStepping) return;

      if (scroll >= heroEnd - 10 && scroll < heroEnd + 180) {
        if (heroSettledAt === null) {
          heroSettledAt = performance.now();
          setHeroPromptState({ visible: true, scrollStep: 0 });
        }
        if (scroll > heroEnd + 2) {
          lenis.scrollTo(heroEnd, { immediate: true });
        }
      }
    });

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      unsubscribeScroll();
      window.removeEventListener('wheel', handleWheel, { capture: true });
      if (stepResetTimer !== null) window.clearTimeout(stepResetTimer);
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
      unlockAndProceedRef.current = null;
    };
  }, []);

  const handleNavigate = (sectionId: string) => {
    const targetId = sectionId === 'contact' ? 'connect' : sectionId;
    const el = document.getElementById(targetId) || document.getElementById(sectionId);
    if (!el) return;

    setHeroPromptState({ visible: false, scrollStep: 0 });

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        duration: 1.6,
        easing: easeInOutCubic,
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-screen bg-[#05060A] text-slate-100 selection:bg-[#00F5FF]/30 selection:text-[#00F5FF]">
      {/* Interactive Custom Cyber Cursor */}
      <CyberCursor />

      {/* Dynamic GPU-Accelerated Fluid WebGL Canvas Background */}
      <BackgroundCanvas />

      {/* Floating Glassmorphism Navigation Pill */}
      <Navbar
        onOpenCVModal={() => setIsCVModalOpen(true)}
        onNavigate={handleNavigate}
      />

      {/* Main Content Sections */}
      <main className="relative z-10 flex flex-col">
        {/* 01. Scroll-Driven Vault-to-Orbit Hero Section */}
        <HeroSection
          onOpenCVModal={() => setIsCVModalOpen(true)}
          onNavigate={handleNavigate}
        />

        {/* 01.5. Interactive Smart Phone Simulation Showcase */}
        <SectionReveal>
          <SmartphoneShowcaseSection
            onOpenCVModal={() => setIsCVModalOpen(true)}
            onNavigate={handleNavigate}
          />
        </SectionReveal>

        {/* 02. About & Core Identity (Cyber-Grid Architecture) */}
        <SectionReveal>
          <AboutSection />
        </SectionReveal>

        {/* 03. Holographic Skill Matrix & 3D Constellation */}
        <SectionReveal>
          <SkillsSection />
        </SectionReveal>

        {/* 04. Project Matrix & 3D Spatial Gallery */}
        <SectionReveal>
          <ProjectsSection />
        </SectionReveal>

        {/* 05. Journey & Milestones (Interactive Timeline Wireframe) */}
        <SectionReveal>
          <TimelineSection />
        </SectionReveal>

        {/* 06. Command Footer & Terminal Contact Hub */}
        <SectionReveal>
          <ContactSection onOpenCVModal={() => setIsCVModalOpen(true)} />
        </SectionReveal>
      </main>

      {/* System Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Terminal CV Download Modal */}
      <CVDownloadModal
        isOpen={isCVModalOpen}
        onClose={() => setIsCVModalOpen(false)}
      />

      {/* Floating "Click here to know more about Me" Button when Hero frames complete */}
      {heroPromptState.visible && (
        <div className="fixed bottom-14 sm:bottom-16 left-1/2 -translate-x-1/2 z-50 w-[92vw] sm:w-auto flex justify-center pointer-events-auto animate-cyber-dialog-in">
          <button
            type="button"
            onClick={handleProceedFromHero}
            className={`group max-w-full flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full backdrop-blur-2xl border transition-all duration-300 hover:scale-105 active:scale-95 cursor-pointer ${
              heroPromptState.scrollStep === 1
                ? 'bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] text-black border-[#00F5FF] shadow-[0_0_38px_rgba(0,245,255,0.65)]'
                : 'bg-[#070a12]/90 text-white border-[#00F5FF]/55 hover:border-[#00F5FF] shadow-[0_0_28px_rgba(0,245,255,0.3)]'
            }`}
          >
            <Sparkles
              className={`w-4 h-4 shrink-0 ${
                heroPromptState.scrollStep === 1 ? 'text-black animate-spin' : 'text-[#00F5FF]'
              }`}
            />
            <span className="font-orbitron font-bold text-xs sm:text-sm tracking-wide truncate">
              Click here to know more about Me
            </span>
            <span
              className={`hidden sm:inline-block text-xs font-mono px-2 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                heroPromptState.scrollStep === 1
                  ? 'bg-black/15 text-black font-bold'
                  : 'bg-[#00F5FF]/15 text-[#00F5FF]'
              }`}
            >
              {heroPromptState.scrollStep === 1 ? 'Scroll 1x more' : 'Scroll 2x'}
            </span>
            <ArrowDown
              className={`w-4 h-4 shrink-0 animate-bounce ${
                heroPromptState.scrollStep === 1 ? 'text-black' : 'text-[#00F5FF]'
              }`}
            />
          </button>
        </div>
      )}
    </div>
  );
}

export default App;
