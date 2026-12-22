import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Menu, X, Terminal, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { sound } from '../audio/audioEngine';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onOpenCVModal: () => void;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCVModal, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMuted, setIsMuted] = useState(sound.isMuted);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);

      const sections = ['hero', 'about', 'timeline', 'smartphone', 'skills', 'projects', 'connect'];
      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 200 && rect.bottom >= 200) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleSound = () => {
    const muted = sound.toggleMute();
    setIsMuted(muted);
  };

  const navLinks = [
    { id: 'hero', label: 'Core' },
    { id: 'about', label: 'Identity' },
    { id: 'timeline', label: 'Timeline' },
    { id: 'smartphone', label: 'Live Phone' },
    { id: 'skills', label: 'Matrix' },
    { id: 'projects', label: 'Showcase' },
    { id: 'connect', label: 'Connect' },
  ];

  return (
    <>
      <header
        className={`fixed top-3 sm:top-4 left-0 right-0 z-[46] px-3 sm:px-6 lg:px-10 xl:px-14 transition-all duration-300 ${
          isScrolled ? 'translate-y-0' : 'translate-y-0.5'
        }`}
      >
        <nav className="rotating-blue-active w-full glass-panel px-3.5 sm:px-6 lg:px-7 py-2.5 lg:py-3 rounded-full flex items-center justify-between gap-2 sm:gap-3 border border-[#00F5FF]/20 shadow-[0_10px_35px_rgba(0,0,0,0.6)] backdrop-blur-2xl">
          {/* Brand & User's Custom Logo Icon */}
          <div
            onClick={() => {
              onNavigate('hero');
              setMobileMenuOpen(false);
            }}
            onMouseEnter={() => sound.playHover()}
            className="min-w-0 flex-1 lg:flex-initial"
          >
            <BrandLogo />
          </div>

          {/* Desktop Navigation Links (1024px+ only) */}
          <div className="hidden lg:flex items-center gap-1 bg-[#05060A]/60 px-2.5 py-1.5 rounded-full border border-white/5 shrink-0">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    sound.playClick();
                    onNavigate(link.id);
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className={`rotating-blue-hover px-3.5 xl:px-4 py-2 rounded-full text-[0.9375rem] font-mono font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? 'rotating-blue-active bg-[#00F5FF]/15 text-[#00F5FF] border border-[#00F5FF]/40 shadow-[0_0_12px_rgba(0,245,255,0.25)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {link.label}
                </button>
              );
            })}
          </div>

          {/* Right Action Hub (Desktop 1024px+ controls, compact Hamburger on Mobile/Tablet) */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Audio Synthesizer Toggle (Desktop) */}
            <button
              onClick={toggleSound}
              onMouseEnter={() => sound.playHover()}
              className="rotating-blue-hover hidden lg:flex p-2.5 sm:px-3.5 sm:py-2 rounded-full glass-panel border border-white/10 hover:border-[#00F5FF]/40 text-slate-200 hover:text-[#00F5FF] transition-all items-center gap-2 text-sm font-mono whitespace-nowrap"
              title={isMuted ? 'Activate Procedural Cyber Audio' : 'Mute Audio'}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 text-slate-300" />
                  <span className="hidden xl:inline text-[0.8125rem] text-slate-300">AUDIO OFF</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 text-[#00F5FF] animate-pulse" />
                  <div className="flex items-end gap-0.5 h-3.5">
                    <span className="w-0.5 bg-[#00F5FF] h-2 animate-bounce" />
                    <span className="w-0.5 bg-[#00F5FF] h-3.5 animate-pulse" />
                    <span className="w-0.5 bg-[#00F5FF] h-2 animate-bounce" />
                  </div>
                </>
              )}
            </button>

            {/* Quick CV Download Trigger (Desktop) */}
            <button
              onClick={() => {
                sound.playClick();
                onOpenCVModal();
              }}
              onMouseEnter={() => sound.playHover()}
              className="rotating-blue-hover group hidden lg:flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-white/10 hover:border-sky-400/50 text-slate-200 hover:text-sky-400 text-[0.9375rem] font-mono font-semibold whitespace-nowrap transition-all"
            >
              <Terminal className="w-4 h-4 text-[#7C4DFF] group-hover:text-sky-400 transition-colors shrink-0" />
              <span>Download Resume CV</span>
            </button>

            {/* Glowing CTA "Hire Me" (Desktop) */}
            <button
              onClick={() => {
                sound.playClick();
                onNavigate('connect');
              }}
              onMouseEnter={() => sound.playHover()}
              className="rotating-blue-hover hidden lg:block relative group px-5 py-2.5 rounded-full overflow-hidden text-[0.9375rem] font-mono font-semibold tracking-wider text-black whitespace-nowrap transition-all hover:scale-105 active:scale-95"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] group-hover:brightness-110 transition-all" />
              <div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="relative z-10 flex items-center gap-1.5">
                <span>HIRE ME</span>
                <ArrowUpRight className="w-4 h-4 text-black" />
              </span>
            </button>

            {/* Mobile / Tablet Hamburger Toggle (< 1024px) */}
            <button
              onClick={() => {
                sound.playClick();
                setMobileMenuOpen(!mobileMenuOpen);
              }}
              className="lg:hidden min-w-[44px] min-h-[44px] p-2.5 rounded-full glass-panel border border-[#00F5FF]/40 bg-[#050811]/90 text-[#00F5FF] hover:border-[#00F5FF] hover:shadow-[0_0_16px_rgba(0,245,255,0.35)] flex items-center justify-center transition-all cursor-pointer"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile & Tablet Slide-Down Glassmorphic Drawer (< 1024px) */}
      {mobileMenuOpen && (
        <div
          data-lenis-prevent
          className="fixed inset-0 z-[45] bg-[#05060A]/95 backdrop-blur-3xl lg:hidden pt-24 px-5 sm:px-8 flex flex-col justify-between pb-8 overflow-y-auto animate-fadeIn"
        >
          <div className="flex flex-col gap-2.5">
            <div className="text-xs font-mono text-slate-400 pb-2.5 border-b border-white/10 flex items-center justify-between">
              <span>SYSTEM NAVIGATION</span>
              <span className="text-[#00F5FF]">PS // FLUTTER ARCHITECT</span>
            </div>

            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => {
                    sound.playClick();
                    onNavigate(link.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rotating-blue-hover flex items-center justify-between min-h-[48px] py-3 px-4 rounded-xl text-left font-space text-lg font-bold transition-all ${
                    isActive
                      ? 'rotating-blue-active bg-[#00F5FF]/15 text-[#00F5FF] border border-[#00F5FF]/40'
                      : 'text-slate-200 hover:text-[#00F5FF] hover:bg-white/5 border border-transparent hover:border-[#00F5FF]/20'
                  }`}
                >
                  <span>{link.label}</span>
                  <ArrowUpRight className="w-4 h-4 text-slate-400" />
                </button>
              );
            })}

            {/* Drawer Action Controls: Audio, Download Resume CV, HIRE ME */}
            <div className="grid grid-cols-2 gap-2.5 mt-3 pt-3 border-t border-white/10">
              <button
                onClick={toggleSound}
                className="min-h-[46px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl glass-panel border border-white/15 text-sm font-mono text-slate-200 hover:text-[#00F5FF] hover:border-[#00F5FF]/40 transition-all"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-slate-400" />
                    <span>AUDIO OFF</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#00F5FF]" />
                    <span className="text-[#00F5FF]">AUDIO ON</span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  setMobileMenuOpen(false);
                  onOpenCVModal();
                }}
                className="rotating-blue-hover min-h-[46px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl font-mono text-xs sm:text-sm text-[#7C4DFF] hover:text-sky-400 bg-[#7C4DFF]/10 border border-[#7C4DFF]/35 hover:border-sky-400/50 transition-all text-center"
              >
                <Terminal className="w-4 h-4 shrink-0" />
                <span>Download Resume CV</span>
              </button>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                setMobileMenuOpen(false);
                onNavigate('connect');
              }}
              className="mt-1 min-h-[48px] w-full py-3 px-4 rounded-xl font-mono text-sm font-bold tracking-wider text-black bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,245,255,0.3)]"
            >
              <span>HIRE ME</span>
              <ArrowUpRight className="w-4 h-4 text-black" />
            </button>
          </div>

          <div className="pt-5 mt-6 border-t border-white/10 flex flex-col gap-1.5 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#00F5FF] shrink-0" />
              <span>Pullingal Soorath &bull; Flutter Developer</span>
            </div>
            <span>Thirupuram, Trivandrum, Kerala, India</span>
          </div>
        </div>
      )}
    </>
  );
};
