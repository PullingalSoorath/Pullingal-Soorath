import React, { useEffect, useRef, useState, useCallback } from 'react';
import { sound } from '../audio/audioEngine';
import {
  Terminal,
  Cpu,
  MapPin,
  Sparkles,
  Layers,
  Globe2,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';

interface HeroSectionProps {
  onOpenCVModal: () => void;
  onNavigate: (sectionId: string) => void;
  isUnder600?: boolean;
  isMobileLocked?: boolean;
  onMobileFrameChange?: (frameIndex: number) => void;
}

const TOTAL_FRAMES = 240; // 120 frames from assets/hero + 120 frames sampled from assets/hero2
const MAX_FPS = 50;
const FRAME_INTERVAL = 1000 / MAX_FPS; // 20ms per frame (50 FPS cap for >= 600px)
const MOBILE_FRAME_INTERVAL = 1000 / 24; // ~41.67ms per frame (24 FPS cap for < 600px virtual lock)
const SCROLL_HEIGHT_VH = 620; // Generous vertical scroll runway for smooth 240-frame playback

const getFrameSrc = (index: number): string => {
  const padded = String(index + 1).padStart(3, '0');
  return `./hero/frame-${padded}.jpg`;
};

interface Chapter {
  id: string;
  code: string;
  label: string;
  status: string;
  range: [number, number];
  jumpTo: number;
  eyebrow?: string;
  titleLine1: string;
  titleLine2: string;
  subtitle: string;
  tags: string[];
  icon: React.FC<{ className?: string }>;
  showPrimaryCTAs?: boolean;
}

const CHAPTERS: Chapter[] = [
  {
    id: 'intro',
    code: '01',
    label: 'ENTRY',
    status: 'INITIALIZING VAULT',
    range: [0, 0.19],
    jumpTo: 0,
    titleLine1: 'PULLINGAL',
    titleLine2: 'SOORATH',
    subtitle:
      'Self-taught software engineer crafting high-performance Flutter apps, reactive architectures, and cinematic digital experiences.',
    tags: ['Thirupuram, Kerala', 'Flutter & Dart', 'Available for Roles'],
    icon: Sparkles,
  },
  {
    id: 'engineering',
    code: '02',
    label: 'ENGINE',
    status: 'APPROACHING CORE',
    range: [0.19, 0.38],
    jumpTo: 0.28,
    eyebrow: '01 // FLUTTER • UI/UX • WEB DESIGN',
    titleLine1: 'FLUTTER DEVELOPER',
    titleLine2: 'UI/UX & WEB DESIGNER',
    subtitle:
      'Crafting cross-platform mobile, web, and desktop application using Flutter, Dart, Firebase, WebRTC, and modern web technologies —paired with clean, responsive UI/UX design in Figma.',
    tags: ['Flutter & Dart', 'Firebase & WebRTC', 'UI/UX & Web Design'],
    icon: Cpu,
  },
  {
    id: 'lock',
    code: '03',
    label: 'LOCK',
    status: 'ENGAGING HANDLE',
    range: [0.38, 0.56],
    jumpTo: 0.47,
    eyebrow: '02 // DESIGN & SYSTEMS',
    titleLine1: 'WHERE CODE',
    titleLine2: 'MEETS MOTION',
    subtitle:
      'Real-time Firebase backends paired with fluid micro-interactions, glassmorphic dark UI systems, and human-centered product design.',
    tags: ['Firebase Realtime', 'UI/UX Prototyping', 'Motion Design'],
    icon: Layers,
  },
  {
    id: 'universe',
    code: '04',
    label: 'ARCHIVE',
    status: 'VAULT UNLOCKED',
    range: [0.56, 0.78],
    jumpTo: 0.67,
    eyebrow: '03 // ACCESS GRANTED',
    titleLine1: 'EXPLORE THE',
    titleLine2: 'PORTFOLIO',
    subtitle:
      'Step inside the archive — discover shipped mobile applications, interactive web experiments, and my complete engineering journey.',
    tags: ['7+ Shipped Apps', 'Live Demos', 'Open to Collaborate'],
    icon: ShieldCheck,
  },
  {
    id: 'horizon',
    code: '05',
    label: 'HORIZON',
    status: 'ACCESS GRANTED',
    range: [0.78, 1.01],
    jumpTo: 1.0,
    eyebrow: '04 // BEYOND BOUNDARIES',
    titleLine1: "I'M THINKING FOR",
    titleLine2: 'OUR FUTURE WORLD',
    subtitle:
      'Driven by endless curiosity — exploring AI, robotics, future innovations, and the knowledge beyond our world to build what comes next.',
    tags: ['Cross-Platform', 'Cloud Connected', 'High Performance'],
    icon: Globe2,
    showPrimaryCTAs: true,
  },
];

// Smooth ease-in-out curve for chapter opacity & motion
function getChapterState(
  progress: number,
  range: [number, number],
  isFirst: boolean,
  isLast: boolean
) {
  const [start, end] = range;
  const fadeZone = 0.045;

  let opacity = 0;
  let translateY = 26;
  let scale = 0.975;

  if (progress >= start && progress <= end) {
    if (!isFirst && progress < start + fadeZone) {
      const t = (progress - start) / fadeZone;
      opacity = t;
      translateY = (1 - t) * 26;
      scale = 0.975 + t * 0.025;
    } else if (!isLast && progress > end - fadeZone) {
      const t = (end - progress) / fadeZone;
      opacity = t;
      translateY = -(1 - t) * 22;
      scale = 0.985 + t * 0.015;
    } else {
      opacity = 1;
      translateY = 0;
      scale = 1;
    }
  }

  return {
    opacity: Math.max(0, Math.min(1, opacity)),
    translateY,
    scale,
  };
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenCVModal,
  onNavigate,
  isUnder600 = false,
  isMobileLocked = false,
  onMobileFrameChange,
}) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const framesRef = useRef<(HTMLImageElement | null)[]>(new Array(TOTAL_FRAMES).fill(null));
  const loadedFlagsRef = useRef<boolean[]>(new Array(TOTAL_FRAMES).fill(false));
  const lastDrawnIndexRef = useRef<number>(-1);
  const currentFrameRef = useRef<number>(0);
  const targetProgressRef = useRef<number>(0);
  const smoothProgressRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const isUnder600Ref = useRef<boolean>(isUnder600);
  const isVirtualMobileRef = useRef<boolean>(isUnder600 && isMobileLocked);
  const onMobileFrameChangeRef = useRef(onMobileFrameChange);

  isUnder600Ref.current = isUnder600;
  isVirtualMobileRef.current = isUnder600 && isMobileLocked;
  onMobileFrameChangeRef.current = onMobileFrameChange;

  const [progress, setProgress] = useState(0);
  const [loadedCount, setLoadedCount] = useState(0);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  // Draw frame onto canvas using object-fit: cover math
  const drawFrame = useCallback((frameIndex: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let img = framesRef.current[frameIndex];
    if (!img || !loadedFlagsRef.current[frameIndex]) {
      let nearest: HTMLImageElement | null = null;
      let minDist = Infinity;
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (loadedFlagsRef.current[i] && framesRef.current[i]) {
          const dist = Math.abs(i - frameIndex);
          if (dist < minDist) {
            minDist = dist;
            nearest = framesRef.current[i];
          }
        }
      }
      img = nearest;
    }

    if (!img) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width === 0 || height === 0) return;

    const targetW = Math.floor(width * dpr);
    const targetH = Math.floor(height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    const canvasRatio = width / height;
    let drawW: number;
    let drawH: number;
    let offsetX: number;
    let offsetY: number;

    if (canvasRatio > imgRatio) {
      drawW = width;
      drawH = width / imgRatio;
      offsetX = 0;
      offsetY = (height - drawH) * 0.5;
    } else {
      drawH = height;
      drawW = height * imgRatio;
      // Keep subject/horizon well framed across portrait and widescreen displays
      const horizontalAnchor = width < 768 ? 0.65 : 0.52;
      offsetX = (width - drawW) * horizontalAnchor;
      offsetY = 0;
    }

    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
    lastDrawnIndexRef.current = frameIndex;
  }, []);

  // Progressive frame preloader: Frame 1 -> Keyframes -> Remaining frames in parallel batches
  useEffect(() => {
    let cancelled = false;
    let loadedTotal = 0;

    const loadSingleFrame = (index: number): Promise<void> => {
      return new Promise((resolve) => {
        if (cancelled || loadedFlagsRef.current[index]) {
          resolve();
          return;
        }
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) return;
          framesRef.current[index] = img;
          loadedFlagsRef.current[index] = true;
          loadedTotal += 1;
          setLoadedCount(loadedTotal);

          if (index === 0) {
            setFirstFrameReady(true);
            drawFrame(0);
          } else {
            const currentIdx = Math.min(
              TOTAL_FRAMES - 1,
              Math.max(0, Math.round(smoothProgressRef.current * (TOTAL_FRAMES - 1)))
            );
            if (Math.abs(currentIdx - index) <= 3) {
              drawFrame(currentIdx);
            }
          }
          resolve();
        };
        img.onerror = () => {
          resolve();
        };
        img.src = getFrameSrc(index);
      });
    };

    const runPreload = async () => {
      // 1. Eager first frame
      await loadSingleFrame(0);
      if (cancelled) return;

      // 2. Coarse keyframes across the full 240-frame arc (every 8th frame)
      const keyframes: number[] = [];
      for (let i = 8; i < TOTAL_FRAMES; i += 8) keyframes.push(i);
      keyframes.push(119, 120, TOTAL_FRAMES - 1);
      await Promise.all(keyframes.map((i) => loadSingleFrame(i)));
      if (cancelled) return;

      // 3. Remaining frames in smooth batches of 10
      const remaining: number[] = [];
      for (let i = 0; i < TOTAL_FRAMES; i++) {
        if (!loadedFlagsRef.current[i]) remaining.push(i);
      }

      const batchSize = 10;
      for (let i = 0; i < remaining.length; i += batchSize) {
        if (cancelled) break;
        const batch = remaining.slice(i, i + batchSize);
        await Promise.all(batch.map((idx) => loadSingleFrame(idx)));
      }
    };

    runPreload();

    return () => {
      cancelled = true;
    };
  }, [drawFrame]);

  // Scroll listener + smooth LERP render loop
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const updateTargetFromScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const rect = section.getBoundingClientRect();
      const totalScrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const raw = -rect.top / totalScrollable;
      targetProgressRef.current = Math.max(0, Math.min(1, raw));
    };

    const onSyncTarget = (e: Event) => {
      const detail = (e as CustomEvent<number>).detail;
      if (typeof detail === 'number' && Number.isFinite(detail)) {
        targetProgressRef.current = Math.max(0, Math.min(1, detail));
      }
    };

    const onSetVirtualFrame = (e: Event) => {
      const rawFrame = (e as CustomEvent<number>).detail;
      if (typeof rawFrame !== 'number' || !Number.isFinite(rawFrame)) return;
      const clampedFrame = Math.min(TOTAL_FRAMES - 1, Math.max(0, Math.round(rawFrame)));
      const p = clampedFrame / (TOTAL_FRAMES - 1);
      targetProgressRef.current = p;
      smoothProgressRef.current = p;
      currentFrameRef.current = clampedFrame;
      if (sectionRef.current) {
        sectionRef.current.dataset.displayedFrame = String(clampedFrame);
      }
      drawFrame(clampedFrame);
      lastReportedFrame = clampedFrame;
      setProgress(p);
      onMobileFrameChangeRef.current?.(clampedFrame);
      window.dispatchEvent(
        new CustomEvent('hero:frame-progress', {
          detail: Math.round(p * 100),
        })
      );
    };

    const onResize = () => {
      if (!isUnder600Ref.current) {
        updateTargetFromScroll();
      }
      drawFrame(currentFrameRef.current);
    };

    let lastReportedFrame = -1;
    let lastFrameTime = 0;
    let lastDirection: -1 | 0 | 1 = 0;

    if (sectionRef.current) {
      sectionRef.current.dataset.displayedFrame = String(currentFrameRef.current);
    }

    const tick = (timestamp: number) => {
      if (!isUnder600Ref.current) {
        updateTargetFromScroll();
      } else if (!isVirtualMobileRef.current) {
        // Unlocked on < 600px (Pages 2-7 visible): keep Hero stage parked cleanly at final frame 240/240
        targetProgressRef.current = 1;
      }

      const activeInterval = isVirtualMobileRef.current ? MOBILE_FRAME_INTERVAL : FRAME_INTERVAL;
      const targetFrame = Math.min(
        TOTAL_FRAMES - 1,
        Math.max(0, Math.round(targetProgressRef.current * (TOTAL_FRAMES - 1)))
      );
      let frameIdx = currentFrameRef.current;

      if (prefersReducedMotion) {
        if (frameIdx !== targetFrame) {
          frameIdx = targetFrame;
          currentFrameRef.current = frameIdx;
          if (sectionRef.current) {
            sectionRef.current.dataset.displayedFrame = String(frameIdx);
          }
          if (frameIdx !== lastDrawnIndexRef.current) {
            drawFrame(frameIdx);
          }
          const nextProgress = frameIdx / (TOTAL_FRAMES - 1);
          smoothProgressRef.current = nextProgress;
          if (frameIdx !== lastReportedFrame) {
            lastReportedFrame = frameIdx;
            setProgress(nextProgress);
            onMobileFrameChangeRef.current?.(frameIdx);
            window.dispatchEvent(
              new CustomEvent('hero:frame-progress', {
                detail: Math.round(nextProgress * 100),
              })
            );
          }
        }
      } else if (frameIdx === targetFrame) {
        lastFrameTime = 0;
        lastDirection = 0;
      } else {
        const nextDirection: -1 | 1 = frameIdx < targetFrame ? 1 : -1;
        // Reset frame cooldown immediately on direction reversal for instant backward/forward response
        if (nextDirection !== lastDirection) {
          lastFrameTime = 0;
          lastDirection = nextDirection;
        }

        if (lastFrameTime === 0 || timestamp - lastFrameTime >= activeInterval) {
          frameIdx += nextDirection;
          currentFrameRef.current = frameIdx;
          if (sectionRef.current) {
            sectionRef.current.dataset.displayedFrame = String(frameIdx);
          }
          lastFrameTime =
            lastFrameTime === 0
              ? timestamp
              : timestamp - Math.min(activeInterval * 0.99, (timestamp - lastFrameTime) % activeInterval);

          if (frameIdx !== lastDrawnIndexRef.current) {
            drawFrame(frameIdx);
          }

          const nextProgress = frameIdx / (TOTAL_FRAMES - 1);
          smoothProgressRef.current = nextProgress;
          if (frameIdx !== lastReportedFrame) {
            lastReportedFrame = frameIdx;
            setProgress(nextProgress);
            onMobileFrameChangeRef.current?.(frameIdx);
            window.dispatchEvent(
              new CustomEvent('hero:frame-progress', {
                detail: Math.round(nextProgress * 100),
              })
            );
          }
        }
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    if (!isUnder600Ref.current) {
      updateTargetFromScroll();
    }
    window.addEventListener('scroll', updateTargetFromScroll, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('hero:sync-target', onSyncTarget);
    window.addEventListener('hero:set-virtual-frame', onSetVirtualFrame);
    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('scroll', updateTargetFromScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('hero:sync-target', onSyncTarget);
      window.removeEventListener('hero:set-virtual-frame', onSetVirtualFrame);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [drawFrame]);

  // Virtual touch/wheel progress driver strictly for locked < 600px smartphone Hero
  useEffect(() => {
    if (!isUnder600 || !isMobileLocked) return;
    const section = sectionRef.current;
    if (!section) return;

    let lastTouchY: number | null = null;

    const applyVirtualDelta = (deltaY: number) => {
      const swipeRange = Math.max(900, window.innerHeight * 2.1);
      const step = deltaY / swipeRange;

      // Instant direction reversal relative to currently displayed frame
      if (deltaY < 0 && targetProgressRef.current > smoothProgressRef.current + 0.015) {
        targetProgressRef.current = smoothProgressRef.current;
      } else if (deltaY > 0 && targetProgressRef.current < smoothProgressRef.current - 0.015) {
        targetProgressRef.current = smoothProgressRef.current;
      }

      targetProgressRef.current = Math.max(0, Math.min(1, targetProgressRef.current + step));
    };

    const handleTouchStart = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-hero-enter-btn]')) {
        lastTouchY = null;
        return;
      }
      lastTouchY = e.touches[0]?.clientY ?? null;
    };

    const handleTouchMove = (e: TouchEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('[data-hero-enter-btn]')) return;
      const currentTouchY = e.touches[0]?.clientY;
      if (currentTouchY === undefined) return;
      if (lastTouchY === null) {
        lastTouchY = currentTouchY;
        return;
      }

      e.preventDefault();
      const deltaY = lastTouchY - currentTouchY; // > 0 = swipe UP (advance), < 0 = swipe DOWN (rewind)
      lastTouchY = currentTouchY;
      applyVirtualDelta(deltaY);
    };

    const handleTouchEnd = () => {
      lastTouchY = null;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 1) return;
      applyVirtualDelta(e.deltaY);
    };

    section.addEventListener('touchstart', handleTouchStart, { passive: true });
    section.addEventListener('touchmove', handleTouchMove, { passive: false });
    section.addEventListener('touchend', handleTouchEnd, { passive: true });
    section.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    section.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      section.removeEventListener('touchstart', handleTouchStart);
      section.removeEventListener('touchmove', handleTouchMove);
      section.removeEventListener('touchend', handleTouchEnd);
      section.removeEventListener('touchcancel', handleTouchEnd);
      section.removeEventListener('wheel', handleWheel);
    };
  }, [isUnder600, isMobileLocked]);

  const jumpToProgress = (targetP: number) => {
    const section = sectionRef.current;
    if (!section) return;
    sound.playClick();
    const totalScrollable = Math.max(0, section.offsetHeight - window.innerHeight);
    const sectionTop = section.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: sectionTop + totalScrollable * targetP,
      behavior: 'smooth',
    });
  };

  const currentFrame = Math.min(
    TOTAL_FRAMES,
    Math.max(1, Math.round(progress * (TOTAL_FRAMES - 1)) + 1)
  );
  const activeChapterIndex = CHAPTERS.findIndex(
    (c, idx) =>
      progress >= c.range[0] &&
      (progress < c.range[1] || idx === CHAPTERS.length - 1)
  );
  const activeChapter = CHAPTERS[Math.max(0, activeChapterIndex)];
  const loadPercent = Math.round((loadedCount / TOTAL_FRAMES) * 100);
  const isFullyLoaded = loadedCount >= TOTAL_FRAMES;

  const isVirtualMobileLocked = isUnder600 && isMobileLocked;

  return (
    <section
      id="hero"
      ref={sectionRef}
      className={
        isVirtualMobileLocked
          ? 'fixed inset-0 h-[100dvh] w-full z-40 overflow-hidden bg-[#05060A] touch-none overscroll-y-none'
          : isUnder600
          ? 'relative w-full h-[100dvh] overflow-hidden bg-[#05060A]'
          : 'relative w-full bg-[#05060A] touch-pan-y'
      }
      style={isUnder600 ? undefined : { height: `${SCROLL_HEIGHT_VH}vh` }}
    >
      {/* Sticky Full-Viewport Stage (100dvh prevents mobile/WebView toolbar clipping & flicker) */}
      <div
        className={
          isUnder600
            ? 'relative h-full w-full overflow-hidden bg-[#05060A]'
            : 'sticky top-0 h-[100dvh] w-full overflow-hidden bg-[#05060A] touch-pan-y'
        }
      >
        {/* Instant CSS fallback frame while canvas initializes */}
        <img
          src={getFrameSrc(0)}
          alt=""
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
            firstFrameReady ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{ objectPosition: '58% center' }}
        />

        {/* High-FPS Full-Bleed Scroll-Scrubbed Canvas */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block"
          style={{
            transform: `scale(${1 + progress * 0.03})`,
            transformOrigin: 'center center',
            willChange: 'transform',
          }}
        />

        {/* Wide Left Gradient Scrim for Crisp Readability Over Both Vault & Bright Sunrise Frames */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(5,6,10,0.88) 0%, rgba(5,6,10,0.62) 34%, rgba(5,6,10,0.16) 62%, rgba(5,6,10,0.34) 100%)',
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(5,6,10,0.65) 0%, rgba(5,6,10,0.0) 18%, rgba(5,6,10,0.0) 76%, rgba(5,6,10,0.92) 100%)',
          }}
        />
        {/* Subtle Cyan Reactive Glow Pulse */}
        <div
          className="absolute inset-0 pointer-events-none transition-opacity duration-300"
          style={{
            background:
              'radial-gradient(circle at 55% 50%, rgba(0,245,255,0.12) 0%, rgba(0,245,255,0.0) 55%)',
            opacity: 0.25 + Math.sin(progress * Math.PI) * 0.5,
          }}
        />

        {/* Subtle Scanline Texture */}
        <div className="absolute inset-0 scanlines opacity-15 pointer-events-none" />

        {/* Wide Full-Screen Overlay Container: Safe Navbar & Bottom HUD Clearance */}
        <div className="relative z-20 h-full w-full px-5 sm:px-8 md:px-12 lg:px-14 pt-24 pb-20 md:pt-28 md:pb-10">
          <div className="relative w-full h-full">
            {CHAPTERS.map((chapter, idx) => {
              const Icon = chapter.icon;
              const isFirst = idx === 0;
              const isLast = idx === CHAPTERS.length - 1;
              const { opacity, translateY, scale } = getChapterState(
                progress,
                chapter.range,
                isFirst,
                isLast
              );
              const isInteractive = opacity > 0.35;

              return (
                <div
                  key={chapter.id}
                  className={`absolute inset-0 flex flex-col ${
                    isFirst
                      ? 'justify-end items-center pb-2 md:pb-10 lg:pb-2'
                      : isLast
                      ? 'justify-end items-center pb-16 min-[600px]:pb-0 min-[600px]:justify-center min-[600px]:items-start'
                      : 'justify-end items-center pb-2 min-[600px]:pb-0 min-[600px]:justify-center min-[600px]:items-start'
                  }`}
                  style={{ pointerEvents: isInteractive ? 'auto' : 'none' }}
                >
                  <div
                    className={`w-full flex flex-col will-change-transform ${
                      isFirst
                        ? 'max-w-xl md:max-w-5xl items-center text-center'
                        : 'max-w-md min-[600px]:max-w-xl xl:max-w-2xl pr-0 lg:pr-8 items-center text-center min-[600px]:items-start min-[600px]:text-left'
                    }`}
                    style={{
                      opacity,
                      transform: `translate3d(0, ${translateY}px, 0) scale(${scale})`,
                    }}
                  >
                    {/* Eyebrow Pill */}
                    {chapter.eyebrow && (
                      <div className="inline-flex items-center gap-2 px-2.5 sm:px-3.5 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-[#00F5FF]/35 mb-2.5 sm:mb-3.5 shadow-[0_0_22px_rgba(0,245,255,0.2)] max-w-full">
                        <Icon className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#00F5FF] shrink-0" />
                        <span className="text-[10px] sm:text-xs font-mono font-semibold tracking-[0.12em] sm:tracking-[0.16em] text-[#00F5FF] uppercase truncate">
                          {chapter.eyebrow}
                        </span>
                      </div>
                    )}

                    {/* Bold Typography: One-Line Bottom-Center on Desktop/Tablet for Name Slide */}
                    {isFirst ? (
                      <h1 className="text-[clamp(1.75rem,6.5vw,3rem)] md:text-[3rem] lg:text-[4rem] xl:text-[4.75rem] md:whitespace-nowrap font-extrabold font-orbitron tracking-tight leading-[1.06] mb-2.5 sm:mb-3 md:mb-2">
                        <span className="block md:inline text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300">
                          {chapter.titleLine1}
                        </span>{' '}
                        <span className="block md:inline text-[#00F5FF] text-glow-cyan mt-1 md:mt-0">
                          {chapter.titleLine2}
                        </span>
                      </h1>
                    ) : (
                      <h2
                        className={`${
                          chapter.titleLine2.length > 14
                            ? 'text-[clamp(1.45rem,5.5vw,2.35rem)] lg:text-[2.15rem] xl:text-[2.6rem]'
                            : 'text-[clamp(1.6rem,6vw,2.65rem)] lg:text-[2.45rem] xl:text-[2.9rem]'
                        } font-extrabold font-orbitron tracking-tight leading-[1.06] mb-2.5 sm:mb-3`}
                      >
                        <span className="block text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-slate-300">
                          {chapter.titleLine1}
                        </span>
                        <span className="block text-[#00F5FF] text-glow-cyan mt-1">
                          {chapter.titleLine2}
                        </span>
                      </h2>
                    )}

                    {/* Narrative Subtitle */}
                    <p
                      className={`text-xs sm:text-sm lg:text-[0.95rem] xl:text-base text-slate-200/95 font-space leading-relaxed drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)] ${
                        isFirst
                          ? 'max-w-md sm:max-w-lg md:max-w-xl mx-auto mb-1 min-[600px]:mb-3.5 sm:mb-4'
                          : 'max-w-md min-[600px]:max-w-lg mx-auto min-[600px]:mx-0 mb-1 min-[600px]:mb-3.5 sm:mb-4'
                      }`}
                    >
                      {chapter.subtitle}
                    </p>

                    {/* Feature Tags (hidden below 600px viewport width) */}
                    <div
                      className={`hidden min-[600px]:flex flex-wrap items-center gap-1.5 sm:gap-2 ${
                        isFirst ? 'justify-center mb-1' : 'mb-4 sm:mb-5'
                      }`}
                    >
                      {chapter.tags.map((tag) => (
                        <span
                          key={tag}
                          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-lg bg-slate-950/70 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-mono text-slate-200 tracking-wide"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#00F5FF]" />
                          {tag}
                        </span>
                      ))}
                    </div>

                    {/* Primary Action Buttons (Final Chapter Only, hidden below 600px width) */}
                    {chapter.showPrimaryCTAs && (
                      <div className="hidden min-[600px]:flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3 sm:gap-4">
                        <button
                          onClick={() => {
                            sound.playClick();
                            onNavigate('projects');
                          }}
                          onMouseEnter={() => sound.playHover()}
                          className="group relative w-full sm:w-auto min-h-[46px] px-6 sm:px-7 py-3.5 rounded-xl font-mono text-xs font-bold tracking-wider text-black overflow-hidden transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_28px_rgba(0,245,255,0.42)] cursor-pointer flex items-center justify-center"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] group-hover:brightness-110" />
                          <span className="relative z-10 flex items-center justify-center gap-2">
                            <Cpu className="w-4 h-4 text-black" />
                            <span>EXPLORE FLUTTER APPS</span>
                            <ChevronRight className="w-3.5 h-3.5 text-black transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </button>

                        <button
                          onClick={() => {
                            sound.playClick();
                            onOpenCVModal();
                          }}
                          onMouseEnter={() => sound.playHover()}
                          className="w-full sm:w-auto min-h-[46px] px-6 sm:px-7 py-3.5 rounded-xl glass-panel font-mono text-xs font-bold tracking-wider text-slate-100 border border-white/25 hover:border-[#00F5FF]/70 hover:text-[#00F5FF] transition-all flex items-center justify-center gap-2 group shadow-lg cursor-pointer"
                        >
                          <Terminal className="w-4 h-4 text-[#00F5FF] group-hover:animate-pulse" />
                          <span>DOWNLOAD RESUME CV</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right-Edge Interactive Chapter Navigation Rail (Desktop Only) */}
        <div className="hidden lg:flex flex-col items-end gap-4 absolute right-10 xl:right-14 top-1/2 -translate-y-1/2 z-30">
          {CHAPTERS.map((chapter, idx) => {
            const isActive = idx === Math.max(0, activeChapterIndex);
            return (
              <button
                key={chapter.id}
                onClick={() => jumpToProgress(chapter.jumpTo)}
                onMouseEnter={() => sound.playHover()}
                className="group flex items-center gap-3 cursor-pointer"
                aria-label={`Jump to ${chapter.label}`}
              >
                <span
                  className={`font-mono text-xs tracking-[0.2em] transition-all duration-300 ${
                    isActive
                      ? 'text-[#00F5FF] opacity-100 translate-x-0'
                      : 'text-slate-300 opacity-0 group-hover:opacity-100 translate-x-2 group-hover:translate-x-0'
                  }`}
                >
                  {chapter.code} &bull; {chapter.label}
                </span>
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-2.5 h-8 bg-[#00F5FF] shadow-[0_0_14px_rgba(0,245,255,0.9)]'
                      : 'w-2 h-2 bg-white/35 group-hover:bg-[#00F5FF]/85 group-hover:scale-125'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Wide Edge-to-Edge Bottom HUD Telemetry Strip & Scroll Cue */}
        <div className="absolute inset-x-0 bottom-0 z-30 px-5 sm:px-8 md:px-12 lg:px-16 pb-4 sm:pb-6 pt-6 sm:pt-10 pointer-events-none">
          <div className="w-full flex items-end justify-between gap-3 sm:gap-4">
            {/* Left Telemetry */}
            <div className="flex flex-col gap-1 sm:gap-1.5 font-mono text-[11px] sm:text-xs text-slate-300/95">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#00F5FF] animate-pulse" />
                <span className="text-[#00F5FF] tracking-[0.14em] sm:tracking-[0.18em] font-semibold">
                  {activeChapter.status}
                </span>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 text-slate-300/80">
                <span className="hidden md:inline-flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-[#7C4DFF]" />
                  Thirupuram, Trivandrum
                </span>
                <span className="hidden md:inline text-slate-500">|</span>
                <span>
                  {String(currentFrame).padStart(3, '0')}/{TOTAL_FRAMES}
                </span>
                <span className="text-slate-500">|</span>
                <span className="text-white">{Math.round(progress * 100)}%</span>
              </div>
            </div>

            {/* Right Status / Frame Preload Progress */}
            <div className="hidden sm:flex flex-col items-end gap-1.5 font-mono text-xs text-slate-300/85">
              {!isFullyLoaded ? (
                <div className="flex items-center gap-2">
                  <span className="tracking-widest text-slate-200">
                    BUFFERING {loadPercent}%
                  </span>
                  <div className="w-24 h-1 rounded-full bg-white/15 overflow-hidden">
                    <div
                      className="h-full bg-[#00F5FF] transition-all duration-200"
                      style={{ width: `${loadPercent}%` }}
                    />
                  </div>
                </div>
              ) : (
                <span className="tracking-[0.18em] text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {TOTAL_FRAMES} FRAMES SYNCED
                </span>
              )}
              <span className="tracking-[0.14em] text-slate-400">
                CHAPTER {activeChapter.code} OF 05
              </span>
            </div>
          </div>

          {/* Full-Width Glowing Cyan-to-Violet Progress Bar */}
          <div className="w-full mt-4 h-[2px] bg-white/15 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] shadow-[0_0_12px_rgba(0,245,255,0.85)]"
              style={{ width: `${Math.max(2, progress * 100)}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
};
