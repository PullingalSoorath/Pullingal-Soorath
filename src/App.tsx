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

  // Single weighted Lenis smooth scroll on desktop/tablet + unlocked native scroll on smartphone (< 768px)
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);

    const isSmartphone = () => window.innerWidth < 768;
    const isMobileAtMount = isSmartphone();

    const lenis = isMobileAtMount
      ? null
      : new Lenis({
          lerp: 0.055,
          wheelMultiplier: 0.65,
          touchMultiplier: 1.0,
          smoothWheel: true,
          syncTouch: false,
        });
    lenisRef.current = lenis;

    const heroEl = document.getElementById('hero');
    const getHeroEnd = () => {
      if (!heroEl) return 0;
      return heroEl.offsetTop + Math.max(0, heroEl.offsetHeight - window.innerHeight);
    };

    let heroFramePercent = 0;
    const setPromptIfChanged = (visible: boolean, scrollStep: 0 | 1) => {
      const nextVisible = visible && heroFramePercent >= 95;
      const nextStep: 0 | 1 = nextVisible ? scrollStep : 0;
      setHeroPromptState((prev) =>
        prev.visible === nextVisible && prev.scrollStep === nextStep
          ? prev
          : { visible: nextVisible, scrollStep: nextStep }
      );
    };

    const updateMobilePrompt = (scrollPos: number) => {
      const heroEnd = getHeroEnd();
      const hs = heroStateRef.current;

      if (scrollPos < heroEnd - 80) {
        hs.unlocked = false;
      }

      if (heroEnd <= 0 || heroFramePercent < 95 || hs.unlocked || scrollPos > heroEnd + 160) {
        if (heroFramePercent < 95) hs.settledAt = null;
        setPromptIfChanged(false, 0);
        return;
      }

      if (hs.settledAt === null) {
        hs.settledAt = performance.now();
      }
      setPromptIfChanged(true, 0);
    };

    const handleHeroFrameProgress = (e: Event) => {
      const pct = (e as CustomEvent<number>).detail;
      if (typeof pct !== 'number' || !Number.isFinite(pct)) return;
      heroFramePercent = pct;

      const hs = heroStateRef.current;
      const heroEnd = getHeroEnd();
      const currentY = Math.max(window.scrollY, lenis?.scroll ?? 0);

      if (pct < 95) {
        setPromptIfChanged(false, 0);
        return;
      }

      if (!hs.unlocked && currentY <= heroEnd + 160) {
        setPromptIfChanged(true, 0);
      }
    };

    // Snap stale scroll offset back to the visually displayed Hero frame when reversing direction mid-playback
    const syncScrollOnReverse = (direction: -1 | 1): boolean => {
      if (!heroEl) return false;
      const heroEnd = getHeroEnd();
      if (heroEnd <= 0) return false;

      const currentY = Math.max(window.scrollY, lenis?.scroll ?? 0);
      if (currentY > heroEnd + 20) return false;

      const rawDisplayed = heroEl.dataset.displayedFrame;
      if (rawDisplayed === undefined) return false;
      const displayedFrame = Number(rawDisplayed);
      if (!Number.isFinite(displayedFrame)) return false;

      const scrollable = Math.max(1, heroEl.offsetHeight - window.innerHeight);
      const displayedY = heroEl.offsetTop + (displayedFrame / 239) * scrollable;

      if (
        (direction < 0 && currentY > displayedY + 20) ||
        (direction > 0 && currentY < displayedY - 20)
      ) {
        if (lenis) {
          lenis.scrollTo(displayedY, { immediate: true });
        }
        window.scrollTo(0, displayedY);
        window.dispatchEvent(
          new CustomEvent('hero:sync-target', { detail: displayedFrame / 239 })
        );
        return true;
      }

      return false;
    };

    // On smartphone (< 768px), skip all Hero scroll-locks so native touch & wheel scrub all 240 frames freely
    if (isMobileAtMount) {
      let mobileLastTouchY: number | null = null;

      const handleMobileScroll = () => {
        updateMobilePrompt(window.scrollY);
      };

      const handleMobileTouchStart = (e: TouchEvent) => {
        mobileLastTouchY = e.touches[0]?.clientY ?? null;
      };

      const handleMobileTouchMove = (e: TouchEvent) => {
        const currentTouchY = e.touches[0]?.clientY;
        if (currentTouchY === undefined) return;
        if (mobileLastTouchY === null) {
          mobileLastTouchY = currentTouchY;
          return;
        }
        const deltaY = mobileLastTouchY - currentTouchY;
        mobileLastTouchY = currentTouchY;

        if (deltaY < -2) {
          syncScrollOnReverse(-1);
        } else if (deltaY > 2) {
          syncScrollOnReverse(1);
        }
      };

      const handleMobileWheel = (e: WheelEvent) => {
        if (e.deltaY < -1) {
          syncScrollOnReverse(-1);
        } else if (e.deltaY > 1) {
          syncScrollOnReverse(1);
        }
      };

      handleMobileScroll();
      window.addEventListener('scroll', handleMobileScroll, { passive: true });
      window.addEventListener('resize', handleMobileScroll, { passive: true });
      window.addEventListener('touchstart', handleMobileTouchStart, { passive: true });
      window.addEventListener('touchmove', handleMobileTouchMove, { passive: true });
      window.addEventListener('wheel', handleMobileWheel, { passive: true });
      window.addEventListener('hero:frame-progress', handleHeroFrameProgress);

      return () => {
        window.removeEventListener('scroll', handleMobileScroll);
        window.removeEventListener('resize', handleMobileScroll);
        window.removeEventListener('touchstart', handleMobileTouchStart);
        window.removeEventListener('touchmove', handleMobileTouchMove);
        window.removeEventListener('wheel', handleMobileWheel);
        window.removeEventListener('hero:frame-progress', handleHeroFrameProgress);
        lenisRef.current = null;
      };
    }

    let lastTouchY: number | null = null;

    // Desktop/Tablet (>= 768px): enforces mandatory "Click here to know more about Me" exit at the end of Hero;
    // once past Hero, Lenis scrolls continuously across all post-Hero pages with zero locks.
    const handleWheel = (e: WheelEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-lenis-prevent]')) return;
      if (Math.abs(e.deltaY) < 1) return;

      if (e.deltaY < 0) {
        syncScrollOnReverse(-1);
      } else {
        syncScrollOnReverse(1);
      }

      if (isSmartphone()) return;

      const hs = heroStateRef.current;
      if (hs.unlocked) return;

      const heroEnd = getHeroEnd();
      const currentY = Math.max(window.scrollY, lenis?.scroll ?? 0);

      if (heroFramePercent < 95) {
        hs.settledAt = null;
        setPromptIfChanged(false, 0);
      } else if (!hs.unlocked && currentY <= heroEnd + 160) {
        setPromptIfChanged(true, hs.settledAt !== null && currentY >= heroEnd - 14 ? 1 : 0);
      }

      if (currentY < heroEnd - 14) {
        if (currentY < heroEnd - 100) {
          hs.settledAt = null;
        }
        return;
      }

      // Allow scrolling UP freely at any time to rewind Hero frames
      if (e.deltaY < 0) {
        if (heroFramePercent < 95) {
          setPromptIfChanged(false, 0);
        }
        return;
      }

      if (currentY >= heroEnd - 14) {
        e.preventDefault();
        e.stopPropagation();

        if (hs.settledAt === null) {
          hs.settledAt = performance.now();
          lenis?.scrollTo(heroEnd, { immediate: true });
          setPromptIfChanged(true, 0);
        } else {
          if (currentY > heroEnd + 1) {
            lenis?.scrollTo(heroEnd, { immediate: true });
          }
          setPromptIfChanged(true, 1);
        }
      }
    };

    // Touch Gate at Hero frame 240/240 (Desktop/Tablet touch only; smartphones < 768px remain unlocked)
    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-lenis-prevent], [data-hero-enter-btn]')) {
        lastTouchY = null;
        return;
      }
      lastTouchY = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-lenis-prevent], [data-hero-enter-btn]')) return;

      const currentTouchY = e.touches[0]?.clientY;
      if (currentTouchY === undefined) return;
      if (lastTouchY === null) {
        lastTouchY = currentTouchY;
        return;
      }

      const deltaY = lastTouchY - currentTouchY; // > 0 means swiping up to scroll DOWN
      lastTouchY = currentTouchY;

      if (deltaY < -2) {
        syncScrollOnReverse(-1);
      } else if (deltaY > 2) {
        syncScrollOnReverse(1);
      }

      if (isSmartphone()) return;

      const hs = heroStateRef.current;
      if (hs.unlocked) return;

      const heroEnd = getHeroEnd();
      const currentY = Math.max(window.scrollY, lenis?.scroll ?? 0);

      // Upward rewind swipe (finger moving down) is always unlocked
      if (deltaY < -2) {
        if (heroFramePercent < 95) {
          hs.settledAt = null;
          setPromptIfChanged(false, 0);
        }
        return;
      }

      // Lock downward overscroll once user reaches frame 240/240
      if (deltaY > 0 && currentY >= heroEnd - 24) {
        e.preventDefault();
        e.stopPropagation();

        if (hs.settledAt === null) {
          hs.settledAt = performance.now();
          setPromptIfChanged(true, 0);
        } else if (deltaY > 4) {
          setPromptIfChanged(true, 1);
        }

        if (window.scrollY > heroEnd + 1) {
          window.scrollTo(0, heroEnd);
          lenis?.scrollTo(heroEnd, { immediate: true });
        }
      }
    };

    const clampHeroBoundary = (scrollPos: number) => {
      if (isSmartphone()) {
        updateMobilePrompt(scrollPos);
        return;
      }

      const heroEnd = getHeroEnd();
      const hs = heroStateRef.current;

      if (scrollPos < heroEnd - 100) {
        hs.unlocked = false;
        hs.settledAt = null;
      }

      if (heroFramePercent < 95) {
        setPromptIfChanged(false, 0);
      } else if (!hs.unlocked && scrollPos <= heroEnd + 160) {
        setPromptIfChanged(true, hs.settledAt !== null && scrollPos >= heroEnd - 10 ? 1 : 0);
      }

      if (hs.unlocked || scrollPos < heroEnd - 10) return;

      if (scrollPos >= heroEnd - 10) {
        if (hs.settledAt === null) {
          hs.settledAt = performance.now();
          setPromptIfChanged(true, 0);
        }
        if (scrollPos > heroEnd + 1) {
          window.scrollTo(0, heroEnd);
          lenis?.scrollTo(heroEnd, { immediate: true });
        }
      }
    };

    const unsubscribeScroll = lenis
      ? lenis.on('scroll', ({ scroll }) => {
          clampHeroBoundary(scroll);
        })
      : () => {};

    const handleNativeScroll = () => {
      clampHeroBoundary(window.scrollY);
    };

    window.addEventListener('wheel', handleWheel, { passive: false, capture: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true, capture: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false, capture: true });
    window.addEventListener('scroll', handleNativeScroll, { passive: true });
    window.addEventListener('hero:frame-progress', handleHeroFrameProgress);

    let rafId = 0;
    const raf = (time: number) => {
      lenis?.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      unsubscribeScroll();
      window.removeEventListener('wheel', handleWheel, { capture: true });
      window.removeEventListener('touchstart', handleTouchStart, { capture: true });
      window.removeEventListener('touchmove', handleTouchMove, { capture: true });
      window.removeEventListener('scroll', handleNativeScroll);
      window.removeEventListener('hero:frame-progress', handleHeroFrameProgress);
      window.cancelAnimationFrame(rafId);
      lenis?.destroy();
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
      <div
        data-hero-enter-btn
        aria-hidden={!heroPromptState.visible}
        className={`fixed bottom-[calc(3.75rem+env(safe-area-inset-bottom))] sm:bottom-16 left-1/2 -translate-x-1/2 z-50 w-[92vw] sm:w-auto flex justify-center transition-opacity duration-300 will-change-[opacity] ${
          heroPromptState.visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <button
          type="button"
          tabIndex={heroPromptState.visible ? 0 : -1}
          onClick={handleProceedFromHero}
          className={`group max-w-full flex items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 py-3 sm:py-3.5 rounded-full backdrop-blur-2xl border transition-colors duration-300 active:scale-95 cursor-pointer ${
            heroPromptState.scrollStep === 1
              ? 'bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] text-black border-[#00F5FF] shadow-[0_0_38px_rgba(0,245,255,0.65)]'
              : 'bg-[#070a12]/90 text-white border-[#00F5FF]/55 hover:border-[#00F5FF] shadow-[0_0_28px_rgba(0,245,255,0.3)]'
          }`}
        >
          <Sparkles
            className={`w-4 h-4 shrink-0 ${
              heroPromptState.scrollStep === 1 ? 'text-black' : 'text-[#00F5FF]'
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
            className={`w-4 h-4 shrink-0 ${
              heroPromptState.scrollStep === 1 ? 'text-black' : 'text-[#00F5FF]'
            }`}
          />
        </button>
      </div>
    </div>
  );
}

export default App;
