import React, { useEffect, useState, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X, ExternalLink, Check, Cpu, ShieldAlert, ArrowRight, Lock } from 'lucide-react';
import { GithubIcon } from '../icons/SocialIcons';
import { sound } from '../audio/audioEngine';

export interface ProjectData {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  badge: string;
  description: string;
  fullOverview: string;
  architecturePoints: string[];
  metrics: { label: string; value: string }[];
  tags: string[];
  techStack: string[];
  color: string;
  githubUrl: string;
  liveUrl: string;
  screenType: 'dating' | 'mobile' | 'web' | 'fintech' | 'ai';
}

interface ProjectModalProps {
  project: ProjectData | null;
  onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
  const [restrictedMode, setRestrictedMode] = useState<'demo' | 'source' | null>(null);
  const [isClosingAlert, setIsClosingAlert] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  const openRestrictedAlert = (mode: 'demo' | 'source') => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    sound.playClick();
    setIsClosingAlert(false);
    setRestrictedMode(mode);
  };

  const closeRestrictedAlert = useCallback(() => {
    if (!restrictedMode || isClosingAlert) return;
    sound.playClick();
    setIsClosingAlert(true);
    closeTimerRef.current = window.setTimeout(() => {
      setRestrictedMode(null);
      setIsClosingAlert(false);
      closeTimerRef.current = null;
    }, 200);
  }, [restrictedMode, isClosingAlert]);

  const handleRequestWalkthrough = () => {
    sound.playClick();
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setRestrictedMode(null);
    setIsClosingAlert(false);
    onClose();

    window.setTimeout(() => {
      const target = document.getElementById('connect') || document.getElementById('contact');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 120);
  };

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  // Reset alert if modal switches/closes
  useEffect(() => {
    if (!project) {
      setRestrictedMode(null);
      setIsClosingAlert(false);
    }
  }, [project]);

  useEffect(() => {
    if (project) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          if (restrictedMode) {
            closeRestrictedAlert();
          } else {
            onClose();
          }
        }
      };
      window.addEventListener('keydown', handleKeyDown);

      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }
  }, [project, onClose, restrictedMode, closeRestrictedAlert]);

  if (!project) return null;

  const isRestrictedProject = project.id === 'thanusree-hms';

  return createPortal(
    <div
      className="fixed inset-0 z-[1000] flex items-center justify-center p-4 pt-20 sm:p-6 md:p-8 overflow-y-auto overscroll-contain bg-black/90 backdrop-blur-2xl animate-fadeIn"
      onClick={() => {
        sound.playClick();
        onClose();
      }}
    >
      <div
        data-lenis-prevent
        className="relative w-[94vw] sm:w-full max-w-4xl glass-panel rounded-3xl border border-white/20 p-5 sm:p-8 lg:p-10 shadow-[0_25px_80px_rgba(0,0,0,0.95)] my-auto max-h-[88vh] overflow-y-auto overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow Accent Header */}
        <div
          className="sticky -top-6 sm:-top-10 -mx-6 sm:-mx-10 h-1.5 rounded-t-3xl z-10"
          style={{ background: `linear-gradient(90deg, ${project.color}, #00F5FF, #7C4DFF)` }}
        />

        {/* Close Button */}
        <button
          type="button"
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-5 right-5 z-20 p-2.5 rounded-full glass-panel border border-white/10 text-slate-400 hover:text-white hover:border-[#00F5FF]/50 hover:bg-white/10 transition-all cursor-pointer"
          aria-label="Close project modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header telemetry */}
        <div className="flex items-center gap-2 mb-3">
          <span
            className="text-xs font-mono font-bold px-3 py-1 rounded-full uppercase"
            style={{
              backgroundColor: `${project.color}15`,
              color: project.color,
              border: `1px solid ${project.color}40`,
            }}
          >
            {project.badge}
          </span>
          <span className="text-xs font-mono text-slate-500">• {project.category}</span>
        </div>

        <h2 className="text-2xl sm:text-4xl font-extrabold font-orbitron text-white mb-2">
          {project.title}
        </h2>
        <p className="text-sm sm:text-base font-space text-[#00F5FF] mb-6">
          {project.subtitle}
        </p>

        {/* Two Column Layout: Architecture & Live Specs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-6">
          {/* Left Column: Full overview & Architecture */}
          <div className="lg:col-span-7 space-y-6">
            <div>
              <h3 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-[#00F5FF]" />
                <span>SYSTEM ARCHITECTURE & OVERVIEW</span>
              </h3>
              <p className="text-sm text-slate-300 font-sans leading-relaxed">
                {project.fullOverview}
              </p>
            </div>

            {/* Architecture key highlights */}
            <div>
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">
                KEY TECHNICAL HIGHLIGHTS
              </h4>
              <ul className="space-y-2.5">
                {project.architecturePoints.map((pt, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs text-slate-300">
                    <Check className="w-4 h-4 text-[#00F5FF] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Tech Stack Pills */}
            <div>
              <h4 className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-3">
                INTEGRATED STACK MODULES
              </h4>
              <div className="flex flex-wrap gap-2">
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="text-xs font-mono px-3 py-1 rounded-lg bg-[#05060A] text-slate-200 border border-white/10"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Performance Telemetry & Action Anchors */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            {/* Telemetry Metrics */}
            <div className="glass-panel p-5 rounded-2xl border border-white/10 space-y-4">
              <div className="text-xs font-mono text-[#00F5FF] flex items-center justify-between">
                <span>BENCHMARK TELEMETRY</span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                {project.metrics.map((m) => (
                  <div key={m.label} className="bg-black/50 p-3 rounded-xl border border-white/5">
                    <div className="text-lg font-orbitron font-bold text-white">{m.value}</div>
                    <div className="text-xs font-mono text-slate-300">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Links CTA Hub */}
            <div className="flex flex-col gap-3">
              {isRestrictedProject ? (
                <>
                  <button
                    type="button"
                    onClick={() => openRestrictedAlert('demo')}
                    onMouseEnter={() => sound.playHover()}
                    className="w-full py-3.5 px-4 rounded-xl font-mono text-xs font-bold text-black bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,245,255,0.3)] cursor-pointer"
                  >
                    <Lock className="w-4 h-4" />
                    <span>LIVE PRODUCTION — RESTRICTED</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => openRestrictedAlert('source')}
                    onMouseEnter={() => sound.playHover()}
                    className="w-full py-3 px-4 rounded-xl font-mono text-xs font-bold text-slate-200 glass-panel border border-white/15 hover:border-[#00F5FF]/50 hover:text-white active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <GithubIcon className="w-4 h-4" />
                    <span>SOURCE CODE — NDA / PRIVATE</span>
                  </button>
                </>
              ) : (
                <>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => sound.playClick()}
                    onMouseEnter={() => sound.playHover()}
                    className="w-full py-3.5 px-4 rounded-xl font-mono text-xs font-bold text-black bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] hover:brightness-110 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,245,255,0.3)]"
                  >
                    <span>LAUNCH LIVE DEMO / PREVIEW</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => sound.playClick()}
                    onMouseEnter={() => sound.playHover()}
                    className="w-full py-3 px-4 rounded-xl font-mono text-xs font-bold text-slate-300 glass-panel border border-white/10 hover:border-white/30 hover:text-white transition-all flex items-center justify-center gap-2"
                  >
                    <GithubIcon className="w-4 h-4" />
                    <span>INSPECT SOURCE CODE [GITHUB]</span>
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Futuristic Cyberpunk Glassmorphic Restricted-Access Alert Dialog */}
      {restrictedMode && (
        <div
          data-lenis-prevent
          onClick={(e) => {
            e.stopPropagation();
            closeRestrictedAlert();
          }}
          className={`fixed inset-0 z-[1100] flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md ${
            isClosingAlert ? 'animate-cyber-backdrop-out' : 'animate-cyber-backdrop-in'
          }`}
          style={{
            backgroundImage:
              'radial-gradient(circle at 30% 35%, rgba(0,245,255,0.14) 0%, transparent 48%), radial-gradient(circle at 72% 65%, rgba(124,77,255,0.16) 0%, transparent 48%)',
          }}
          role="dialog"
          aria-modal="true"
          aria-labelledby="restricted-dialog-title"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`relative w-[94vw] sm:w-full max-w-lg sm:max-w-xl max-h-[88vh] overflow-y-auto rounded-2xl bg-[#070a12]/85 backdrop-blur-2xl border border-cyan-400/35 shadow-[0_0_50px_rgba(0,245,255,0.18)] p-5 sm:p-7 overflow-x-hidden ${
              isClosingAlert ? 'animate-cyber-dialog-out' : 'animate-cyber-dialog-in'
            }`}
          >
            {/* Subtle Animated Horizontal Scanline Sheen Across Top Border */}
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] overflow-hidden">
              <div className="w-1/2 h-full bg-gradient-to-r from-transparent via-[#00F5FF] to-transparent animate-cyber-scanline" />
            </div>

            {/* 4 Cyberpunk HUD Corner Brackets */}
            <span className="pointer-events-none absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#00F5FF] rounded-tl-2xl" />
            <span className="pointer-events-none absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#7C4DFF] rounded-tr-2xl" />
            <span className="pointer-events-none absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#7C4DFF] rounded-bl-2xl" />
            <span className="pointer-events-none absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#00F5FF] rounded-br-2xl" />

            {/* Top-Right Close Button */}
            <button
              type="button"
              onClick={closeRestrictedAlert}
              onMouseEnter={() => sound.playHover()}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:border-[#00F5FF]/50 hover:bg-[#00F5FF]/10 transition-all cursor-pointer"
              aria-label="Close restricted access dialog"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Glowing Shield-Lock Icon + Header */}
            <div className="flex flex-col items-center text-center mb-5">
              <div className="relative flex items-center justify-center w-16 h-16 mb-4">
                <span className="absolute inset-0 rounded-full border border-[#00F5FF]/55 animate-cyber-shield-ring" />
                <div className="relative w-14 h-14 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/50 flex items-center justify-center shadow-[0_0_25px_rgba(0,245,255,0.35)]">
                  <ShieldAlert className="w-7 h-7 text-[#00F5FF]" />
                </div>
              </div>

              <span className="text-xs tracking-widest text-cyan-400 font-mono uppercase mb-2">
                // ACCESS PROTOCOL: RESTRICTED
              </span>

              <h3
                id="restricted-dialog-title"
                className="text-xl sm:text-2xl font-extrabold font-orbitron tracking-tight text-white"
              >
                CONFIDENTIAL PRODUCTION SYSTEM
              </h3>
            </div>

            {/* Dynamic Body Copy */}
            <p className="text-sm sm:text-[0.9375rem] text-slate-200 font-sans leading-relaxed text-center max-w-md mx-auto mb-6">
              {restrictedMode === 'demo'
                ? 'THANUSREE Hospital Management & POS Suite is an active, real-world clinical system handling live hospital operations. Public demo access is disabled to protect patient privacy and live business data.'
                : 'This repository is proprietary and protected under client confidentiality. The source code cannot be shared publicly.'}
            </p>

            {/* Compact Status Metadata Pill Row */}
            <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-xs font-mono text-emerald-300">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Live Deployment
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-xs font-mono text-cyan-300">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                Client Confidentiality
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-400/30 text-xs font-mono text-violet-300">
                <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                NDA Protected
              </span>
            </div>

            {/* Dialog Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                type="button"
                onClick={handleRequestWalkthrough}
                onMouseEnter={() => sound.playHover()}
                className="w-full sm:flex-1 py-3 px-5 rounded-xl font-mono text-xs sm:text-[0.8125rem] font-bold tracking-wider text-black bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shadow-[0_0_24px_rgba(0,245,255,0.35)] cursor-pointer"
              >
                <span>REQUEST PRIVATE WALKTHROUGH</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={closeRestrictedAlert}
                onMouseEnter={() => sound.playHover()}
                className="w-full sm:w-auto py-3 px-5 rounded-xl font-mono text-xs sm:text-[0.8125rem] font-semibold tracking-wider text-slate-200 bg-white/5 border border-white/15 hover:border-[#00F5FF]/50 hover:text-white hover:shadow-[0_0_16px_rgba(0,245,255,0.18)] transition-all cursor-pointer whitespace-nowrap"
              >
                ACKNOWLEDGE / CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};
