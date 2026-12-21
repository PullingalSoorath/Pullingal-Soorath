import { useState, useEffect, useRef, useCallback } from 'react';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import { ArrowDown, Sparkles } from 'lucide-react';
import { BackgroundCanvas } from './components/3d/BackgroundCanvas';
import { CyberCursor } from './components/cursor/CyberCursor';
import { Navbar } from './components/navigation/Navbar';
import { HeroSection } from './components/sections/HeroSection';
import { AboutSection } from './components/sections/AboutSection';
import { TimelineSection } from './components/sections/TimelineSection';
import { SmartphoneShowcaseSection } from './components/sections/SmartphoneShowcaseSection';
import { SkillsSection } from './components/sections/SkillsSection';
import { ProjectsSection } from './components/sections/ProjectsSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/navigation/Footer';
import { CVDownloadModal } from './components/modals/CVDownloadModal';

// Smooth cubic ease-in-out curve for programmatic Lenis glides
const easeWeightedInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export function App() {
  const [isCVModalOpen, setIsCVModalOpen] = useState(false);
  const [heroPromptState, setHeroPromptState] = useState<{
    visible: boolean;
    scrollStep: 0 | 1;
  }>({ visible: false, scrollStep: 0 });

  const lenisRef = useRef<Lenis | null>(null);
  const heroStateRef = useRef<{
    settledAt: number | null;
    unlocked: boolean;
  }>({ settledAt: null, unlocked: false });

  // Universal smooth navigation handler (Navbar, Footer, Hero CTAs, Modals)
  const handleNavigate = useCallback((sectionId: string) => {
    const targetId = sectionId === 'contact' ? 'connect' : sectionId;
    const lenis = lenisRef.current;

    if (targetId === 'hero') {
      heroStateRef.current = { settledAt: null, unlocked: false };
      setHeroPromptState({ visible: false, scrollStep: 0 });
      if (lenis) {
        lenis.scrollTo(0, {
          duration: 1.6,
          easing: easeWeightedInOut,
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    const el = document.getElementById(targetId) || document.getElementById(sectionId);
    if (!el) return;

    heroStateRef.current.unlocked = true;
    setHeroPromptState({ visible: false, scrollStep: 0 });

    if (lenis) {
      lenis.scrollTo(el, {
        duration: 1.6,
        easing: easeWeightedInOut,
      });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleProceedFromHero = useCallback(() => {
    handleNavigate('about');
  }, [handleNavigate]);

  // Listen for custom navigation events (e.g. ProjectModal private walkthrough CTA)
  useEffect(() => {
    const onCustomNav = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) handleNavigate(detail);
    };
    window.addEventListener('portfolio:navigate', onCustomNav);
    return () => window.removeEventListener('portfolio:navigate', onCustomNav);
  }, [handleNavigate]);

  // Single weighted Lenis smooth scroll across the entire site + Hero mandatory click-exit
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const lenis = new Lenis({
      lerp: 0.055,
      wheelMultiplier: 0.65,
      touchMultiplier: 1.0,
      smoothWheel: true,
      syncTouch: false,
    });
    lenisRef.current = lenis;

    // Only enforces the mandatory "Click here to know more about Me" exit at the end of Hero;
    // once past Hero, Lenis scrolls continuously across all post-Hero pages with zero locks.
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-lenis-prevent]')) return;
      if (Math.abs(e.deltaY) < 1) return;

      const hs = heroStateRef.current;
      if (hs.unlocked) return;

      const heroEl = document.getElementById('hero');
      if (!heroEl) return;
      const heroEnd = heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - window.innerHeight);
      const currentY = lenis.scroll ?? window.scrollY;

      if (currentY < heroEnd - 100) {
        hs.settledAt = null;
        setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        return;
      }

      if (e.deltaY < 0) {
        if (currentY <= heroEnd + 40) {
          setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        }
        return;
      }

      if (currentY >= heroEnd - 14) {
        e.preventDefault();
        e.stopPropagation();

        if (hs.settledAt === null) {
          hs.settledAt = performance.now();
          lenis.scrollTo(heroEnd, { immediate: true });
          setHeroPromptState({ visible: true, scrollStep: 0 });
        } else {
          if (currentY > heroEnd + 2) {
            lenis.scrollTo(heroEnd, { immediate: true });
          }
          setHeroPromptState({ visible: true, scrollStep: 1 });
        }
      }
    };

    const unsubscribeScroll = lenis.on('scroll', ({ scroll }) => {
      const heroEl = document.getElementById('hero');
      if (!heroEl) return;
      const heroEnd = heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - window.innerHeight);
      const hs = heroStateRef.current;

      if (scroll < heroEnd - 120) {
        hs.unlocked = false;
        hs.settledAt = null;
        setHeroPromptState((prev) => (prev.visible ? { visible: false, scrollStep: 0 } : prev));
        return;
      }

      if (hs.unlocked) return;

      if (scroll >= heroEnd - 10) {
        if (hs.settledAt === null) {
          hs.settledAt = performance.now();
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
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-[#05060A] text-slate-100 selection:bg-[#00F5FF]/30 selection:text-[#00F5FF]">
      {/* Interactive Custom Cyber Cursor */}
      <CyberCursor />

      {/* Dynamic GPU-Accelerated Fluid WebGL Canvas Background (Fixed GPU Layer) */}
      <BackgroundCanvas />

      {/* Floating Glassmorphism Navigation Pill */}
      <Navbar
        onOpenCVModal={() => setIsCVModalOpen(true)}
        onNavigate={handleNavigate}
      />

      {/* Unified Smooth Continuous Vertical Flow */}
      <main className="relative z-10 flex flex-col">
        {/* 1. Hero Section (100% Untouched) */}
        <HeroSection
          onOpenCVModal={() => setIsCVModalOpen(true)}
          onNavigate={handleNavigate}
        />

        {/* 2. HUMAN ARCHITECTURE BEHIND THE CODE */}
        <AboutSection />

        {/* 3. JOURNEY & EDUCATION */}
        <TimelineSection />

        {/* 4. EXPERIENCE MY LIVE PHONE */}
        <SmartphoneShowcaseSection
          onOpenCVModal={() => setIsCVModalOpen(true)}
          onNavigate={handleNavigate}
        />

        {/* 5. VERIFIED SKILL MATRIX */}
        <SkillsSection />

        {/* 6. FEATURED FLUTTER PROJECTS */}
        <ProjectsSection />

        {/* 7. INITIATE CONNECTION */}
        <ContactSection onOpenCVModal={() => setIsCVModalOpen(true)} />
      </main>

      {/* Compact System Footer */}
      <Footer onNavigate={handleNavigate} />

      {/* Terminal CV Download Modal */}
      <CVDownloadModal
        isOpen={isCVModalOpen}
        onClose={() => setIsCVModalOpen(false)}
      />

      {/* Mandatory "Click here to know more about Me" Button when Hero frames complete */}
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
              className={`hidden sm:inline-block text-xs font-mono px-2.5 py-0.5 rounded-full whitespace-nowrap shrink-0 ${
                heroPromptState.scrollStep === 1
                  ? 'bg-black/15 text-black font-bold'
                  : 'bg-[#00F5FF]/15 text-[#00F5FF]'
              }`}
            >
              CLICK TO ENTER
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
