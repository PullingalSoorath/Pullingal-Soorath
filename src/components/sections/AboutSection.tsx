import React, { useState } from 'react';
import { sound } from '../audio/audioEngine';
import { NeonPortrait } from '../profile/NeonPortrait';
import {
  MapPin,
  Mail,
  Phone,
  Globe,
  Terminal,
  Layers,
  Check,
  Copy,
  Zap,
  Award,
  BookOpen,
} from 'lucide-react';

export const AboutSection: React.FC = () => {
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'experience' | 'architecture' | 'journey' | 'skills'>(
    'experience'
  );

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    sound.playTerminalBeep(880);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <section id="about" className="relative py-24 sm:py-32 overflow-hidden border-t border-white/5">
      {/* Background cyber grid */}
      <div className="absolute inset-0 cyber-grid opacity-30 pointer-events-none" />

      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col items-start mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/30 text-sm font-mono tracking-widest text-[#00F5FF] mb-4">
            <span className="w-2 h-2 rounded-full bg-[#00F5FF]" />
            <span>01 // IDENTITY & ARCHITECTURE</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold font-orbitron text-white tracking-tight">
            HUMAN ARCHITECTURE <span className="text-[#00F5FF]">BEHIND THE CODE</span>
          </h2>
          <p className="text-lg font-space text-slate-300 mt-3 max-w-3xl leading-relaxed">
            Self-learned Flutter developer transitioning from non-IT foundations to crafting exceptional, engaging mobile applications and sleek UI/UX systems.
          </p>
        </div>

        {/* Top Row: Left Image (Neon Portrait) + Right Card with Name & Details */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-8">
          {/* Left Column: High-Contrast Neon Portrait */}
          <div className="lg:col-span-5">
            <NeonPortrait />
          </div>

          {/* Right Column: Card with Pullingal Soorath Details & Logo */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Bio Card with Personal Logo */}
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 w-48 h-48 bg-[#00F5FF]/10 rounded-full blur-3xl pointer-events-none" />

              <div>
                <div className="flex items-center gap-4 mb-5">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] p-0.5 shadow-[0_0_20px_rgba(0,245,255,0.3)] shrink-0">
                    <div className="w-full h-full bg-[#070A12] rounded-2xl flex items-center justify-center p-1">
                      <img
                        src="./ps-logo.png"
                        alt="Pullingal Soorath Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-2xl sm:text-3xl font-bold font-space text-white">Pullingal Soorath</h3>
                    <p className="text-base font-mono text-[#00F5FF]">
                      Flutter Developer &bull; UI/UX Designer &bull; Web Designer
                    </p>
                    <p className="text-[0.8125rem] font-mono text-emerald-400 mt-0.5">
                      Still Achieving New Technologies and Skills
                    </p>
                  </div>
                </div>

                <p className="text-base text-slate-200 font-sans leading-7 mb-6">
                  Self-learned Flutter developer with a passion for designing exceptional user interfaces and
                  crafting engaging mobile applications. Skilled in Flutter framework design, UI development, and
                  Clean Architecture. Successfully transitioned from a non-IT background to software development,
                  demonstrating strong self-learning, high adaptability, and rapid growth.
                </p>
              </div>

              <div className="pt-5 border-t border-white/10 flex flex-col gap-3.5 font-mono text-[0.9375rem]">
                {/* Location */}
                <div className="flex items-start sm:items-center justify-between gap-3 text-slate-200">
                  <span className="flex items-center gap-2 text-slate-400 shrink-0">
                    <MapPin className="w-4 h-4 text-[#00F5FF]" />
                    <span>Location:</span>
                  </span>
                  <span className="text-white font-medium text-right">Thirupuram, Trivandrum, Kerala, India</span>
                </div>

                {/* Email with copy */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-200">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Mail className="w-4 h-4 text-[#7C4DFF]" />
                    <span>Email:</span>
                  </span>
                  <button
                    onClick={() => handleCopy('pullingalsoorath@gmail.com', 'email')}
                    className="flex items-center gap-1.5 text-[#00F5FF] hover:underline"
                    title="Click to copy email"
                  >
                    <span className="break-all sm:break-normal">pullingalsoorath@gmail.com</span>
                    {copiedField === 'email' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 opacity-70" />
                    )}
                  </button>
                </div>

                {/* Phone with copy */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-200">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Phone className="w-4 h-4 text-[#3D5AFE]" />
                    <span>Phone:</span>
                  </span>
                  <button
                    onClick={() => handleCopy('+917025243579', 'phone')}
                    className="flex items-center gap-1.5 text-[#00F5FF] hover:underline"
                    title="Click to copy phone number"
                  >
                    <span>+91 7025 2435 79</span>
                    {copiedField === 'phone' ? (
                      <Check className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <Copy className="w-4 h-4 opacity-70" />
                    )}
                  </button>
                </div>

                {/* Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-slate-200">
                  <span className="flex items-center gap-2 text-slate-400">
                    <Globe className="w-4 h-4 text-emerald-400" />
                    <span>Status:</span>
                  </span>
                  <span className="text-emerald-400 font-medium">
                    Continuous Learning &bull; Open for Roles
                  </span>
                </div>
              </div>
            </div>

            {/* Micro Telemetry Widget */}
            <div className="glass-panel p-4 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-2 font-mono text-sm text-slate-300">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#00F5FF]" />
                <span>FLUTTER ENGINE:</span>
                <span className="text-white font-bold">RELEASE MODE [AOT]</span>
              </div>
              <span className="text-[#00F5FF]">SMART PHONE VIEW VERIFIED</span>
            </div>
          </div>
        </div>

        {/* Bottom Section: Professional Experience, Architecture, Journey, Toolset */}
        <div className="w-full flex flex-col gap-4">
          {/* Tab Selectors */}
          <div className="flex items-center gap-2 p-2 glass-panel rounded-2xl border border-white/10 overflow-x-auto no-scrollbar flex-nowrap">
            {[
              { id: 'experience', label: 'Professional Experience', icon: Award },
              { id: 'architecture', label: 'Flutter Architecture', icon: Layers },
              { id: 'journey', label: 'Non-IT to IT Journey', icon: BookOpen },
              { id: 'skills', label: 'Technical Toolset', icon: Terminal },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    sound.playClick();
                    setActiveTab(tab.id as typeof activeTab);
                  }}
                  onMouseEnter={() => sound.playHover()}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-[0.9375rem] font-mono transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-[#00F5FF]/15 text-[#00F5FF] border border-[#00F5FF]/40 shadow-[0_0_15px_rgba(0,245,255,0.2)]'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Interactive Tab Terminal Content */}
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 min-h-[380px] flex flex-col justify-between">
            {activeTab === 'experience' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <span className="text-sm font-mono text-[#00F5FF]">PROFESSIONAL FLUTTER DEVELOPER</span>
                  <span className="text-sm font-mono text-emerald-400">2023 - PRESENT (ACTIVE PRODUCTION)</span>
                </div>

                <h4 className="text-2xl font-bold font-space text-white">
                  Flutter App Development & Framework Specialization
                </h4>
                <p className="text-base text-slate-200 leading-7 font-sans">
                  Completed intensive self-directed Flutter engineering and architecture sprints. Designed and
                  built high-performance mobile applications including a real-time Chat Application with Firebase,
                  Gemini AI Chat Bot, Instagram UI Clone, YouTube UI Clone, interactive Snake Game, and To-Do task management.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3">
                  <div className="bg-[#05060A]/80 p-4 rounded-xl border border-white/5 h-full flex flex-col">
                    <div className="text-sm font-mono text-[#00F5FF] font-semibold mb-1.5">REAL-TIME APPS</div>
                    <p className="text-[0.9375rem] text-slate-300 leading-relaxed">Firebase Auth, Firestore, Cloud messaging, group chat.</p>
                  </div>
                  <div className="bg-[#05060A]/80 p-4 rounded-xl border border-white/5 h-full flex flex-col">
                    <div className="text-sm font-mono text-[#3D5AFE] font-semibold mb-1.5">STATE CONTROL</div>
                    <p className="text-[0.9375rem] text-slate-300 leading-relaxed">BLoC, Provider, Shared Preferences, SQFlite & Hive.</p>
                  </div>
                  <div className="bg-[#05060A]/80 p-4 rounded-xl border border-white/5 h-full flex flex-col">
                    <div className="text-sm font-mono text-[#7C4DFF] font-semibold mb-1.5">HIGH-FIDELITY UI</div>
                    <p className="text-[0.9375rem] text-slate-300 leading-relaxed">Figma & Adobe XD to pixel-perfect Flutter widget trees.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'architecture' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <span className="text-sm font-mono text-[#3D5AFE]">FRAMEWORK DESIGN</span>
                  <span className="text-sm font-mono text-slate-400">BLOC &bull; PROVIDER &bull; REST API</span>
                </div>

                <h4 className="text-2xl font-bold font-space text-white">
                  Separation of Concerns & Reactive State Pipelines
                </h4>
                <p className="text-base text-slate-200 leading-7 font-sans">
                  Proficient in crafting clean, scalable Flutter codebases. Decoupling presentation widgets
                  from business logic using BLoC and Provider patterns. Managing local databases via SQFlite and Hive,
                  and persisting user preferences seamlessly.
                </p>

                <div className="bg-[#05060A] p-5 rounded-xl border border-white/10 font-mono text-sm text-slate-200 overflow-x-auto leading-relaxed">
                  <div className="text-slate-400 mb-1">// Flutter Framework Architecture</div>
                  <div className="text-[#00F5FF]">class TaskBloc extends Bloc&lt;TaskEvent, TaskState&gt; &#123;</div>
                  <div className="pl-4 text-slate-200">final RestApiRepository repository;</div>
                  <div className="pl-4 text-slate-200">final LocalStorageService storage; // SQFlite / Hive</div>
                  <div className="pl-4 text-[#7C4DFF]">on&lt;LoadTasks&gt;((event, emit) async =&gt; emit(LoadedState()));</div>
                  <div className="text-[#00F5FF]">&#125;</div>
                </div>
              </div>
            )}

            {activeTab === 'journey' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <span className="text-sm font-mono text-[#7C4DFF]">CAREER TRANSITION</span>
                  <span className="text-sm font-mono text-emerald-400">NON-IT TO SOFTWARE DEV</span>
                </div>

                <h4 className="text-2xl font-bold font-space text-white">
                  Adaptability, Tenacity, & Continuous Self-Learning
                </h4>
                <p className="text-base text-slate-200 leading-7 font-sans">
                  Successfully transitioned from a non-IT background into professional software engineering.
                  Through rigorous self-directed development, Pearl Computer Institution (C-DIT) diploma foundations,
                  and professional intensive production sprints, mastered mobile application lifecycles from architecture to deployment.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 bg-[#05060A]/60 rounded-xl border border-white/5 h-full flex flex-col">
                    <div className="font-mono text-sm font-semibold text-[#00F5FF] mb-1.5">Self-Directed Learning</div>
                    <p className="text-[0.9375rem] text-slate-300 leading-relaxed">Proven ability to rapidly absorb new technologies and frameworks.</p>
                  </div>
                  <div className="p-4 bg-[#05060A]/60 rounded-xl border border-white/5 h-full flex flex-col">
                    <div className="font-mono text-sm font-semibold text-[#7C4DFF] mb-1.5">Effective Communication</div>
                    <p className="text-[0.9375rem] text-slate-300 leading-relaxed">Collaborating in team sprints, code reviews, and stakeholder syncs.</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'skills' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-white/10">
                  <span className="text-sm font-mono text-emerald-400">VERIFIED SKILLSET</span>
                  <span className="text-sm font-mono text-slate-400">RESUME DECLARATION</span>
                </div>

                <h4 className="text-2xl font-bold font-space text-white">
                  End-to-End Mobile, Web & Design Stack
                </h4>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {[
                    'Flutter App Dev',
                    'Dart Language',
                    'REST API Integration',
                    'Firebase Ecosystem',
                    'BLoC & Provider',
                    'SQFlite & Hive',
                    'Shared Preferences',
                    'UI/UX Design',
                    'Figma & Adobe XD',
                    'Adobe Photoshop',
                    'HTML & CSS',
                    'Git & GitHub',
                  ].map((s) => (
                    <div
                      key={s}
                      className="px-4 py-2.5 rounded-xl bg-[#05060A] border border-white/10 text-sm font-mono text-slate-200 flex items-center gap-2"
                    >
                      <Check className="w-4 h-4 text-[#00F5FF] shrink-0" />
                      <span className="truncate">{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Terminal Bottom Status */}
            <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-sm font-mono text-slate-400">
              <span>VERIFIED RESUME ACCREDITATION</span>
              <span className="text-[#00F5FF]">PS // FLUTTER DEV</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
