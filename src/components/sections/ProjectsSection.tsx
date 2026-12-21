import React, { useState, useRef } from 'react';
import { ProjectModal, type ProjectData } from '../modals/ProjectModal';
import { sound } from '../audio/audioEngine';
import { ArrowUpRight } from 'lucide-react';

export const ProjectsSection: React.FC = () => {
  const [selectedProject, setSelectedProject] = useState<ProjectData | null>(null);
  const [filter, setFilter] = useState<'all' | 'enterprise' | 'realtime' | 'clone' | 'game'>('all');

  const projects: ProjectData[] = [
    {
      id: 'thanusree-hms',
      title: 'THANUSREE Hospital Management & POS Suite',
      subtitle: 'Flutter • Web, Windows & Android • Firebase • GST Billing',
      category: 'Enterprise Suite',
      badge: 'FLAGSHIP PRODUCTION',
      description:
        'Cross-platform hospital billing, pharmacy POS, and inventory management suite deployed across Web, Windows Desktop, and Android (v1.1.2–v1.1.6). Features GST billing with custom items and advance payments, separate doctor prescription and diagnostic lab printouts, FEFO batch expiry alerts, loose-unit proportional pricing (g/ml/kg), role-based dashboards, OP queue & certificate editing, and dual Wi-Fi/GPS + rotating QR staff attendance.',
      fullOverview:
        'Engineered and deployed a complete end-to-end hospital management, pharmacy POS, and clinic operations suite across Web, Windows Desktop, and Android with OTA release versioning (v1.1.2–v1.1.6). Designed for fast counter billing, accurate FEFO inventory control, role-based staff security, print-ready clinical documentation, expense accounting, and verified attendance tracking.',
      architecturePoints: [
        'GST billing engine supporting custom line items, advance payments, discounts, and multi-mode settlement receipts',
        'FEFO (First-Expired, First-Out) inventory sync with real-time batch expiry alerts and loose-unit proportional pricing (g / ml / kg)',
        'Dedicated separate print layouts for doctor prescriptions (Rx) and diagnostic lab reports',
        'OP queue workflow management and customizable medical certificate editor',
        'Dual-verified staff attendance combining Wi-Fi / GPS geofencing with rotating QR codes',
        'Role-based dashboards, daily expense tracking, financial summaries, and adaptive dark/light theme mode',
      ],
      metrics: [
        { label: 'Web • Win • Android', value: '3 Platforms' },
        { label: 'OTA Release', value: 'v1.1.6' },
        { label: 'Inventory', value: 'FEFO Sync' },
        { label: 'Attendance', value: 'GPS + QR' },
      ],
      tags: ['Flutter', 'HospitalPOS', 'CrossPlatform', 'Firebase'],
      techStack: [
        'Flutter',
        'Dart',
        'Firebase',
        'Cloud Firestore',
        'Windows Desktop',
        'Web & Android',
        'GST Billing',
        'QR & GPS',
      ],
      color: '#10B981',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'web',
    },
    {
      id: 'optimuz-voice',
      title: 'OPTIMUZ — The Live AI Companion',
      subtitle: 'Real-Time Voice • Full-Duplex STT/TTS • Barge-In • Echo Shield',
      category: 'AI Voice Companion',
      badge: 'AI VOICE SYSTEM',
      description:
        'A J.A.R.V.I.S.-inspired real-time AI voice companion engineered for natural, hands-free conversation. Features full-duplex speech-to-text, pre-roll audio buffering, intelligent silence turn-taking, instant barge-in interruption, and acoustic echo loop prevention.',
      fullOverview:
        'OPTIMUZ is a custom-built, J.A.R.V.I.S.-inspired live AI voice companion designed to move beyond standard push-to-talk assistants. It listens continuously, understands full utterances before responding, stops talking immediately when interrupted, and stays protected against speaker-to-mic echo loops.',
      architecturePoints: [
        'Full-Duplex Voice Pipeline: Seamless real-time Speech-to-Text (STT) and Text-to-Speech (TTS) loop for natural conversation flow.',
        'Pre-Roll Buffer & Silence Turn-Taking: Captures complete utterances without cutting off the beginning or middle of a sentence.',
        'Instant Barge-In Interruption: Halts assistant playback immediately when the user speaks or taps to interrupt.',
        'Acoustic Echo Loop Prevention: Combines hard mic gating during playback, a ~350ms cooldown window, and duplicate-word guards so the app never replies to its own voice.',
        'Clean White-Label UI: Custom cyberpunk-inspired interface focused strictly on the OPTIMUZ companion identity.',
      ],
      metrics: [
        { label: 'Live Voice & Barge-In', value: 'Full-Duplex' },
        { label: 'VAD & Turn-Taking', value: 'Echo Shield' },
        { label: 'Cooldown Gate', value: '~350ms' },
        { label: 'Interface', value: 'Hands-Free' },
      ],
      tags: ['AI', 'VoiceCompanion', 'FullDuplex', 'STT/TTS', 'Barge-In'],
      techStack: [
        'Flutter',
        'Dart',
        'Full-Duplex STT/TTS',
        'VAD & Pre-Roll Buffer',
        'Barge-In',
        'Echo Shield',
        'AI Voice Pipeline',
      ],
      color: '#00F5FF',
      githubUrl: 'https://github.com/PullingalSoorath',
      liveUrl: 'https://github.com/PullingalSoorath',
      screenType: 'ai',
    },
    {
      id: 'chat-app',
      title: 'Real-Time Chat Application',
      subtitle: 'Flutter • Firebase Ecosystem • REST APIs',
      category: 'Mobile Engine',
      badge: 'CORE RESUME PROJECT',
      description:
        'Developed a full-lifecycle real-time chat application using Flutter, Firebase, and REST APIs. Features secure user authentication, multi-user group chat, multimedia file sharing, and real-time push notifications.',
      fullOverview:
        'Managed the entire product lifecycle from UI/UX design to production deployment. Integrated Firebase Authentication, Firestore real-time stream listeners, Firebase Cloud Storage for images/audio, and REST API endpoints. Engineered resilient state handling and background notification payloads.',
      architecturePoints: [
        'End-to-End User Authentication & Profile Management via Firebase Auth',
        'Real-Time Group Chat & 1-on-1 Messaging powered by Firestore Streams',
        'Multimedia Asset Compression & Secure Upload to Cloud Storage',
        'Real-time FCM Push Notifications with foreground/background payload handlers',
        'Offline message cache with SQLite / Shared Preferences sync',
      ],
      metrics: [
        { label: 'Sync Latency', value: '< 30ms' },
        { label: 'Frame Rate', value: '60 FPS' },
        { label: 'Stack', value: 'Firebase + REST' },
        { label: 'Deployment', value: 'Production' },
      ],
      tags: ['Flutter', 'Firebase', 'REST API', 'Auth', 'Group Chat', 'FCM'],
      techStack: ['Flutter', 'Dart', 'Firebase Auth', 'Cloud Firestore', 'Cloud Storage', 'REST API', 'FCM'],
      color: '#00F5FF',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'dating',
    },
    {
      id: 'ai-chat-bot',
      title: 'AI Chat Bot (Gemini & Firebase)',
      subtitle: 'Flutter • Google Gemini LLM • Firebase Core',
      category: 'AI Application',
      badge: 'GENERATIVE AI',
      description:
        'An artificial intelligence chatbot application made with Flutter, Google Gemini API, and Firebase. Delivers responsive conversational assistance, code generation parsing, and chat history persistence.',
      fullOverview:
        'Built with Flutter to provide a smooth, animated conversational interface that interacts with Google Gemini models. Utilizes background isolates to parse markdown and code snippets seamlessly without causing jank on the main UI thread.',
      architecturePoints: [
        'Integration with Google Gemini API for real-time text intelligence',
        'Firebase session management and encrypted conversational history storage',
        'Markdown and code block syntax rendering with copy-to-clipboard actions',
        'Animative UI state transitions with responsive typing indicators',
      ],
      metrics: [
        { label: 'Model', value: 'Gemini 3.8' },
        { label: 'Latency', value: 'Sub-second' },
        { label: 'UI Frame', value: '60 FPS' },
        { label: 'Platform', value: 'Cross-Platform' },
      ],
      tags: ['Flutter', 'Gemini AI', 'Firebase', 'LLM', 'AI Bot'],
      techStack: ['Flutter', 'Dart', 'Google Gemini API', 'Firebase', 'BLoC', 'Markdown AST'],
      color: '#7C4DFF',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'ai',
    },
    {
      id: 'insta-clone',
      title: 'Instagram UI Clone',
      subtitle: 'Flutter • Shared Preferences • High-Fidelity UI/UX',
      category: 'UI/UX Engineering',
      badge: 'HIGH-FIDELITY CLONE',
      description:
        'Designed and developed a high-fidelity Instagram UI replica. Demonstrated expertise in Flutter framework design, UI/UX principles, navigation routes, state persistence, and interactive feeds.',
      fullOverview:
        'A pixel-perfect recreation of Instagram featuring home feeds, story trays with animated gradient rings, double-tap like heart micro-interactions, profile grid views, and local state persistence using Shared Preferences.',
      architecturePoints: [
        'Pixel-accurate Flutter framework translation of Instagram Material & Cupertino styles',
        'Persistent like counts and user preferences using Shared Preferences',
        'Fluid story carousel tray with animated Instagram gradient rings',
        'Custom spring physics animations for double-tap heart reactions',
      ],
      metrics: [
        { label: 'UI Accuracy', value: 'Pixel-Perfect' },
        { label: 'Interaction FPS', value: '60 FPS' },
        { label: 'Persistence', value: 'Shared Prefs' },
        { label: 'State', value: 'Provider/BLoC' },
      ],
      tags: ['Flutter', 'UI Clone', 'Shared Preferences', 'Animations', 'UI/UX'],
      techStack: ['Flutter', 'Dart', 'Shared Preferences', 'Provider', 'CustomPainter'],
      color: '#EC4899',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'mobile',
    },
    {
      id: 'youtube-clone',
      title: 'YouTube App UI Clone',
      subtitle: 'Flutter • Video Content Handling • Custom Animations',
      category: 'Media Engineering',
      badge: 'MULTIMEDIA CLONE',
      description:
        'Created a YouTube app UI clone showcasing advanced Flutter skills in video content handling, responsive layout hierarchies, custom animations, and search functionalities.',
      fullOverview:
        'Showcases deep mastery over Flutter custom animations and media interfaces. Includes custom video feed cards, responsive video detail view transitions, bottom navigation switching, and search query filters.',
      architecturePoints: [
        'Advanced layout composition for video cards with duration badge overlays',
        'Custom animation transitions between video feed and detail view',
        'Search screen with live filtering and auto-complete chips',
        'Responsive viewport ergonomics adapting gracefully across screen sizes',
      ],
      metrics: [
        { label: 'Video UI', value: 'Custom Native' },
        { label: 'Search Speed', value: 'Instant' },
        { label: 'Animations', value: 'Smooth Curves' },
        { label: 'Code Quality', value: 'Modular' },
      ],
      tags: ['Flutter', 'Video UI', 'YouTube Clone', 'Animations', 'Search UI'],
      techStack: ['Flutter', 'Dart', 'Custom Animations', 'State Management', 'REST API'],
      color: '#EF4444',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'web',
    },
    {
      id: 'snake-game',
      title: 'RallyGame 3D (Duel & Ray Physics)',
      subtitle: 'Three.js • Raycast Physics • Nitro Boost • Firestore CRUD',
      category: '3D Game Engine',
      badge: '3D RALLY DUEL',
      description:
        '3D Rally racing application inspired by RallyGame with realistic ray vehicle physics, 6 diverse cars (Rally 4WD, Muscle V8, Rocket, White Beast), 1v1 AI duels, nitro boost, stunt jumps, and Firestore CRUD leaderboard.',
      fullOverview:
        'Engineered a complete 3D rally driving experience based on the open-source RallyGame architecture. Featuring multi-car dynamics (Rally Raid 4WD, V8 Muscle, Rocket Hypercar, and the infamous White Beast), dynamic world environments (Valley, Desert Cliff, City Asphalt, Skyway), 1v1 AI duel racing, nitro boost jets, suspension jumps, authentic engine sounds, and real-time Cloud Firestore leaderboard CRUD synchronization.',
      architecturePoints: [
        'Procedural 3D rally tracks (Valley, Desert, City, Skyway) rendering smoothly at 60 FPS',
        '6 unique vehicle configurations with torque curves, gear ratios, nitro propulsion, and suspension jump force',
        'Intelligent AI rival racing for high-stakes 1v1 duel battles with real-time lead distance tracking',
        'Persistent Cloud Firestore leaderboard CRUD (create, read, update, delete) with 2-15 char validation',
      ],
      metrics: [
        { label: 'Framerate', value: '60 FPS 3D' },
        { label: 'Vehicles', value: '6 Cars' },
        { label: 'Modes', value: 'Duel & Time Trial' },
        { label: 'Database', value: 'Firestore CRUD' },
      ],
      tags: ['Three.js', 'WebGL', 'Ray Physics', 'Firestore CRUD', 'Game Dev', 'Audio Engine'],
      techStack: ['Three.js', 'TypeScript', 'Cloud Firestore', 'Web Audio API', 'Canvas Confetti'],
      color: '#EF4444',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'mobile',
    },
    {
      id: 'todo-app',
      title: 'Feature-Rich To-Do Application',
      subtitle: 'Flutter • REST API • Task & Reminder Sorting',
      category: 'Productivity',
      badge: 'REST API PROJECT',
      description:
        'Designed and implemented a feature-rich task management application in Flutter. Expertise in managing tasks, reminders, sorting features, and prioritizing user-friendly design.',
      fullOverview:
        'Built to streamline productivity. Integrates RESTful APIs for remote synchronizations, categorizes tasks with custom color codes, provides deadline sorting, and persists status offline.',
      architecturePoints: [
        'REST API integration with Dio for CRUD synchronization',
        'Task sorting, priority tags, and automated reminder scheduling',
        'Clean modular state separation using Provider / BLoC',
        'Accessible, high-contrast dark/cyber interface with smooth check-off animations',
      ],
      metrics: [
        { label: 'Architecture', value: 'REST + CRUD' },
        { label: 'Response', value: '< 20ms' },
        { label: 'Storage', value: 'Local + Cloud' },
        { label: 'UX', value: 'Intuitive' },
      ],
      tags: ['Flutter', 'REST API', 'To-Do App', 'Task Management', 'CRUD'],
      techStack: ['Flutter', 'Dart', 'REST API', 'Dio', 'Shared Preferences', 'Provider'],
      color: '#3B82F6',
      githubUrl: 'https://github.com/pullingalsoorath',
      liveUrl: 'https://github.com/pullingalsoorath',
      screenType: 'mobile',
    },
  ];

  const filteredProjects = projects.filter((p) => {
    if (filter === 'all') return true;
    if (filter === 'enterprise') return p.id === 'thanusree-hms';
    if (filter === 'realtime')
      return p.id === 'thanusree-hms' || p.id === 'optimuz-voice' || p.id === 'chat-app' || p.id === 'ai-chat-bot';
    if (filter === 'clone') return p.id === 'insta-clone' || p.id === 'youtube-clone';
    if (filter === 'game') return p.id === 'snake-game' || p.id === 'todo-app';
    return true;
  });

  return (
    <section id="projects" className="relative pt-24 sm:pt-28 pb-16 overflow-hidden border-t border-white/5">
      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="flex flex-col items-start">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/30 text-sm font-mono tracking-widest text-[#00F5FF] mb-4">
                <span className="w-2 h-2 rounded-full bg-[#00F5FF]" />
                <span>05 // PRODUCTION SHOWCASE</span>
              </div>
              <h2 className="text-3xl sm:text-5xl font-extrabold font-orbitron text-white tracking-tight">
                FEATURED <span className="text-[#00F5FF]">FLUTTER PROJECTS</span>
              </h2>
            </div>
            <p className="text-lg font-space text-slate-300 mt-3 max-w-3xl leading-relaxed">
              Authentic applications engineered by Pullingal Soorath during professional development and self-directed sprints.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pb-1 md:pb-0">
            {[
              { id: 'all', label: 'ALL PROJECTS' },
              { id: 'enterprise', label: 'ENTERPRISE' },
              { id: 'realtime', label: 'REAL-TIME & AI' },
              { id: 'clone', label: 'HIGH-FIDELITY CLONES' },
              { id: 'game', label: 'GAMES & UTILITIES' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  sound.playClick();
                  setFilter(tab.id as typeof filter);
                }}
                onMouseEnter={() => sound.playHover()}
                className={`rotating-blue-hover px-4 py-2 rounded-xl text-sm font-mono whitespace-nowrap transition-all ${
                  filter === tab.id
                    ? 'rotating-blue-active bg-[#00F5FF]/20 text-[#00F5FF] border border-[#00F5FF]/40 shadow-[0_0_12px_rgba(0,245,255,0.25)]'
                    : 'glass-panel text-slate-300 hover:text-white border border-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3D Tilt Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              className="h-full"
            >
              <ProjectCard
                project={project}
                index={idx}
                onSelect={() => {
                  sound.playClick();
                  setSelectedProject(project);
                }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Deep-Dive Project Modal */}
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </section>
  );
};

// 3D Tilt Card Component
const ProjectCard: React.FC<{
  project: ProjectData;
  index: number;
  onSelect: () => void;
}> = ({ project, index, onSelect }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateX = ((y - centerY) / centerY) * -8;
    const rotateY = ((x - centerX) / centerX) * 8;

    setRotate({ x: rotateX, y: rotateY });
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
    sound.playHover();
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotate({ x: 0, y: 0 });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onSelect}
      style={{ perspective: '1000px', transformStyle: 'preserve-3d' }}
      className="cursor-pointer group select-none h-full"
    >
      <div
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg) ${
            isHovered ? 'scale3d(1.02, 1.02, 1.02)' : 'scale3d(1, 1, 1)'
          }`,
          transition: isHovered
            ? 'transform 0.1s ease-out, box-shadow 0.25s ease'
            : 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
        }}
        className={`relative rounded-3xl h-full ${
          isHovered
            ? 'shadow-[0_0_28px_rgba(0,245,255,0.32),0_25px_50px_-12px_rgba(0,0,0,0.65)]'
            : 'shadow-2xl'
        }`}
      >
        {/* Rotating Blue Border */}
        {isHovered && (
          <div
            aria-hidden="true"
            className="selected-widget-orbit pointer-events-none absolute -inset-[2px] rounded-[26px] z-30"
          />
        )}
        <div
          className={`glass-panel rounded-3xl p-6 sm:p-7 border relative overflow-hidden h-full flex flex-col justify-between min-h-[420px] transition-colors duration-300 ${
            isHovered ? 'border-[#00F5FF]/30' : 'border-white/10'
          }`}
        >
        {/* Dynamic Light Sheen on hover */}
        <div
          className="absolute inset-0 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{
            background: `radial-gradient(400px circle at 50% 50%, ${project.color}15, transparent 70%)`,
          }}
        />

        {/* Card Header & Badges */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-4">
            <span
              className="text-xs font-mono font-bold px-3 py-1 rounded-full uppercase tracking-wider"
              style={{
                backgroundColor: `${project.color}15`,
                color: project.color,
                border: `1px solid ${project.color}35`,
              }}
            >
              {project.badge}
            </span>
            <span className="text-[0.8125rem] font-mono text-slate-400 shrink-0">0{index + 1} // SYS</span>
          </div>

          <h3 className="text-xl sm:text-[1.375rem] font-bold font-orbitron text-white group-hover:text-[#00F5FF] transition-colors mb-2 leading-snug">
            {project.title}
          </h3>
          <p className="text-[0.9375rem] font-space font-medium text-[#7C4DFF] mb-3">
            {project.subtitle}
          </p>

          <p className="text-[0.9375rem] text-slate-200 font-sans leading-relaxed mb-5 line-clamp-3">
            {project.description}
          </p>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 gap-3 my-2">
          {project.metrics.slice(0, 2).map((m) => (
            <div
              key={m.label}
              className="bg-[#05060A]/80 p-3 rounded-xl border border-white/5 text-center"
            >
              <div className="font-orbitron font-bold text-base sm:text-lg text-white">{m.value}</div>
              <div className="text-xs font-mono text-slate-300 mt-0.5">{m.label}</div>
            </div>
          ))}
        </div>

        {/* Card Footer: Tags & Explore Prompt */}
        <div className="pt-4 mt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {project.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="text-[0.8125rem] font-mono px-2.5 py-0.5 rounded-md bg-black/60 text-slate-200 border border-white/5"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-1 text-sm font-mono font-semibold text-[#00F5FF] group-hover:translate-x-1 transition-transform shrink-0">
            <span>INSPECT</span>
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
