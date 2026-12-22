import React, { useState, useEffect, useRef } from 'react';
import {
  getISTTime,
  fetchLiveWeather,
  requestPreciseGpsWeather,
  type LiveWeatherData,
} from '../../lib/realtimeService';
import {
  Wifi,
  BatteryCharging,
  Signal,
  MessageSquare,
  Settings,
  ChevronLeft,
  Sliders,
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudRain,
  CloudDrizzle,
  CloudLightning,
  CloudFog,
  Snowflake,
  RefreshCw,
  MapPin,
  Volume2,
  Bluetooth,
  Menu as MenuIcon,
  Image as ImageIcon,
  Fingerprint,
  PenTool,
  X,
  User,
  Mail,
  Award,
  Smartphone,
  Tablet,
  Trophy,
} from 'lucide-react';
import { sound } from '../audio/audioEngine';
import { PhoneApp } from './apps/PhoneApp';
import { NotesApp } from './apps/NotesApp';
import { BrowserApp } from './apps/BrowserApp';
import { GalleryApp } from './apps/GalleryApp';
import { SettingsApp } from './apps/SettingsApp';
import { ProfileApp } from './apps/ProfileApp';
import { SkillsApp } from './apps/SkillsApp';
import { MessagesApp } from './apps/MessagesApp';
import { RealtimeChatApp } from './apps/RealtimeChatApp';
import { RallyGameApp } from './apps/RallyGameApp';
import { InteractiveWallpaper } from './InteractiveWallpaper';

// Desktop apps catalog for fluid layout morphing (Filtered to core apps + 1-on-1 Realtime Chat)
const HOME_APPS = [
  { id: 'profile', name: 'Profile', iconImage: './app-icons/profile.png', icon: User, bgGradient: 'from-cyan-500 to-blue-600', badge: 'PS' },
  { id: 'gallery', name: 'Gallery', iconImage: './app-icons/gallery.png', icon: ImageIcon, bgGradient: 'from-rose-500 to-pink-600', badge: 'Projects' },
  { id: 'skills', name: 'Skills', icon: Award, bgGradient: 'from-violet-500 to-indigo-600', badge: 'Flutter' },
  { id: 'messages', name: 'Mail', iconImage: './app-icons/mail.png', icon: Mail, bgGradient: 'from-emerald-500 to-teal-600', badge: 'Email' },
  { id: 'chat', name: 'Live Chat', iconImage: './app-icons/chat.png', icon: MessageSquare, bgGradient: 'from-cyan-600 to-blue-700', badge: '1-on-1' },
  { id: 'rally', name: 'Rally Game', iconImage: './app-icons/rally3d.png', icon: Trophy, bgGradient: 'from-amber-600 to-red-600', badge: '3D' },
  { id: 'settings', name: 'Settings', iconImage: './app-icons/settings.png', icon: Settings, bgGradient: 'from-slate-600 to-slate-800' },
];

interface SmartPhoneViewProps {
  onOpenCVModal?: () => void;
  initialApp?: string | null;
}

