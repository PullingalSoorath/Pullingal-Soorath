import React from 'react';
import { SmartPhoneView } from '../phone/SamsungS23UltraOneUI';
import { sound } from '../audio/audioEngine';
import {
  Smartphone,
  MessageSquare,
  Gamepad2,
  FolderKanban,
  UserCheck,
  Terminal,
  ArrowDown,
  Sparkles,
} from 'lucide-react';

interface SmartphoneShowcaseSectionProps {
  onOpenCVModal: () => void;
  onNavigate: (sectionId: string) => void;
}

const FEATURES = [
  {
    icon: MessageSquare,
    title: 'Real-Time Chat',
    desc: 'Live Firebase messaging with voice notes & instant sync.',
    accent: '#00F5FF',
  },
  {
    icon: FolderKanban,
    title: 'Interactive Gallery',
    desc: 'Browse shipped Flutter projects directly inside the phone.',
    accent: '#7C4DFF',
  },
  {
    icon: Gamepad2,
    title: 'Mini Rally Game',
    desc: 'Playable arcade game with live Firebase global leaderboard.',
    accent: '#FF2A85',
  },
  {
    icon: UserCheck,
    title: 'Live OS Experience',
    desc: 'Working IST clock, live weather, profile, notes & skills apps.',
    accent: '#10B981',
  },
];

export const SmartphoneShowcaseSection: React.FC<SmartphoneShowcaseSectionProps> = ({
  onOpenCVModal,
  onNavigate,
}) => {
  return (
    <section
      id="smartphone"
      className="relative pt-24 sm:pt-28 pb-16 overflow-hidden border-t border-white/5"
    >
      {/* Ambient Background Glows */}
      <div className="absolute inset-0 cyber-grid opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[520px] h-[520px] bg-[#00F5FF]/8 blur-[150px] pointer-events-none rounded-full" />
      <div className="absolute bottom-0 left-10 w-[380px] h-[380px] bg-[#7C4DFF]/10 blur-[140px] pointer-events-none rounded-full" />

      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-14 items-center">
          {/* Left Column: Intro + Interactive App Feature Cards */}
          <div className="lg:col-span-5 xl:col-span-5 flex flex-col justify-center">
            <div className="flex flex-col items-start">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/30 text-sm font-mono tracking-wider text-[#00F5FF] w-fit mb-4">
                <Smartphone className="w-4 h-4" />
                <span>03 // INTERACTIVE DEVICE &bull; LIVE SIMULATION</span>
              </div>

              <h2 className="text-3xl sm:text-5xl xl:text-6xl font-extrabold font-orbitron text-white tracking-tight leading-[1.06] mb-4">
                EXPERIENCE MY{' '}
                <span className="text-[#00F5FF] text-glow-cyan">FOLDABLE PHONE</span>
              </h2>
            </div>

            <p className="text-base sm:text-lg font-space text-slate-300 leading-relaxed mb-8 max-w-xl">
              Try out a fully interactive foldable phone simulation running right in your browser.
              Tap apps, chat in real time, unfold into tablet view, inspect projects, or play the
              built-in rally game.
            </p>

            {/* 2x2 Feature Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 items-stretch">
              {FEATURES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rotating-blue-hover glass-panel rounded-2xl p-5 sm:p-6 border border-white/10 hover:border-[#00F5FF]/35 transition-all group h-full flex flex-col"
                  >
                    <div
                      className="w-11 h-11 p-2.5 rounded-xl flex items-center justify-center mb-4 border border-white/10 shrink-0"
                      style={{ backgroundColor: `${item.accent}18` }}
                    >
                      <Icon className="w-[1.375rem] h-[1.375rem]" style={{ color: item.accent }} />
                    </div>
                    <h3 className="text-xl font-orbitron font-bold text-white mb-2 leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[0.9375rem] font-sans text-slate-300 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row w-full sm:w-auto items-stretch sm:items-center gap-3.5">
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenCVModal();
                }}
                onMouseEnter={() => sound.playHover()}
                className="w-full sm:w-auto min-h-[46px] px-6 py-3 rounded-xl glass-panel font-mono text-sm font-bold tracking-wider text-slate-100 border border-white/20 hover:border-[#00F5FF]/60 hover:text-[#00F5FF] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Terminal className="w-4 h-4 text-[#00F5FF]" />
                <span>DOWNLOAD RESUME CV</span>
              </button>

              <button
                onClick={() => {
                  sound.playClick();
                  onNavigate('about');
                }}
                onMouseEnter={() => sound.playHover()}
                className="w-full sm:w-auto min-h-[46px] px-5 py-3 rounded-xl glass-panel font-mono text-sm font-bold tracking-wider text-slate-200 border border-white/10 hover:border-[#7C4DFF]/50 hover:text-[#7C4DFF] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#7C4DFF]" />
                <span>ABOUT ME</span>
                <ArrowDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Right Column: Interactive Foldable Phone OS View */}
          <div className="lg:col-span-7 xl:col-span-7 relative flex items-center justify-center">
            <div className="smartphone-native-scale relative z-20 py-2 w-full flex items-center justify-center">
              <SmartPhoneView onOpenCVModal={onOpenCVModal} />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