export const SmartPhoneView: React.FC<SmartPhoneViewProps> = ({
  onOpenCVModal,
  initialApp = null,
}) => {
  // Screen state machine: 'off' | 'aod' | 'lock' | 'home'
  const [screenState, setScreenState] = useState<'off' | 'aod' | 'lock' | 'home'>('home');
  const [activeApp, setActiveApp] = useState<string | null>(initialApp ?? null);
  const [currentTime, setCurrentTime] = useState('12:45');
  const [currentDate, setCurrentDate] = useState('Mon, Oct 26');

  // Quick settings and overlays
  const [quickSettingsOpen, setQuickSettingsOpen] = useState(false);
  const [volumeLevel, setVolumeLevel] = useState(80);
  const [showVolumeHud, setShowVolumeHud] = useState(false);
  const [brightness, setBrightness] = useState(90);
  const [wifiEnabled, setWifiEnabled] = useState(true);
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true);
  const [soundMode, setSoundMode] = useState<'sound' | 'vibrate' | 'mute'>('sound');

  // S-Pen & Air Command state
  const [isSPenEjected, setIsSPenEjected] = useState(false);
  const [airCommandOpen, setAirCommandOpen] = useState(false);

  // Focus / Click-to-Select scroll lock state
  const [isPhoneSelected, setIsPhoneSelected] = useState(false);

  // Hardware transformation controls (Galaxy Z Fold 6 Mechanical Kinematics)
  const [isLandscape, setIsLandscape] = useState(false);
  const [isFoldingTransition, setIsFoldingTransition] = useState(false);
  const [scaleFactor, setScaleFactor] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 400) {
      return Number(Math.min(0.85, Math.max(0.72, (window.innerWidth - 36) / 350)).toFixed(2));
    }
    return 0.85;
  });
  const isAutoFoldingOnScroll = useRef(false);
  const phoneChassisRef = useRef<HTMLDivElement>(null);
  const [scrollPrompt, setScrollPrompt] = useState<string | null>(null);
  const scrollAttemptsRef = useRef(0);
  const lastScrollTimeRef = useRef(0);
  const scrollResetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Click/tap outside or Escape to deselect phone & restore normal webpage scroll
  useEffect(() => {
    if (!isPhoneSelected) return;

    const handleOutsideTap = (e: Event) => {
      const target = e.target as Node | null;
      if (phoneChassisRef.current && target && !phoneChassisRef.current.contains(target)) {
        setIsPhoneSelected(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPhoneSelected(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideTap, true);
    document.addEventListener('touchstart', handleOutsideTap, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsideTap, true);
      document.removeEventListener('touchstart', handleOutsideTap, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isPhoneSelected]);

  // While phone is selected on touchscreens, contain scrolling strictly inside scrollable phone apps
  // and prevent webpage scrolling even on non-scrollable screens or at inner scroll boundaries
  useEffect(() => {
    if (!isPhoneSelected) return;
    const chassis = phoneChassisRef.current;
    if (!chassis) return;

    let lastY = 0;

    const findScrollableInPhone = (startNode: EventTarget | null): HTMLElement | null => {
      let node = startNode instanceof HTMLElement ? startNode : null;
      while (node && chassis.contains(node)) {
        if (
          node.classList.contains('overflow-y-auto') &&
          node.scrollHeight > node.clientHeight + 1
        ) {
          return node;
        }
        node = node.parentElement;
      }
      return null;
    };

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        lastY = e.touches[0].clientY;
      }
    };

    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const currentY = e.touches[0].clientY;
      const deltaY = lastY - currentY; // > 0 = swiping up (scroll down)
      lastY = currentY;

      const scroller = findScrollableInPhone(e.target);
      if (scroller) {
        const canScrollDown = deltaY > 0 && scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 1;
        const canScrollUp = deltaY < 0 && scroller.scrollTop > 1;
        if (canScrollDown || canScrollUp) {
          e.stopPropagation();
          return;
        }
      }

      // Prevent webpage scroll when touching non-scrollable phone UI or hitting inner app bounds
      e.preventDefault();
      e.stopPropagation();
    };

    chassis.addEventListener('touchstart', onTouchStart, { passive: true });
    chassis.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => {
      chassis.removeEventListener('touchstart', onTouchStart);
      chassis.removeEventListener('touchmove', onTouchMove);
    };
  }, [isPhoneSelected]);

  const toggleFold = () => {
    sound.playClick();
    setIsFoldingTransition(true);
    setIsLandscape((prev) => {
      const next = !prev;
      if (!next) {
        document.body.style.overflow = '';
      }
      return next;
    });
    setTimeout(() => {
      setIsFoldingTransition(false);
    }, 2000);
  };

  // In tablet mode: lock webpage scrolling completely so contents NEVER overlap the tablet!
  // Only on the 3rd scroll down does the tablet fold back to smartphone view and scroll down to the next section
  // Scrolling inside the phone chassis / chat app will NEVER fold or scroll the webpage
  useEffect(() => {
    if (!isLandscape) {
      document.body.style.overflow = '';
      scrollAttemptsRef.current = 0;
      setScrollPrompt(null);
      if (scrollResetTimerRef.current) clearTimeout(scrollResetTimerRef.current);
      return;
    }

    // Lock page scroll while tablet is open so webpage content cannot scroll behind or overlap the tablet
    document.body.style.overflow = 'hidden';

    let touchStartY = 0;

    // Check if an event target is located inside the phone frame / active app
    const isInsideDeviceOrApp = (target: EventTarget | null): boolean => {
      if (!target) return false;
      const node = target as Node;
      if (phoneChassisRef.current && phoneChassisRef.current.contains(node)) {
        return true;
      }
      return false;
    };

    const triggerFoldAndScrollDown = () => {
      if (isAutoFoldingOnScroll.current) return;
      isAutoFoldingOnScroll.current = true;
      scrollAttemptsRef.current = 0;
      setScrollPrompt(null);
      if (scrollResetTimerRef.current) clearTimeout(scrollResetTimerRef.current);

      sound.playClick();
      setIsFoldingTransition(true);
      setIsLandscape(false);
      document.body.style.overflow = ''; // Unlock scroll for smooth sequential transition

      // Give mechanical fold transition time to fluidly morph before advancing
      setTimeout(() => {
        setIsFoldingTransition(false);
        isAutoFoldingOnScroll.current = false;
        window.dispatchEvent(new CustomEvent('portfolio:navigate', { detail: 'skills' }));
      }, 700);
    };

    const registerScrollDownAttempt = (e: Event) => {
      e.preventDefault();
      const now = Date.now();
      // Debounce rapid continuous wheel/touch momentum ticks so distinct user scroll strokes are counted
      if (now - lastScrollTimeRef.current < 280) {
        return;
      }
      lastScrollTimeRef.current = now;

      scrollAttemptsRef.current += 1;

      if (scrollResetTimerRef.current) {
        clearTimeout(scrollResetTimerRef.current);
      }
      // If user stops scrolling for 2.2s, reset counter back to 0 (stays in tablet mode)
      scrollResetTimerRef.current = setTimeout(() => {
        scrollAttemptsRef.current = 0;
        setScrollPrompt(null);
      }, 2200);

      if (scrollAttemptsRef.current === 1) {
        sound.playHover();
        setScrollPrompt('Scroll down twice more to fold into phone (1/3)');
      } else if (scrollAttemptsRef.current === 2) {
        sound.playHover();
        setScrollPrompt('Scroll once more to fold & explore page (2/3)');
      } else if (scrollAttemptsRef.current >= 3) {
        triggerFoldAndScrollDown();
      }
    };

    const handleWheel = (e: WheelEvent) => {
      // NEVER intercept scrolls inside the phone chassis or active chat app!
      if (isInsideDeviceOrApp(e.target)) {
        return;
      }

      // Outside the phone chassis, prevent ANY window scrolling while in tablet mode!
      e.preventDefault();

      if (e.deltaY > 12) {
        registerScrollDownAttempt(e);
      } else if (e.deltaY < -15) {
        // Scrolled upwards, reset scroll count
        scrollAttemptsRef.current = 0;
        setScrollPrompt(null);
      }
    };

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        touchStartY = e.touches[0].clientY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (isInsideDeviceOrApp(e.target)) {
        return;
      }
      e.preventDefault();

      if (e.touches.length === 1) {
        const deltaY = touchStartY - e.touches[0].clientY;
        if (deltaY > 35) {
          touchStartY = e.touches[0].clientY;
          registerScrollDownAttempt(e);
        } else if (deltaY < -35) {
          scrollAttemptsRef.current = 0;
          setScrollPrompt(null);
        }
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInsideDeviceOrApp(e.target)) return;
      const active = document.activeElement;
      if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) return;

      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        e.preventDefault();
        registerScrollDownAttempt(e);
      } else if (['ArrowUp', 'PageUp'].includes(e.key)) {
        e.preventDefault();
        scrollAttemptsRef.current = 0;
        setScrollPrompt(null);
      }
    };

    const handleScrollLock = () => {
      if (!isAutoFoldingOnScroll.current && window.scrollY > 0) {
        window.scrollTo(0, 0);
      }
    };

    window.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollLock);

    return () => {
      document.body.style.overflow = '';
      if (scrollResetTimerRef.current) clearTimeout(scrollResetTimerRef.current);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollLock);
    };
  }, [isLandscape]);

  // System Customization
  const [wallpaperTheme, setWallpaperTheme] = useState('cyber');
  const [is120Hz, setIs120Hz] = useState(true);
  const [navStyle, setNavStyle] = useState<'buttons' | 'gestures'>('buttons');

  // Real-time Weather state (Silently geolocated by IP on load with Thirupuram fallback)
  const [liveWeather, setLiveWeather] = useState<LiveWeatherData>({
    temp: 29,
    condition: 'Sunny',
    location: 'Thirupuram',
    city: 'Thirupuram',
    isDay: true,
    weatherCode: 0,
    iconType: 'sun',
  });
  const [isRefreshingWeather, setIsRefreshingWeather] = useState(false);

  // Clean display location helper that guarantees "My Location" is never displayed
  const displayLocation =
    liveWeather.location && liveWeather.location !== 'My Location'
      ? liveWeather.location.split(',')[0]
      : liveWeather.city && liveWeather.city !== 'My Location'
      ? liveWeather.city
      : 'Thirupuram';

  // Manual refresh / location trigger (Optionally calls precise GPS only on explicit user click)
  const handleManualWeatherRefresh = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setIsRefreshingWeather(true);
    sound.playClick();
    try {
      sessionStorage.removeItem('ps_visitor_weather_cache_v2');
      sessionStorage.removeItem('ps_visitor_weather_cache_v3');
      sessionStorage.removeItem('ps_visitor_weather_cache_v4');
    } catch {}

    const gpsRes = await requestPreciseGpsWeather();
    if (gpsRes && gpsRes.location && gpsRes.location !== 'My Location') {
      setLiveWeather(gpsRes);
    } else {
      const refreshed = await fetchLiveWeather(true);
      if (refreshed && refreshed.location && refreshed.location !== 'My Location') {
        setLiveWeather(refreshed);
      }
    }
    setIsRefreshingWeather(false);
  };

  const renderWeatherIcon = (
    iconType: LiveWeatherData['iconType'] = 'sun',
    className = 'w-3.5 h-3.5'
  ) => {
    switch (iconType) {
      case 'moon':
        return <Moon className={`${className} text-indigo-300 shrink-0`} />;
      case 'partlyCloudy':
        return <CloudSun className={`${className} text-amber-300 shrink-0`} />;
      case 'cloud':
        return <Cloud className={`${className} text-slate-300 shrink-0`} />;
      case 'rain':
        return <CloudRain className={`${className} text-cyan-400 shrink-0`} />;
      case 'drizzle':
        return <CloudDrizzle className={`${className} text-cyan-300 shrink-0`} />;
      case 'thunder':
        return <CloudLightning className={`${className} text-amber-400 shrink-0`} />;
      case 'snow':
        return <Snowflake className={`${className} text-sky-200 shrink-0`} />;
      case 'fog':
        return <CloudFog className={`${className} text-slate-300 shrink-0`} />;
      case 'sun':
      default:
        return <Sun className={`${className} text-amber-400 shrink-0 animate-pulse`} />;
    }
  };

  // Real-time IST Clock (12-hour AM/PM) & Weather Ticker
  useEffect(() => {
    const updateTime = () => {
      const ist = getISTTime();
      setCurrentTime(ist.time12);
      setCurrentDate(ist.dateShort);
    };
    updateTime();
    const timerInterval = setInterval(updateTime, 1000);

    // Fetch live weather from Open-Meteo
    fetchLiveWeather().then((w) => setLiveWeather(w));
    const weatherInterval = setInterval(() => {
      fetchLiveWeather().then((w) => setLiveWeather(w));
    }, 10 * 60 * 1000);

    return () => {
      clearInterval(timerInterval);
      clearInterval(weatherInterval);
    };
  }, []);

  // Hardware button handlers
  const handlePowerButton = () => {
    sound.playClick();
    if (screenState === 'off') {
      setScreenState('lock');
    } else if (screenState === 'aod') {
      setScreenState('lock');
    } else {
      setScreenState('aod');
      setActiveApp(null);
      setQuickSettingsOpen(false);
    }
  };

  const handleVolumeUp = () => {
    sound.playClick();
    setVolumeLevel((v) => Math.min(100, v + 10));
    setShowVolumeHud(true);
    setTimeout(() => setShowVolumeHud(false), 2000);
  };

  const handleVolumeDown = () => {
    sound.playClick();
    setVolumeLevel((v) => Math.max(0, v - 10));
    setShowVolumeHud(true);
    setTimeout(() => setShowVolumeHud(false), 2000);
  };

  // S-Pen Eject / Insert toggle
  const toggleSPen = () => {
    sound.playSPen();
    const nextState = !isSPenEjected;
    setIsSPenEjected(nextState);
    if (nextState) {
      setAirCommandOpen(true);
    } else {
      setAirCommandOpen(false);
    }
  };

  // Unlock sequence
  const handleUnlock = () => {
    sound.playUnlock();
    setScreenState('home');
  };

  const goHome = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    sound.playClick();
    setActiveApp(null);
    setQuickSettingsOpen(false);
  };

  const openApp = (appId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    sound.playClick();
    setActiveApp(appId);
    setQuickSettingsOpen(false);
  };

  const isCoveringScreen = isLandscape;
  const effectiveScale = isLandscape ? 1.0 : scaleFactor;

  return (
    <div
      className={`perspective-2000 w-full transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)] flex flex-col items-center justify-start sm:justify-center select-none ${
        isCoveringScreen
          ? 'fixed inset-0 z-50 bg-[#020408]/95 backdrop-blur-2xl p-2 sm:p-4 pt-4 sm:pt-6 overflow-y-auto sm:overflow-hidden'
          : 'relative p-1 sm:p-2'
      }`}
    >
      {/* FLOATING ACCESSIBLE HUD TOGGLE: FOLD / UNFOLD DEVICE (Hidden on very small phones < 640px) */}
      <div className="hidden sm:flex z-50 mb-3 sm:mb-4 items-center justify-center animate-fluid-scale shrink-0">
        <button
          onClick={toggleFold}
          className="rotating-blue-active group relative flex items-center gap-3.5 px-5 sm:px-6 py-2.5 sm:py-3 rounded-2xl glass-panel border border-[#00F5FF]/60 bg-[#060a14]/95 hover:bg-[#00F5FF]/20 hover:border-[#00F5FF] shadow-[0_0_28px_rgba(0,245,255,0.3)] hover:shadow-[0_0_40px_rgba(0,245,255,0.5)] transition-all duration-300 hover:scale-[1.03] active:scale-95 cursor-pointer font-mono"
          title="Fold / Unfold Device (Samsung Galaxy Z Fold 6 Mechanical Kinematics)"
          aria-label="Fold or Unfold Device"
        >
          <div className="relative flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-[#00F5FF]/20 border border-[#00F5FF]/60 text-[#00F5FF] group-hover:scale-110 transition-transform">
            {isLandscape ? (
              <Smartphone className="w-4 h-4 sm:w-5 sm:h-5 text-[#00F5FF]" />
            ) : (
              <Tablet className="w-4 h-4 sm:w-5 sm:h-5 text-[#00F5FF]" />
            )}
          </div>

          <div className="flex flex-col items-start text-left">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wider text-white group-hover:text-[#00F5FF] transition-colors">
                {isLandscape ? 'Phone Mode' : 'Fold / Unfold Tablet Mode'}
              </span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full font-bold bg-[#00F5FF]/20 text-[#00F5FF] border border-[#00F5FF]/40">
                {isLandscape ? 'UNFOLDED' : 'FOLDED'}
              </span>
            </div>
            <span className="text-[11px] text-slate-300">
              {isLandscape ? 'Inner 7.6" Display • Click to Fold' : 'Cover Display • Click to Unfold 7.6" Tablet'}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-1.5 pl-3 border-l border-white/10 text-[11px] text-slate-300 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>2000ms Spring</span>
          </div>
        </button>
      </div>

      {/* DEVICE WORKSPACE CONTAINER: Phone + Right-Side Tools on Tablet/Desktop, Stacked Below on Mobile */}
      <div
        className={
          !isLandscape
            ? 'relative flex flex-col md:flex-row items-center md:items-start justify-center gap-4 lg:gap-6 w-full transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)]'
            : 'relative flex flex-col xl:flex-row items-center xl:items-start justify-center gap-4 lg:gap-6 w-full max-w-[1260px] transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)]'
        }
      >
        {/* PHYSICAL 3D STAGE FOR DEVICE CHASSIS & AMBIENT SHADOW */}
        <div
          style={{
            width: isLandscape ? 'min(980px, 94vw)' : 'min(350px, 92vw)',
            transition: 'width 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
          }}
          className="relative preserve-3d flex items-center justify-center shrink-0"
        >
          {/* Dynamic Ambient Floor Shadow Underneath */}
          <div
            className="pointer-events-none absolute -bottom-4 sm:-bottom-6 left-1/2 -translate-x-1/2 transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)] rounded-full bg-cyan-500/20"
            style={{
              width: isLandscape ? 'min(940px, 90vw)' : 'min(310px, 86vw)',
              height: isLandscape ? '44px' : '26px',
              filter: isLandscape ? 'blur(36px)' : 'blur(16px)',
              opacity: isLandscape ? 0.35 : 0.75,
            }}
          />

          {/* Physical Device Chassis (Samsung Galaxy Z Fold 6 Kinematics) */}
          <div
            ref={phoneChassisRef}
            data-lenis-prevent={isPhoneSelected ? '' : undefined}
            onClickCapture={() => {
              if (!isPhoneSelected) setIsPhoneSelected(true);
            }}
            onWheel={(e) => {
              if (isPhoneSelected) {
                e.stopPropagation();
              }
            }}
            onTouchMove={(e) => {
              if (isPhoneSelected) {
                e.stopPropagation();
              }
            }}
            style={{
              width: isLandscape ? 'min(980px, 94vw)' : 'min(350px, 92vw)',
              height: isLandscape ? 'min(620px, 82vh)' : '690px',
              transform: !isLandscape ? `scale(${effectiveScale})` : 'scale(1)',
              marginTop: !isLandscape ? `${(effectiveScale - 1) * 340}px` : '0px',
              marginBottom: !isLandscape ? `${(effectiveScale - 1) * 340}px` : '0px',
              marginRight: !isLandscape ? `${(effectiveScale - 1) * 160}px` : '0px',
              touchAction: isPhoneSelected ? 'none' : 'pan-y',
              transition:
                'width 2000ms cubic-bezier(0.32, 0.72, 0, 1), height 2000ms cubic-bezier(0.32, 0.72, 0, 1), transform 2000ms cubic-bezier(0.32, 0.72, 0, 1), margin 2000ms cubic-bezier(0.32, 0.72, 0, 1), border-color 0.25s ease, box-shadow 0.25s ease',
            }}
            className={`relative select-none preserve-3d will-change-transform bg-gradient-to-b from-[#181c26] via-[#0d1017] to-[#121620] p-2.5 flex flex-col justify-between overflow-hidden ${
              isPhoneSelected
                ? 'phone-selected-lock border-2 border-[#00F5FF]/30 shadow-[0_0_26px_rgba(0,245,255,0.35),0_25px_80px_rgba(0,0,0,0.95)]'
                : 'phone-unselected-pass border-[3px] border-[#2a3040]'
            } ${isFoldingTransition ? 'animate-fold-lift' : ''} ${
              isLandscape
                ? isPhoneSelected
                  ? 'rounded-[28px]'
                  : 'rounded-[28px] shadow-[0_25px_80px_rgba(0,0,0,0.95),0_0_50px_rgba(0,245,255,0.25)]'
                : isPhoneSelected
                ? 'rounded-[24px]'
                : 'rounded-[24px] shadow-[0_30px_90px_rgba(0,0,0,0.95),0_0_40px_rgba(0,245,255,0.2)]'
            }`}
          >
            {/* Rotating Electric-Blue Selection Border */}
            {isPhoneSelected && (
              <div
                aria-hidden="true"
                className={`selected-widget-orbit pointer-events-none absolute inset-0 z-50 ${
                  isLandscape ? 'rounded-[26px]' : 'rounded-[22px]'
                }`}
              />
            )}
            {/* Armor Aluminum Spine Hinge (Prominent on Left Edge in Phone Mode) */}
            <div
              className={`absolute -left-2 top-10 bottom-10 w-2.5 rounded-l-md bg-gradient-to-r from-[#1c2230] via-[#3d475d] to-[#141924] border-l border-y border-white/20 shadow-lg pointer-events-none transition-opacity duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
                isLandscape ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
              }`}
              title="Armor Aluminum Spine Hinge"
            >
              <div className="w-full h-full flex flex-col justify-between py-6 items-center opacity-40">
                <div className="w-1 h-3 rounded-full bg-white/40" />
                <div className="w-1 h-3 rounded-full bg-white/40" />
              </div>
            </div>
        {/* TACTILE HARDWARE BUTTONS */}
        {!isLandscape ? (
          <div className="absolute -right-2.5 top-28 z-20 flex flex-col gap-3">
            {/* Volume Rocker (Volume Up & Down) */}
            <div className="w-2.5 h-20 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-800 rounded-r-md border-r border-y border-white/20 shadow-md flex flex-col justify-between py-1 cursor-pointer">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleVolumeUp();
                }}
                className="h-9 w-full hover:bg-white/30 transition-colors cursor-pointer"
                title="Hardware Volume Up"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleVolumeDown();
                }}
                className="h-9 w-full hover:bg-white/30 transition-colors cursor-pointer"
                title="Hardware Volume Down"
              />
            </div>

            {/* Power Button */}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePowerButton();
              }}
              className="w-2.5 h-12 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-800 rounded-r-md border-r border-y border-white/20 shadow-md hover:bg-white/30 transition-colors cursor-pointer"
              title="Hardware Power Button (Sleep/Wake)"
            />
          </div>
        ) : (
          /* Tablet Hardware Buttons on Top Bezel */
          <div className="absolute -top-2 right-16 z-20 flex items-center gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePowerButton();
              }}
              className="w-12 h-2 bg-gradient-to-t from-slate-700 via-slate-600 to-slate-800 rounded-t-md border-t border-x border-white/20 shadow-md hover:bg-white/30 transition-colors cursor-pointer"
              title="Tablet Power Button"
            />
            <div className="w-20 h-2 bg-gradient-to-t from-slate-700 via-slate-600 to-slate-800 rounded-t-md border-t border-x border-white/20 shadow-md flex justify-between px-1 cursor-pointer">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleVolumeDown();
                }}
                className="w-9 h-full hover:bg-white/30 transition-colors cursor-pointer"
                title="Volume Down"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleVolumeUp();
                }}
                className="w-9 h-full hover:bg-white/30 transition-colors cursor-pointer"
                title="Volume Up"
              />
            </div>
          </div>
        )}

        {/* PHYSICAL S-PEN SLOT (BOTTOM LEFT OR TOP TABLET STRIP) */}
        {!isLandscape ? (
          <div
            onClick={toggleSPen}
            className="absolute -bottom-1.5 left-6 z-30 w-7 h-2 bg-slate-800 border-x border-b border-white/20 rounded-b cursor-pointer hover:bg-amber-500/40 transition-colors flex items-center justify-center"
            title="Click to eject/insert S-Pen stylus"
          >
            <div className={`w-3 h-1 rounded-full ${isSPenEjected ? 'bg-amber-400' : 'bg-slate-500'}`} />
          </div>
        ) : (
          <div
            onClick={toggleSPen}
            className="absolute -top-1.5 left-24 z-30 w-28 h-2 bg-slate-800 border-x border-t border-white/20 rounded-t cursor-pointer hover:bg-amber-500/40 transition-colors flex items-center justify-center gap-1.5"
            title="Magnetic Tablet S-Pen Dock"
          >
            <div className={`w-14 h-1 rounded-full ${isSPenEjected ? 'bg-amber-400' : 'bg-slate-500'}`} />
            <span className="text-[8px] font-mono text-amber-400 font-bold">S-PEN</span>
          </div>
        )}

        {/* Ejected Physical S-Pen Floating Stylus Graphic */}
        {isSPenEjected && (
          <div className={`absolute z-40 flex flex-col items-center animate-bounce pointer-events-none ${
            isLandscape ? '-right-10 top-12' : '-left-12 bottom-0'
          }`}>
            <div className="w-2.5 h-36 rounded-full bg-gradient-to-b from-slate-800 via-slate-700 to-amber-500 border border-white/30 shadow-2xl flex flex-col items-center justify-between p-1">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-400" />
              <div className="w-1 h-3 rounded bg-white/40" />
            </div>
            <span className="text-[9px] font-mono font-bold text-amber-400 mt-1">S-PEN</span>
          </div>
        )}

        {/* Outer Titanium Casing (Sharp rectangular corners of smartphone/tablet) */}
        <div className="relative w-full h-full flex flex-col justify-between overflow-hidden">
          {/* Metallic rim reflection highlight */}
          <div className={`absolute inset-0 border border-white/10 pointer-events-none transition-all duration-[2000ms] ease-[cubic-bezier(0.25,1,0.35,1)] ${
            isLandscape ? 'rounded-[25px]' : 'rounded-[21px]'
          }`} />

          {/* Foldable AMOLED Display */}
          <div
            style={{ filter: `brightness(${brightness}%)` }}
            className={`relative w-full h-full bg-[#05060A] overflow-hidden flex flex-col justify-between border border-black shadow-inner transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)] ${
              isLandscape ? 'rounded-[22px]' : 'rounded-[18px]'
            }`}
          >
            {/* Top Camera (Punch-Hole on Cover, Under-Display Position on Inner Foldable) */}
            <div
              style={{
                transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
                left: isLandscape ? '75%' : '50%',
                top: isLandscape ? '10px' : '8px',
              }}
              className="absolute -translate-x-1/2 z-50 flex items-center justify-center pointer-events-none"
            >
              <div className="w-3.5 h-3.5 rounded-full bg-black border border-white/20 flex items-center justify-center shadow-lg">
                <div className="w-1.5 h-1.5 rounded-full bg-[#0c1c2e]" />
              </div>
            </div>

            {/* SCREEN VIEWPORT CONTAINER */}
            <div className="relative w-full h-full z-20 flex flex-col justify-between overflow-hidden overscroll-contain select-none">

            {/* VERTICAL VOLUME SLIDER HUD OVERLAY */}
            {showVolumeHud && (
              <div className="absolute top-24 right-3 z-50 bg-[#0d121e]/90 backdrop-blur-xl p-2 rounded-2xl border border-white/10 shadow-2xl flex flex-col items-center gap-2 animate-fluid-scale">
                <Volume2 className="w-4 h-4 text-[#00F5FF]" />
                <div className="w-2 h-24 bg-slate-800 rounded-full overflow-hidden flex flex-col justify-end">
                  <div
                    className="w-full bg-gradient-to-t from-[#00F5FF] to-[#3D5AFE] rounded-full transition-all duration-300 ease-out"
                    style={{ height: `${volumeLevel}%` }}
                  />
                </div>
                <span className="text-[9px] font-mono text-white">{volumeLevel}%</span>
              </div>
            )}

            {/* S-PEN AIR COMMAND FLOATING RADIAL MENU */}
            {airCommandOpen && (
              <div className="absolute right-4 bottom-24 z-50 bg-[#0e1424]/95 backdrop-blur-2xl p-3 rounded-3xl border border-amber-400/40 shadow-[0_0_30px_rgba(245,158,11,0.3)] space-y-2 animate-fluid-scale w-48">
                <div className="flex items-center justify-between pb-1 border-b border-white/10">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400 font-space">
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Air Command</span>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setAirCommandOpen(false);
                    }}
                    className="text-slate-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-1 text-xs font-sans">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      sound.playClick();
                      openApp('notes', e);
                      setAirCommandOpen(false);
                    }}
                    className="w-full p-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-left text-white flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>📝 Create Note</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      sound.playShutter();
                      setAirCommandOpen(false);
                    }}
                    className="w-full p-2 rounded-xl bg-white/5 hover:bg-amber-500/20 text-left text-white flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>📸 Screen Capture</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      toggleSPen();
                    }}
                    className="w-full p-2 rounded-xl bg-amber-500/10 text-amber-300 text-left flex items-center gap-2 cursor-pointer"
                  >
                    <span>↩️ Insert S-Pen</span>
                  </button>
                </div>
              </div>
            )}

            {/* SCREEN STATE 1: POWER OFF (Screen completely black) */}
            {screenState === 'off' && (
              <div
                onClick={() => setScreenState('lock')}
                className="absolute inset-0 bg-black z-40 flex flex-col items-center justify-center cursor-pointer text-slate-700 text-xs font-mono"
              >
                <span>Tap to wake</span>
              </div>
            )}

            {/* SCREEN STATE 2: ALWAYS ON DISPLAY (AOD) */}
            {screenState === 'aod' && (
              <div
                onClick={() => setScreenState('lock')}
                className={`absolute inset-0 bg-black z-40 flex p-6 cursor-pointer text-white animate-fadeIn ${
                  isLandscape
                    ? 'flex-row items-center justify-around'
                    : 'flex-col items-center justify-center'
                }`}
              >
                <div className="text-center space-y-1">
                  <div className="text-4xl font-extrabold font-orbitron text-slate-200 tracking-tight">
                    {currentTime}
                  </div>
                  <div className="text-xs font-mono text-slate-400">{currentDate}</div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] font-mono text-[#00F5FF] pt-2">
                    <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                    <span>98% &bull; Smart Phone AOD</span>
                  </div>
                </div>

                <div
                  className={`flex flex-col items-center gap-2 text-slate-500 text-[10px] font-mono ${
                    isLandscape ? 'relative' : 'absolute bottom-16'
                  }`}
                >
                  <Fingerprint className="w-8 h-8 text-[#00F5FF] animate-pulse" />
                  <span>Tap or swipe to unlock</span>
                </div>
              </div>
            )}

            {/* SCREEN STATE 3: LOCK SCREEN */}
            {screenState === 'lock' && (
              <div
                className={`relative flex-1 z-40 text-white animate-fadeIn overflow-hidden ${
                  isLandscape
                    ? 'p-4 grid grid-cols-2 gap-4 items-center'
                    : 'flex flex-col justify-between p-6'
                }`}
              >
                <InteractiveWallpaper theme={wallpaperTheme} isLandscape={isLandscape} />

                {/* Lock Screen Clock & Information */}
                <div
                  className={`relative z-10 space-y-1 ${
                    isLandscape ? 'text-left pl-3' : 'text-center pt-8'
                  }`}
                >
                  <div
                    className={`${
                      isLandscape ? 'text-4xl' : 'text-5xl'
                    } font-extrabold font-orbitron tracking-tight text-white drop-shadow-lg`}
                  >
                    {currentTime}
                  </div>
                  <div className="text-xs font-space font-medium text-slate-200">{currentDate}</div>
                  <div className="text-xs font-mono text-[#00F5FF]">
                    {displayLocation} &bull; {liveWeather.temp}&deg;C {liveWeather.condition}
                  </div>

                  {/* Quick Shortcuts */}
                  <div className="flex items-center gap-3 pt-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleUnlock();
                        openApp('profile', e);
                      }}
                      className="p-2.5 rounded-full bg-black/50 border border-white/10 text-[#00F5FF] hover:scale-110 transition-transform cursor-pointer"
                      title="Profile"
                    >
                      <User className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleUnlock();
                        openApp('messages', e);
                      }}
                      className="p-2.5 rounded-full bg-black/50 border border-white/10 text-emerald-400 hover:scale-110 transition-transform cursor-pointer"
                      title="Mail"
                    >
                      <Mail className="w-4 h-4" />
                    </button>
                    {isLandscape && (
                      <span className="text-[10px] font-mono text-slate-400">Quick Launch</span>
                    )}
                  </div>
                </div>

                {/* Notifications & Fingerprint in Landscape */}
                <div
                  className={`relative z-10 flex flex-col items-center gap-3 ${
                    isLandscape ? 'pr-3' : 'space-y-2'
                  }`}
                >
                  <div className="w-full glass-panel p-2.5 rounded-2xl border border-white/10 flex items-center justify-between text-xs backdrop-blur-xl">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-xl bg-cyan-500/20 text-[#00F5FF] flex items-center justify-center">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-white text-[11px]">Professional Flutter Sprint</div>
                        <div className="text-[9px] text-slate-300">Firebase real-time sync verified</div>
                      </div>
                    </div>
                    <span className="text-[8px] text-slate-400 font-mono">Just now</span>
                  </div>

                  {/* Fingerprint Scanner with Ultrasonic Ripple */}
                  <div className="flex flex-col items-center gap-1.5 pb-1">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleUnlock();
                      }}
                      className="relative w-12 h-12 rounded-full bg-cyan-500/20 hover:bg-cyan-500/30 border border-[#00F5FF]/50 flex items-center justify-center group active:scale-95 transition-all shadow-[0_0_20px_rgba(0,245,255,0.4)] cursor-pointer"
                    >
                      <Fingerprint className="w-7 h-7 text-[#00F5FF] group-hover:scale-110 transition-transform" />
                      <span className="absolute inset-0 rounded-full bg-[#00F5FF]/30 animate-ping pointer-events-none" />
                    </button>
                    <span className="text-[9px] font-mono text-slate-300">Swipe up or touch sensor to unlock</span>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN STATE 4: HOME SCREEN & RUNNING APPS */}
            {screenState === 'home' && (
              <>
                {/* SMART PHONE TOP STATUS BAR */}
                <div
                  onClick={() => setQuickSettingsOpen(!quickSettingsOpen)}
                  className={`relative z-40 px-5 pt-2 pb-1 flex items-center justify-between font-mono text-slate-300 cursor-pointer hover:bg-white/5 transition-colors ${
                    isLandscape ? 'text-[10px] px-6 pt-1 pb-0.5' : 'text-[11px]'
                  }`}
                  title="Click to toggle Quick Settings shade"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-white tracking-tight">{currentTime}</span>
                    <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30">
                      5G
                    </span>
                    {isLandscape && (
                      <span className="text-[9px] text-slate-400 hidden sm:inline">
                        &bull; {displayLocation} &bull; {liveWeather.temp}&deg;C
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <Signal className="w-3 h-3 text-slate-300" />
                    <Wifi className={`w-3 h-3 ${wifiEnabled ? 'text-[#00F5FF]' : 'text-slate-500'}`} />
                    <div className="flex items-center gap-0.5">
                      <span className="text-[10px] text-slate-200">98%</span>
                      <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                  </div>
                </div>

                {/* QUICK SETTINGS PULL-DOWN NOTIFICATION SHADE */}
                {quickSettingsOpen && (
                  <div className="absolute inset-x-2 top-8 z-50 bg-[#0b0f1a]/95 backdrop-blur-3xl p-4 rounded-3xl border border-white/15 shadow-2xl space-y-4 animate-fluid-shade">
                    <div className="flex items-center justify-between pb-2 border-b border-white/10">
                      <div className="text-xs font-space font-bold text-white flex items-center gap-1.5">
                        <Sliders className="w-3.5 h-3.5 text-[#00F5FF]" />
                        <span>{isLandscape ? 'Tablet View' : 'Smart Phone'} &bull; Control Center</span>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{currentDate}</span>
                    </div>

                    {/* Quick Toggle Tiles */}
                    <div className="grid grid-cols-4 gap-2 text-center">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          sound.playClick();
                          setWifiEnabled(!wifiEnabled);
                        }}
                        className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          wifiEnabled ? 'bg-[#00F5FF] text-black shadow-md' : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        <Wifi className="w-4 h-4" />
                        <span className="text-[9px] font-mono font-bold">Wi-Fi</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          sound.playClick();
                          setSoundMode((s) => (s === 'sound' ? 'vibrate' : s === 'vibrate' ? 'mute' : 'sound'));
                        }}
                        className="p-2.5 rounded-2xl bg-[#3D5AFE] text-white shadow-md flex flex-col items-center gap-1 transition-all cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        <span className="text-[9px] font-mono font-bold capitalize">{soundMode}</span>
                      </button>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          sound.playClick();
                          setBluetoothEnabled(!bluetoothEnabled);
                        }}
                        className={`p-2.5 rounded-2xl flex flex-col items-center gap-1 transition-all cursor-pointer ${
                          bluetoothEnabled ? 'bg-[#7C4DFF] text-white shadow-md' : 'bg-white/10 text-slate-400'
                        }`}
                      >
                        <Bluetooth className="w-4 h-4" />
                        <span className="text-[9px] font-mono font-bold">Bluetooth</span>
                      </button>

                      {/* Mode Toggle: Switch to Tablet / Switch to Smartphone */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFold();
                          setQuickSettingsOpen(false);
                        }}
                        className="p-2.5 rounded-2xl bg-gradient-to-br from-[#00F5FF]/20 to-[#7C4DFF]/20 border border-[#00F5FF]/60 text-white shadow-md flex flex-col items-center gap-1 transition-all hover:scale-105 active:scale-95 cursor-pointer"
                        title={isLandscape ? 'Switch to Smartphone Portrait View' : 'Switch to Tablet Landscape View'}
                      >
                        {isLandscape ? (
                          <Smartphone className="w-4 h-4 text-[#00F5FF]" />
                        ) : (
                          <Tablet className="w-4 h-4 text-[#7C4DFF]" />
                        )}
                        <span className="text-[9px] font-mono font-bold text-[#00F5FF] truncate max-w-full">
                          {isLandscape ? 'Switch Phone' : 'Switch Tab'}
                        </span>
                      </button>
                    </div>

                    {/* Screen Brightness Slider */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>Display Brightness</span>
                        <span className="text-[#00F5FF]">{brightness}%</span>
                      </div>
                      <input
                        type="range"
                        min="30"
                        max="100"
                        value={brightness}
                        onChange={(e) => setBrightness(Number(e.target.value))}
                        className="w-full h-2 bg-slate-800 rounded-full appearance-none cursor-pointer accent-[#00F5FF]"
                      />
                    </div>

                    <div className="text-[10px] font-mono text-slate-400 flex items-center justify-between pt-1">
                      <span>{isLandscape ? 'Tablet Workstation [Fold 6 Kinematics]' : 'Smart Phone [PS Edition]'}</span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setQuickSettingsOpen(false);
                        }}
                        className="text-[#00F5FF] hover:underline cursor-pointer"
                      >
                        Close Shade
                      </button>
                    </div>
                  </div>
                )}

                {/* DISPLAY AREA: FLUID MORPHING HOME SCREEN OR IN-APP FRAME */}
                <div className="relative flex-1 overflow-hidden z-10 flex flex-col">
                  {activeApp === null ? (
                    /* UNIFIED FLUID HOME SCREEN (Fluid 2D Layout Morphing) */
                    <div className="relative flex-1 w-full h-full overflow-hidden select-none">
                      {/* Constellation Particle Canvas (Continuously expands without resetting particles) */}
                      <InteractiveWallpaper theme={wallpaperTheme} isLandscape={isLandscape} />

                      {/* TOP WEATHER CAPSULE (FLUID HORIZONTAL MORPH) */}
                      <div
                        style={{
                          transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
                          ...(isLandscape
                            ? {
                                top: '12px',
                                left: '20px',
                                right: '20px',
                                height: '76px',
                              }
                            : {
                                top: '8px',
                                left: '10px',
                                right: '10px',
                                height: '80px',
                              }),
                        }}
                        className="absolute z-10 glass-panel rounded-2xl sm:rounded-3xl border border-white/10 text-white shadow-lg backdrop-blur-2xl overflow-hidden"
                      >
                        {!isLandscape ? (
                          /* SMARTPHONE COVER SCREEN WIDGET (Image 3 Clean 3-Row Layout) */
                          <div className="w-full h-full px-3.5 py-2.5 flex items-center justify-between select-none">
                            {/* Left Column: 3 Clean Rows */}
                            <div className="flex flex-col justify-between h-full min-w-0 pr-2">
                              {/* Row 1: Dynamic Weather Icon, Location & Refresh */}
                              <div className="flex items-center gap-1.5 min-w-0">
                                {renderWeatherIcon(liveWeather.iconType, 'w-3.5 h-3.5')}
                                <button
                                  type="button"
                                  onClick={(e) => handleManualWeatherRefresh(e)}
                                  className="flex items-center gap-1 font-space font-bold text-xs text-white hover:text-[#00F5FF] tracking-wide truncate transition-colors text-left cursor-pointer"
                                  title="Click to refresh live weather or use precise location"
                                >
                                  <MapPin className="w-3 h-3 text-[#00F5FF] shrink-0" />
                                  <span className="truncate">{displayLocation}</span>
                                  <RefreshCw
                                    className={`w-2.5 h-2.5 text-slate-400 hover:text-white shrink-0 ${
                                      isRefreshingWeather ? 'animate-spin text-[#00F5FF]' : ''
                                    }`}
                                  />
                                </button>
                              </div>
                              {/* Row 2: Date */}
                              <div className="text-[11px] font-mono text-slate-300 truncate">
                                {currentDate}
                              </div>
                              {/* Row 3: 120Hz LTPO Indicator */}
                              <div className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                                <span>{is120Hz ? '120Hz LTPO' : '60Hz Engine'}</span>
                              </div>
                            </div>

                            {/* Right Column: 3 Clean Rows */}
                            <div className="flex flex-col justify-between items-end h-full shrink-0 pl-2">
                              {/* Row 1: Temp & Condition */}
                              <div className="text-xs font-mono font-bold text-[#00F5FF] tracking-tight">
                                {liveWeather.temp}&deg;C {liveWeather.condition}
                              </div>
                              {/* Row 2: Time */}
                              <div className="text-sm font-orbitron font-extrabold text-[#00F5FF] tracking-wider drop-shadow-[0_0_8px_rgba(0,245,255,0.4)] leading-tight">
                                {currentTime}
                              </div>
                              {/* Row 3: Screen Mode Tag */}
                              <div className="text-[9px] font-mono text-cyan-400/80 uppercase tracking-widest">
                                Cover 22:9
                              </div>
                            </div>
                          </div>
                        ) : (
                          /* TABLET WIDESCREEN BANNER WIDGET (Image 8 Spacious Layout) */
                          <div className="w-full h-full px-5 py-2 flex items-center justify-between select-none">
                            {/* Left Side: Squircle Icon & Weather Info */}
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-11 h-11 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                                {renderWeatherIcon(liveWeather.iconType, 'w-6 h-6')}
                              </div>
                              <div className="flex flex-col justify-center min-w-0">
                                <div className="flex items-center gap-2.5">
                                  <button
                                    type="button"
                                    onClick={(e) => handleManualWeatherRefresh(e)}
                                    className="flex items-center gap-1 font-space font-bold text-sm text-white hover:text-[#00F5FF] tracking-wide truncate transition-colors text-left cursor-pointer"
                                    title="Click to refresh live weather"
                                  >
                                    <MapPin className="w-3.5 h-3.5 text-[#00F5FF] shrink-0" />
                                    <span className="truncate">{displayLocation}</span>
                                    <RefreshCw
                                      className={`w-3 h-3 text-slate-400 hover:text-white shrink-0 ml-1 ${
                                        isRefreshingWeather ? 'animate-spin text-[#00F5FF]' : ''
                                      }`}
                                    />
                                  </button>
                                  <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#00F5FF]/15 text-[#00F5FF] font-mono border border-[#00F5FF]/30 font-bold shrink-0">
                                    {liveWeather.temp}&deg;C {liveWeather.condition}
                                  </span>
                                </div>
                                <div className="text-[11px] font-mono text-slate-400 mt-1 flex items-center gap-2">
                                  <span>{currentDate} (IST)</span>
                                  <span>&bull;</span>
                                  <span className="text-emerald-400 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                    {is120Hz ? '120Hz LTPO' : '60Hz Engine'}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Right Side: Big Digital Clock & Widescreen Tag */}
                            <div className="flex flex-col items-end shrink-0 pl-4">
                              <div className="text-2xl lg:text-3xl font-extrabold font-orbitron text-[#00F5FF] tracking-tight drop-shadow-[0_0_12px_rgba(0,245,255,0.4)]">
                                {currentTime}
                              </div>
                              <span className="text-[9px] font-mono text-cyan-400 uppercase tracking-widest mt-0.5">
                                FOLD 6 INNER &bull; WIDESCREEN
                              </span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* DESKTOP APP SQUIRCLE GRID (Smartphone 4x6 / Tablet 7x5 - Bottom-Aligned Grid) */}
                      <div
                        style={{
                          transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
                          ...(isLandscape
                            ? { top: '96px', bottom: '76px', left: '16px', right: '16px' }
                            : { top: '94px', bottom: '70px', left: '10px', right: '10px' }),
                        }}
                        className="absolute z-10 overflow-hidden"
                      >
                        {HOME_APPS.map((app, i) => {
                          // 1. Smartphone View: 4 columns x 6 rows (all icons aligned at bottom: rows 4 & 5)
                          let phoneLeft: string;
                          let phoneTop: string;
                          const phoneWidth = '25%'; // 4 columns
                          const phoneHeight = `${100 / 6}%`; // 6 rows = 16.666%

                          if (i < 4) {
                            // Row index 4 (second row from bottom): Profile, Gallery, Skills, Messages
                            phoneLeft = `${i * 25}%`;
                            phoneTop = `${(4 / 6) * 100}%`; // 66.666%
                          } else {
                            // Row index 5 (bottom-most row): Chat, Snake Game, Settings (centered across 4 columns)
                            const col = i - 4;
                            phoneLeft = `${12.5 + col * 25}%`;
                            phoneTop = `${(5 / 6) * 100}%`; // 83.333%
                          }

                          // 2. Tablet View: 7 columns x 5 rows (all 7 icons aligned in bottom row 4)
                          const tabWidth = `${100 / 7}%`; // 7 columns = 14.2857%
                          const tabHeight = '20%'; // 5 rows = 20%
                          const tabLeft = `${i * (100 / 7)}%`;
                          const tabTop = '80%'; // Row index 4 (bottom row of 5)

                          return (
                            <div
                              key={app.id}
                              style={{
                                position: 'absolute',
                                left: isLandscape ? tabLeft : phoneLeft,
                                top: isLandscape ? tabTop : phoneTop,
                                width: isLandscape ? tabWidth : phoneWidth,
                                height: isLandscape ? tabHeight : phoneHeight,
                                transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
                              }}
                              className="flex items-center justify-center p-1"
                            >
                              <AppIcon
                                name={app.name}
                                icon={app.icon}
                                iconImage={app.iconImage}
                                bgGradient={app.bgGradient}
                                badge={app.badge}
                                compact={isLandscape}
                                onClick={(e) => openApp(app.id, e)}
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* PERSISTENT DOCK (UNDER THE ICONS AT BOTTOM CENTER) */}
                      <div
                        style={{
                          transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)',
                          ...(isLandscape
                            ? {
                                bottom: '10px',
                                left: '50%',
                                transform: 'translateX(-50%)',
                                width: 'min(520px, calc(100% - 32px))',
                                height: '56px',
                                flexDirection: 'row',
                              }
                            : {
                                bottom: '8px',
                                left: '10px',
                                right: '10px',
                                transform: 'none',
                                height: '54px',
                                width: 'calc(100% - 20px)',
                                flexDirection: 'row',
                              }),
                        }}
                        className="absolute z-10 glass-panel p-2 rounded-2xl sm:rounded-3xl border border-white/10 flex items-center justify-around shadow-2xl backdrop-blur-2xl"
                      >
                        <button
                          type="button"
                          onClick={(e) => openApp('profile', e)}
                          className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-2xl bg-white/5 hover:bg-cyan-500/20 text-white hover:scale-105 active:scale-95 transition-all duration-200 border border-white/10 hover:border-cyan-500/30 cursor-pointer"
                          title="Profile (Pullingal Soorath)"
                        >
                          <img src="./app-icons/profile.png" alt="Profile" className="w-4 h-4 object-contain rounded" />
                          {isLandscape && <span className="text-xs font-sans font-medium text-white">Profile</span>}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openApp('gallery', e)}
                          className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-2xl bg-white/5 hover:bg-rose-500/20 text-white hover:scale-105 active:scale-95 transition-all duration-200 border border-white/10 hover:border-rose-500/30 cursor-pointer"
                          title="Gallery (Projects)"
                        >
                          <img src="./app-icons/gallery.png" alt="Gallery" className="w-4 h-4 object-contain rounded" />
                          {isLandscape && <span className="text-xs font-sans font-medium text-white">Gallery</span>}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openApp('skills', e)}
                          className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-2xl bg-white/5 hover:bg-violet-500/20 text-white hover:scale-105 active:scale-95 transition-all duration-200 border border-white/10 hover:border-violet-500/30 cursor-pointer"
                          title="Skills (Flutter, Dart, UI/UX)"
                        >
                          <Award className="w-4 h-4 text-violet-400" />
                          {isLandscape && <span className="text-xs font-sans font-medium text-white">Skills</span>}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openApp('messages', e)}
                          className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-2xl bg-white/5 hover:bg-emerald-500/20 text-white hover:scale-105 active:scale-95 transition-all duration-200 border border-white/10 hover:border-emerald-500/30 cursor-pointer"
                          title="Mail"
                        >
                          <img src="./app-icons/mail.png" alt="Mail" className="w-4 h-4 object-contain rounded" />
                          {isLandscape && <span className="text-xs font-sans font-medium text-white">Mail</span>}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => openApp('chat', e)}
                          className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-2xl bg-white/5 hover:bg-cyan-500/20 text-white hover:scale-105 active:scale-95 transition-all duration-200 border border-white/10 hover:border-cyan-500/30 cursor-pointer"
                          title="Chat"
                        >
                          <img src="./app-icons/chat.png" alt="Chat" className="w-4 h-4 object-contain rounded" />
                          {isLandscape && <span className="text-xs font-sans font-medium text-white">Chat</span>}
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* IN-APP CONTAINER (Edge-to-edge for tablet, chat, & Rally Game) */
                    <div className={`flex-1 min-h-0 flex flex-col ${isLandscape || activeApp === 'chat' || activeApp === 'rally' || activeApp === 'rally3d' || activeApp === 'snake' ? 'p-0' : 'p-2'} overflow-hidden overscroll-contain animate-fluid-scale`}>
                      {activeApp !== 'chat' && activeApp !== 'rally' && activeApp !== 'rally3d' && activeApp !== 'snake' && (
                        <div className={`flex items-center justify-between pb-1.5 mb-1.5 border-b border-white/10 shrink-0 ${isLandscape ? 'px-3 pt-2 bg-[#060a14]/90' : ''}`}>
                          <button
                            type="button"
                            onClick={(e) => goHome(e)}
                            onMouseEnter={() => sound.playHover()}
                            className="flex items-center gap-1 text-xs font-mono text-[#00F5FF] hover:underline font-semibold cursor-pointer"
                          >
                            <ChevronLeft className="w-4 h-4" />
                            <span>Home Screen</span>
                          </button>
                          <span className="text-[10px] font-mono text-slate-400 uppercase tracking-tight">
                            {isLandscape ? 'Fold 6 Inner • Widescreen Tablet' : 'Smart Phone View'}
                          </span>
                        </div>
                      )}

                      <div className="flex-1 min-h-0 overflow-hidden overscroll-contain relative">
                        {activeApp === 'profile' && (
                          <ProfileApp
                            onOpenCVModal={onOpenCVModal}
                            onOpenMessages={() => openApp('messages')}
                          />
                        )}
                        {activeApp === 'gallery' && (
                          <GalleryApp onLaunchApp={(appId) => openApp(appId)} />
                        )}
                        {activeApp === 'skills' && <SkillsApp />}
                        {activeApp === 'messages' && <MessagesApp />}
                        {activeApp === 'phone' && <PhoneApp />}
                        {activeApp === 'notes' && <NotesApp isSPenActive={isSPenEjected} />}
                        {activeApp === 'browser' && <BrowserApp />}
                        {activeApp === 'settings' && (
                          <SettingsApp
                            currentWallpaper={wallpaperTheme}
                            onSelectWallpaper={(wp) => setWallpaperTheme(wp)}
                            is120Hz={is120Hz}
                            onToggle120Hz={() => setIs120Hz(!is120Hz)}
                            navStyle={navStyle}
                            onToggleNavStyle={() => setNavStyle(navStyle === 'buttons' ? 'gestures' : 'buttons')}
                            onOpenCVModal={onOpenCVModal}
                          />
                        )}
                        {activeApp === 'chat' && (
                          <RealtimeChatApp
                            onOpenCVModal={onOpenCVModal}
                            isTablet={isLandscape}
                            onGoHome={goHome}
                          />
                        )}
                        {(activeApp === 'rally' || activeApp === 'rally3d' || activeApp === 'snake') && (
                          <RallyGameApp isTablet={isLandscape} onGoHome={goHome} />
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* SYSTEM NAVIGATION BAR */}
                {navStyle === 'buttons' ? (
                  <div
                    className={`relative z-40 flex items-center justify-between border-t border-white/5 bg-[#07090f]/95 backdrop-blur-md ${
                      isLandscape ? 'h-7 px-12' : 'h-9 px-6'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        setQuickSettingsOpen(!quickSettingsOpen);
                      }}
                      className="text-white hover:text-[#00F5FF] p-1 active:scale-90 transition-all duration-200 cursor-pointer"
                      title="Recents"
                    >
                      <MenuIcon className="w-5 h-5" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => goHome(e)}
                      className="p-1 px-4 text-white hover:text-[#00F5FF] active:scale-95 transition-all duration-200 cursor-pointer"
                      title="Home"
                    >
                      <div className="w-10 h-1.5 rounded-full bg-white hover:bg-[#00F5FF] hover:w-12 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]" />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => goHome(e)}
                      className="text-white hover:text-[#00F5FF] p-1 active:scale-90 transition-all duration-200 cursor-pointer"
                      title="Back"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={(e) => goHome(e)}
                    className={`relative z-40 flex items-center justify-center cursor-pointer hover:bg-white/5 ${
                      isLandscape ? 'h-4' : 'h-5'
                    }`}
                  >
                    <div className="w-24 h-1 rounded-full bg-slate-400 hover:bg-[#00F5FF] hover:w-28 active:scale-95 transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)]" />
                  </div>
                )}
              </>
            )}
            </div>
          </div>
        </div>
      </div>
    </div>

      {/* Dedicated Tools Dock for Smart Phone: Stacked 2-Column Grid Below on Mobile, Right Dock on Tablet/Desktop */}
      {!isLandscape && (
        <div className="grid grid-cols-2 md:flex md:flex-col gap-2.5 z-30 font-mono text-xs w-full max-w-[350px] md:w-[215px] shrink-0 md:pt-6 transition-all duration-[2000ms] ease-[cubic-bezier(0.25,1,0.35,1)] animate-fluid-scale">
          <div className="col-span-2 text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest px-1 flex items-center gap-1.5">
            <Sliders className="w-3 h-3 text-[#00F5FF]" />
            <span>STUDIO TOOLS</span>
          </div>

          {/* Primary Featured Control: Unfold to Tablet Mode (High Visibility) */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFold();
            }}
            onMouseEnter={() => sound.playHover()}
            className="rotating-blue-active hidden sm:flex col-span-2 group glass-panel min-h-[60px] px-4 py-3.5 rounded-2xl border border-[#00F5FF]/70 bg-gradient-to-r from-[#00F5FF]/20 via-[#3D5AFE]/20 to-[#7C4DFF]/20 hover:from-[#00F5FF]/35 hover:to-[#7C4DFF]/35 text-white shadow-[0_0_26px_rgba(0,245,255,0.32)] hover:shadow-[0_0_38px_rgba(0,245,255,0.55)] transition-all duration-300 hover:scale-[1.03] active:scale-95 items-center justify-start gap-3 backdrop-blur-xl w-full cursor-pointer"
            title="Unfold to 7.6-inch Tablet View"
          >
            <div className="w-9 h-9 rounded-xl bg-[#00F5FF]/20 border border-[#00F5FF]/60 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
              <Tablet className="w-5 h-5 text-[#00F5FF]" />
            </div>
            <div className="flex flex-col items-start text-left min-w-0">
              <span className="text-sm font-orbitron font-bold tracking-wide text-white group-hover:text-[#00F5FF] transition-colors whitespace-nowrap">
                TABLET MODE
              </span>
              <span className="text-[11px] font-mono text-[#00F5FF] whitespace-nowrap">
                Unfold 7.6&quot; Display &rarr;
              </span>
            </div>
          </button>

          {/* Eject / Insert S-Pen Stylus */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleSPen();
            }}
            onMouseEnter={() => sound.playHover()}
            className={`rotating-blue-hover glass-panel min-h-[42px] px-3 py-2.5 rounded-2xl border transition-all flex items-center justify-center md:justify-start gap-2 shadow-md backdrop-blur-md w-full text-xs cursor-pointer ${
              isSPenEjected
                ? 'rotating-blue-active border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'border-white/10 hover:border-amber-400/50 hover:bg-amber-400/10 text-slate-300 hover:text-white'
            }`}
            title="Eject / Insert Virtual S-Pen Stylus"
          >
            <PenTool className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="whitespace-nowrap">{isSPenEjected ? 'Insert S-Pen' : 'Eject S-Pen'}</span>
          </button>

          {/* Display Size Scale Controller */}
          <div className="rotating-blue-hover col-span-2 glass-panel p-2.5 rounded-2xl border border-white/10 backdrop-blur-md flex flex-col gap-1.5 w-full">
            <span className="text-[10px] font-mono text-slate-400 px-1">Display Size</span>
            <div className="flex items-center justify-between gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
              {[0.75, 0.85, 1, 1.1].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    sound.playClick();
                    setScaleFactor(s);
                  }}
                  className={`rotating-blue-hover flex-1 py-1 rounded text-[10px] font-mono transition-colors text-center cursor-pointer ${
                    scaleFactor === s
                      ? 'bg-[#00F5FF] text-black font-bold shadow-[0_0_10px_rgba(0,245,255,0.4)]'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {s}x
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Dedicated Right-Side Tools Dock for Tablet Mode */}
      {isLandscape && (
        <div className="flex flex-row xl:flex-col gap-2.5 z-50 font-mono text-xs w-full xl:w-[195px] shrink-0 xl:pt-4 justify-center items-center xl:items-start transition-all duration-[2000ms] ease-[cubic-bezier(0.32,0.72,0,1)] animate-fluid-scale">
          <div className="hidden xl:flex text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest px-1 items-center gap-1.5">
            <Sliders className="w-3 h-3 text-[#7C4DFF]" />
            <span>TABLET TOOLS</span>
          </div>

          {/* SWITCH TO PHONE BUTTON (Primary Highlighted Action) */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFold();
            }}
            onMouseEnter={() => sound.playHover()}
            className="rotating-blue-hover glass-panel px-4 py-2.5 rounded-2xl text-xs font-mono font-bold tracking-wider text-[#00F5FF] bg-[#00F5FF]/20 border-2 border-[#00F5FF] hover:bg-[#00F5FF]/30 hover:shadow-[0_0_25px_rgba(0,245,255,0.5)] transition-all flex items-center gap-2 shadow-lg backdrop-blur-xl w-auto xl:w-full justify-center active:scale-95 cursor-pointer"
            title="Fold back to Smartphone Portrait View"
          >
            <Smartphone className="w-4 h-4 text-[#00F5FF]" />
            <span className="whitespace-nowrap">SWITCH TO PHONE</span>
          </button>

          {/* Eject / Insert S-Pen Stylus */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleSPen();
            }}
            onMouseEnter={() => sound.playHover()}
            className={`rotating-blue-hover glass-panel px-3.5 py-2.5 rounded-2xl border transition-all flex items-center gap-2 shadow-md backdrop-blur-md w-auto xl:w-full justify-center text-xs cursor-pointer ${
              isSPenEjected
                ? 'rotating-blue-active border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                : 'border-white/10 hover:border-amber-400/50 hover:bg-amber-400/10 text-slate-300 hover:text-white'
            }`}
            title="Eject / Insert Virtual S-Pen Stylus"
          >
            <PenTool className="w-3.5 h-3.5 text-amber-400" />
            <span className="whitespace-nowrap">{isSPenEjected ? 'S-Pen Ejected' : 'S-Pen Stylus'}</span>
          </button>

          {/* Close Tablet View */}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleFold();
            }}
            onMouseEnter={() => sound.playHover()}
            className="rotating-blue-hover glass-panel px-3.5 py-2.5 rounded-2xl border border-rose-500/30 hover:border-rose-500/60 hover:bg-rose-500/10 text-rose-300 hover:text-rose-200 transition-all flex items-center gap-2 shadow-md backdrop-blur-md w-auto xl:w-full justify-center text-xs cursor-pointer"
            title="Fold Tablet View"
          >
            <X className="w-4 h-4 text-rose-400" />
            <span className="whitespace-nowrap">Close Tablet</span>
          </button>
        </div>
      )}

      {/* Floating Scroll HUD Prompt in Tablet Mode */}
      {scrollPrompt && isLandscape && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#070b14]/95 backdrop-blur-xl border border-[#00F5FF]/50 px-5 py-2.5 rounded-full shadow-[0_0_25px_rgba(0,245,255,0.4)] flex items-center gap-2.5 text-xs font-mono text-[#00F5FF] pointer-events-none animate-fadeIn">
          <span className="w-2 h-2 rounded-full bg-[#00F5FF] animate-ping" />
          <span className="font-semibold tracking-wide">{scrollPrompt}</span>
        </div>
      )}
    </div>
    </div>
  );
};

// Squircle App Icon Helper Component
const AppIcon: React.FC<{
  name: string;
  icon?: React.ElementType;
  iconImage?: string;
  bgGradient?: string;
  badge?: string;
  compact?: boolean;
  onClick: (e: React.MouseEvent) => void;
}> = ({ name, icon: Icon, iconImage, bgGradient = 'from-slate-600 to-slate-800', badge, compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick(e);
      }}
      className="flex flex-col items-center gap-1 group active:scale-90 transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] cursor-pointer"
    >
      <div className="relative">
        <div
          style={{ transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)' }}
          className={`${
            compact ? 'w-10 h-10 rounded-[14px]' : 'w-11 h-11 sm:w-12 sm:h-12 rounded-[18px]'
          } ${
            iconImage ? 'bg-transparent' : `bg-gradient-to-br ${bgGradient} p-0.5`
          } shadow-md group-hover:scale-110 group-hover:-translate-y-1 group-hover:shadow-[0_0_20px_rgba(0,245,255,0.45)] flex items-center justify-center overflow-hidden`}
        >
          {iconImage ? (
            <img
              src={iconImage}
              alt={name}
              className={`w-full h-full object-contain ${compact ? 'rounded-[14px]' : 'rounded-[18px]'}`}
            />
          ) : (
            <div className={`w-full h-full ${compact ? 'rounded-[12px]' : 'rounded-[16px]'} bg-black/20 flex items-center justify-center text-white`}>
              {Icon && <Icon className={compact ? 'w-4 h-4' : 'w-5 h-5'} />}
            </div>
          )}
        </div>
        {badge && (
          <span
            style={{ transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)' }}
            className={`absolute -top-1 -right-1 px-1 py-0.2 rounded-full bg-[#00F5FF] ${
              compact ? 'text-[7px]' : 'text-[8px]'
            } font-mono font-bold text-black border border-black shadow-sm`}
          >
            {badge}
          </span>
        )}
      </div>
      <span
        style={{ transition: 'all 2000ms cubic-bezier(0.32, 0.72, 0, 1)' }}
        className={`${
          compact ? 'text-[9.5px] max-w-[72px]' : 'text-[10px] max-w-[64px]'
        } font-sans text-white group-hover:text-[#00F5FF] transition-colors truncate text-center font-medium drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]`}
      >
        {name}
      </span>
    </button>
  );
};

export const SamsungS23UltraOneUI = SmartPhoneView;
