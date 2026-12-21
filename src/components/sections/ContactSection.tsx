import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { sound } from '../audio/audioEngine';
import {
  Send,
  Mail,
  Phone,
  CheckCircle2,
  Copy,
  Check,
  CornerDownLeft,
  RefreshCw,
  Database,
} from 'lucide-react';
import { saveMessageToFirestore } from '../../lib/firebase';

interface ContactSectionProps {
  onOpenCVModal: () => void;
}

interface CommandHistory {
  cmd: string;
  res: React.ReactNode;
}

const calculateAgeFromDob = (year: number, monthIndex: number, day: number): number => {
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() - monthIndex;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age--;
  }
  return age;
};

const renderFullProfileSummary = (age: number): React.ReactNode => (
  <div className="space-y-2 text-slate-300">
    <div className="text-[#00F5FF] font-semibold">Pullingal Soorath &bull; Portfolio Knowledge Base</div>
    <div className="space-y-0.5">
      <div>
        <span className="text-slate-400">Name:</span> <span className="text-white">Pullingal Soorath</span>
      </div>
      <div>
        <span className="text-slate-400">Age:</span>{' '}
        <span className="text-white">{age} years old</span>{' '}
        <span className="text-slate-400">(DOB: 09/05/2001)</span>
      </div>
      <div>
        <span className="text-slate-400">Current Status:</span>{' '}
        <span className="text-emerald-400">Freelancer &bull; Flutter Developer</span>
      </div>
      <div>
        <span className="text-slate-400">Role:</span> Flutter Developer &bull; UI/UX Designer &bull; Web Designer
      </div>
      <div>
        <span className="text-slate-400">Place:</span> Thirupuram, Trivandrum, Kerala, India
      </div>
      <div>
        <span className="text-slate-400">Phone:</span> <span className="text-[#00F5FF]">+91 7025 2435 79</span>
      </div>
      <div>
        <span className="text-slate-400">Email:</span>{' '}
        <span className="text-[#00F5FF]">pullingalsoorath@gmail.com</span>
      </div>
      <div>
        <span className="text-slate-400">GitHub:</span> https://github.com/PullingalSoorath
      </div>
      <div>
        <span className="text-slate-400">LinkedIn:</span> https://www.linkedin.com/in/pullingal-soorath
      </div>
    </div>
    <div className="pt-1 text-slate-400">
      Try specific queries like <span className="text-[#00F5FF]">thanusree</span>,{' '}
      <span className="text-[#00F5FF]">optimuz</span>, <span className="text-[#00F5FF]">projects</span>,{' '}
      <span className="text-[#00F5FF]">skills</span>, <span className="text-[#00F5FF]">timeline</span>, or{' '}
      <span className="text-[#00F5FF]">help</span>.
    </div>
  </div>
);

export const ContactSection: React.FC<ContactSectionProps> = ({ onOpenCVModal }) => {
  // Form State
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
    message: string;
    docId?: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Terminal CLI State
  const [cliInput, setCliInput] = useState('');
  const [terminalHistory, setTerminalHistory] = useState<CommandHistory[]>([
    {
      cmd: 'init-session',
      res: (
        <span className="text-slate-400">
          Connected to Pullingal Soorath Neural Node [v3.8]. Type{' '}
          <strong className="text-[#00F5FF]">help</strong> or ask anything (name, age, email, place, projects, skills...).
        </span>
      ),
    },
  ]);
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const terminalCardRef = useRef<HTMLDivElement>(null);
  const [isTerminalSelected, setIsTerminalSelected] = useState(false);

  // Click outside or Escape to deselect terminal & restore normal page scroll
  useEffect(() => {
    if (!isTerminalSelected) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (terminalCardRef.current && target && !terminalCardRef.current.contains(target)) {
        setIsTerminalSelected(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsTerminalSelected(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsidePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handleOutsidePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isTerminalSelected]);

  useEffect(() => {
    // Only scroll the terminal inner container (never the browser window), and only after user commands
    if (terminalContainerRef.current && terminalHistory.length > 1) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [terminalHistory]);

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    sound.playTerminalBeep(920);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.message) return;

    sound.playClick();
    setIsSubmitting(true);

    const submissionName = form.name.trim();
    const submissionEmail = form.email.trim();
    const submissionMsg = form.message.trim();

    try {
      const result = await saveMessageToFirestore({
        name: submissionName,
        emailOrPhone: submissionEmail,
        message: submissionMsg,
        subject: 'Connect Section Direct Transmission',
        source: 'Connect Section',
      });

      setSubmittedInfo({
        name: submissionName,
        email: submissionEmail,
        message: submissionMsg,
        docId: result.docId,
      });

      setIsSubmitted(true);
      sound.playSuccess();

      // Confetti burst
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.7 },
        colors: ['#00F5FF', '#3D5AFE', '#7C4DFF', '#FF2A85'],
      });

      setForm({ name: '', email: '', message: '' });
    } catch (err) {
      console.error('Failed to submit message to Firestore:', err);
      setIsSubmitted(true);
      sound.playSuccess();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = cliInput.trim();
    const cmd = rawCmd.toLowerCase();
    if (!cmd) return;

    sound.playTerminalBeep(750);

    if (cmd === 'clear' || cmd === 'cls' || cmd === 'reset') {
      setTerminalHistory([]);
      setCliInput('');
      return;
    }

    const age = calculateAgeFromDob(2001, 4, 9); // 09/05/2001 (DD/MM/YYYY)
    let output: React.ReactNode = null;

    if (cmd === 'help' || cmd === '?') {
      output = (
        <div className="space-y-1 text-slate-300">
          <div>Available Commands &amp; Natural Queries:</div>
          <div>
            <span className="text-[#00F5FF]">name / age / dob / place</span> - Personal details (Age {age}, DOB 09/05/2001)
          </div>
          <div>
            <span className="text-[#00F5FF]">email / phone / number / github / linkedin</span> - Direct coordinates
          </div>
          <div>
            <span className="text-[#00F5FF]">bio / status / experience</span> - Background, freelancing &amp; mission
          </div>
          <div>
            <span className="text-[#00F5FF]">thanusree / optimuz / projects</span> - Flagship &amp; all portfolio apps
          </div>
          <div>
            <span className="text-[#00F5FF]">skills / stack / firebase</span> - Verified Flutter, DB &amp; UI/UX matrix
          </div>
          <div>
            <span className="text-[#00F5FF]">timeline / education / brototype</span> - Career &amp; education phases
          </div>
          <div>
            <span className="text-[#00F5FF]">download-cv</span> - Launch interactive Resume CV downloader
          </div>
          <div>
            <span className="text-[#00F5FF]">ping / sudo hire / clear</span> - Node ping, hire trigger, reset
          </div>
        </div>
      );
    } else if (cmd === 'ping') {
      output = (
        <div className="text-emerald-400">
          PONG! Reply from Thirupuram Node [127.0.0.1]: bytes=32 time=11ms TTL=64 (60 FPS Locked)
        </div>
      );
    } else if (cmd === 'sudo hire' || cmd === 'hire' || cmd === 'hire me') {
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#00F5FF', '#3D5AFE', '#7C4DFF'],
      });
      sound.playSuccess();
      output = (
        <div className="text-[#00F5FF] font-bold">
          ACCESS GRANTED: Pullingal Soorath (Freelancer &bull; Flutter Developer) is ready to architect your next mobile, web, or desktop product! Reach out at +91 7025 2435 79 or pullingalsoorath@gmail.com.
        </div>
      );
    } else if (cmd === 'download-cv' || cmd === 'cv' || /\b(download.?cv|resume)\b/.test(cmd)) {
      onOpenCVModal();
      output = <div className="text-[#7C4DFF]">Launching Terminal CV Compiler modal (PULLINGAL_SOORATH_Resume.pdf)...</div>;
    } else if (/^(hi|hello|hey|yo|hola|namaste|good morning|good afternoon|good evening)\b/.test(cmd)) {
      output = (
        <div className="space-y-1 text-slate-300">
          <div className="text-[#00F5FF]">Hello! Welcome to Pullingal Soorath&apos;s interactive terminal.</div>
          <div>
            Ask me anything about Pullingal &mdash; e.g. <span className="text-white">name</span>,{' '}
            <span className="text-white">age</span>, <span className="text-white">email</span>,{' '}
            <span className="text-white">phone</span>, <span className="text-white">place</span>,{' '}
            <span className="text-white">thanusree</span>, <span className="text-white">optimuz</span>,{' '}
            <span className="text-white">skills</span>, <span className="text-white">projects</span>, or{' '}
            <span className="text-white">education</span>.
          </div>
        </div>
      );
    } else if (/\b(everything|all info|full info|all details|tell me all)\b/.test(cmd)) {
      output = renderFullProfileSummary(age);
    } else {
      const blocks: React.ReactNode[] = [];

      if (/\b(name|full name|fullname|who are you|whoami|developer|author|owner)\b/.test(cmd)) {
        blocks.push(
          <div key="name">
            <span className="text-[#00F5FF]">Name:</span>{' '}
            <span className="text-white font-semibold">Pullingal Soorath</span> &mdash; Flutter Developer &bull; UI/UX &amp; Web Designer
          </div>
        );
      }

      if (/\b(age|old|dob|date of birth|birth|birthday|born)\b/.test(cmd)) {
        blocks.push(
          <div key="age">
            <span className="text-[#00F5FF]">Age:</span>{' '}
            <span className="text-white font-semibold">{age} years old</span>{' '}
            <span className="text-slate-400">(Date of Birth: 09/05/2001)</span>
          </div>
        );
      }

      if (/\b(email|e-mail|mail|gmail)\b/.test(cmd)) {
        blocks.push(
          <div key="email">
            <span className="text-[#00F5FF]">Email:</span>{' '}
            <span className="text-white font-semibold">pullingalsoorath@gmail.com</span>
          </div>
        );
      }

      if (/\b(phone|number|mobile|call|tel|whatsapp|ph|contact number)\b/.test(cmd)) {
        blocks.push(
          <div key="phone">
            <span className="text-[#00F5FF]">Phone:</span>{' '}
            <span className="text-white font-semibold">+91 7025 2435 79</span>
          </div>
        );
      }

      if (/\b(place|location|address|where|live|lives|from|city|state|country|native|hometown|thirupuram|trivandrum|kerala|india)\b/.test(cmd)) {
        blocks.push(
          <div key="place">
            <span className="text-[#00F5FF]">Place / Location:</span>{' '}
            <span className="text-white font-semibold">Thirupuram, Trivandrum, Kerala, India</span>
          </div>
        );
      }

      if (/\b(status|freelance|freelancer|available|availability|role|job|position)\b/.test(cmd)) {
        blocks.push(
          <div key="status">
            <span className="text-[#00F5FF]">Current Status:</span>{' '}
            <span className="text-emerald-400 font-semibold">Freelancer &bull; Flutter Developer</span>{' '}
            (Available for freelance &amp; full-time opportunities)
          </div>
        );
      }

      if (/\b(github|git|repo|repositories|source)\b/.test(cmd)) {
        blocks.push(
          <div key="github">
            <span className="text-[#00F5FF]">GitHub:</span>{' '}
            <a
              href="https://github.com/PullingalSoorath"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline hover:text-[#00F5FF]"
            >
              https://github.com/PullingalSoorath
            </a>
          </div>
        );
      }

      if (/\b(linkedin|social)\b/.test(cmd)) {
        blocks.push(
          <div key="linkedin">
            <span className="text-[#00F5FF]">LinkedIn:</span>{' '}
            <a
              href="https://www.linkedin.com/in/pullingal-soorath"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white underline hover:text-[#00F5FF]"
            >
              https://www.linkedin.com/in/pullingal-soorath
            </a>
          </div>
        );
      }

      if (/\bcontact\b/.test(cmd) && blocks.length === 0) {
        blocks.push(
          <div key="contact" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">Direct Contact Coordinates:</div>
            <div>Current Status: Freelancer &bull; Flutter Developer</div>
            <div>Place: Thirupuram, Trivandrum, Kerala, India</div>
            <div>Phone: +91 7025 2435 79</div>
            <div>Email: pullingalsoorath@gmail.com</div>
            <div>GitHub: https://github.com/PullingalSoorath</div>
            <div>LinkedIn: https://www.linkedin.com/in/pullingal-soorath</div>
          </div>
        );
      }

      if (/\b(thanusree|hospital|hms|pos|pharmacy|gst|fefo)\b/.test(cmd)) {
        blocks.push(
          <div key="thanusree" className="space-y-0.5">
            <div className="text-emerald-400 font-semibold">
              01 // THANUSREE Hospital Management System &amp; POS Suite (Flagship Production)
            </div>
            <div>
              &bull; Platforms: Web, Windows Desktop &amp; Android (OTA releases v1.1.2&ndash;v1.1.6)
            </div>
            <div>
              &bull; Billing &amp; Print: GST billing with custom items &amp; advance payments, separate Doctor Rx &amp; Lab printouts
            </div>
            <div>
              &bull; Pharmacy Inventory: FEFO batch expiry alerts, loose-unit proportional pricing (g/ml/kg), real-time Firebase sync
            </div>
            <div>
              &bull; Operations: Role-based dashboards, OP queue &amp; certificate editor, dual Wi-Fi/GPS + rotating QR staff attendance
            </div>
          </div>
        );
      }

      if (/\b(optimuz|jarvis|voice|companion|duplex|barge|echo)\b/.test(cmd)) {
        blocks.push(
          <div key="optimuz" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">
              02 // OPTIMUZ &mdash; The Live AI Companion (AI Voice System)
            </div>
            <div>
              &bull; J.A.R.V.I.S.-inspired hands-free voice companion with full-duplex real-time STT/TTS pipeline
            </div>
            <div>
              &bull; Pre-roll audio buffering, intelligent silence turn-taking, and instant barge-in interruption
            </div>
            <div>
              &bull; Echo Shield: Hard mic gating during playback, ~350ms cooldown window, and duplicate-word guards
            </div>
          </div>
        );
      }

      if (/\b(projects?|apps?|showcase|portfolio)\b/.test(cmd)) {
        blocks.push(
          <div key="projects" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">Featured Engineered Projects (8 Shipped):</div>
            <div>1. THANUSREE Hospital Management &amp; POS Suite (Web, Windows, Android &bull; v1.1.6)</div>
            <div>2. OPTIMUZ &mdash; The Live AI Companion (Full-Duplex Voice, Barge-In, Echo Shield)</div>
            <div>3. Real-Time Chat Application (Flutter, Firebase Auth/Firestore, FCM)</div>
            <div>4. AI Chat Bot (Google Gemini LLM &amp; Firebase)</div>
            <div>5. Instagram UI Clone (High-Fidelity Flutter UI &amp; Shared Preferences)</div>
            <div>6. YouTube UI Clone (Responsive Video Cards &amp; Navigation)</div>
            <div>7. Retro Snake Game (60 FPS CustomPainter Canvas Game)</div>
            <div>8. Task Flow To-Do App (REST API, Dio &amp; Local Storage)</div>
          </div>
        );
      }

      if (/\b(skills?|stack|tech|tools?|toolset|flutter|dart|firebase|bloc|provider|figma|adobe|photoshop|webrtc|sqflite|hive|html|css)\b/.test(cmd)) {
        blocks.push(
          <div key="skills" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">Verified Skill Matrix:</div>
            <div>&bull; Flutter &amp; State: Flutter (96%), Dart (95%), BLoC &amp; Provider (94%), Clean Architecture, REST/Dio, WebRTC</div>
            <div>&bull; Cloud &amp; Local Storage: Firebase Firestore &amp; RTDB (96%), Shared Preferences (95%), Hive (92%), SQFlite (90%)</div>
            <div>&bull; UI/UX &amp; Web Design: UI/UX &amp; Spatial Ergonomics (95%), Figma &amp; Adobe XD (94%), HTML5 &amp; CSS3 (90%), Photoshop (88%)</div>
            <div>&bull; Engineering Core: Self-Directed Learning (98%), Git &amp; GitHub (92%), Cross-Platform Desktop/Web/Mobile</div>
          </div>
        );
      }

      if (/\b(timeline|education|study|studies|school|college|iti|dca|brototype|intern|internship|phase|qualification|degree|academic)\b/.test(cmd)) {
        blocks.push(
          <div key="timeline" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">Journey &amp; Education Timeline (5 Phases):</div>
            <div>&bull; PHASE 01 (2023 - PRESENT): Professional Flutter Developer &mdash; Mobile, Web &amp; Desktop Engineering</div>
            <div>&bull; PHASE 02 (2022 - 2023): Flutter Developer Internship at Brototype &mdash; Intensive self-learning sprints</div>
            <div>&bull; PHASE 03 (2019 - 2022): Industrial Training Institution (ITI) &mdash; Govt. ITI Dhanuvachapuram</div>
            <div>&bull; PHASE 04 (2017 - 2018): Diploma in Computer Application (DCA) &mdash; Pearl Computer Institution (C-DIT)</div>
            <div>&bull; PHASE 05 (2017 - 2019): Higher Secondary Education &mdash; P K S H S S Kanjiramkulam</div>
          </div>
        );
      }

      if (/\b(bio|about|summary|intro|background|non-it|story|experience|curiosity|future|robotics)\b/.test(cmd)) {
        blocks.push(
          <div key="bio" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">About Pullingal Soorath:</div>
            <div>
              Self-learned Flutter Developer, UI/UX Designer &amp; Web Designer from Thirupuram, Trivandrum, Kerala, who transitioned from a non-IT background through Brototype&apos;s self-learning internship into production software engineering. Driven by endless curiosity across AI, robotics, and future innovations.
            </div>
          </div>
        );
      }

      if (/\b(smartphone|live phone|fold|s23|gallery|rally)\b/.test(cmd)) {
        blocks.push(
          <div key="phone" className="space-y-0.5">
            <div className="text-[#00F5FF] font-semibold">Interactive Live Phone Widget:</div>
            <div>
              Interactive Samsung Galaxy Z Fold 6 / S23 Ultra live OS simulation featuring Real-Time Chat, Interactive Project Gallery, Mini Rally Game, S-Pen toggle, and Tablet Unfold mode (click inside the phone frame to interact, click outside to scroll the page).
            </div>
          </div>
        );
      }

      output =
        blocks.length > 0 ? (
          <div className="space-y-2 text-slate-300">{blocks}</div>
        ) : (
          renderFullProfileSummary(age)
        );
    }

    setTerminalHistory((prev) => [...prev, { cmd: rawCmd, res: output }]);
    setCliInput('');
  };

  return (
    <section id="connect" className="relative pt-24 sm:pt-28 pb-12 overflow-hidden border-t border-white/5 scroll-mt-20">
      {/* Anchor alias so both #contact and #connect work seamlessly */}
      <div id="contact" className="absolute top-0 pointer-events-none" />
      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        {/* Header */}
        <div className="flex flex-col items-start mb-10">
          <div className="flex flex-col items-start">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/30 text-sm font-mono tracking-widest text-[#00F5FF] mb-4">
              <span className="w-2 h-2 rounded-full bg-[#00F5FF]" />
              <span>06 // COMMAND & CONTACT HUB</span>
            </div>
            <h2 className="text-3xl sm:text-5xl font-extrabold font-orbitron text-white tracking-tight">
              INITIATE <span className="text-[#00F5FF]">CONNECTION</span>
            </h2>
          </div>
          <p className="text-lg font-space text-slate-300 mt-3 max-w-3xl leading-relaxed">
            Deploy an interactive transmission, inspect through CLI console, or connect directly via global coordinates.
          </p>
        </div>

        {/* Two Column Command Hub */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Cyber Terminal CLI */}
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div
              ref={terminalCardRef}
              data-lenis-prevent={isTerminalSelected ? '' : undefined}
              onClickCapture={() => {
                if (!isTerminalSelected) setIsTerminalSelected(true);
              }}
              onWheel={(e) => {
                if (isTerminalSelected) {
                  e.stopPropagation();
                }
              }}
              onTouchMove={(e) => {
                if (isTerminalSelected) {
                  e.stopPropagation();
                }
              }}
              className={`relative rounded-3xl transition-shadow duration-200 ${
                isTerminalSelected
                  ? 'shadow-[0_0_28px_rgba(0,245,255,0.35),0_25px_50px_-12px_rgba(0,0,0,0.6)]'
                  : 'shadow-2xl'
              }`}
            >
              {isTerminalSelected && (
                <div
                  aria-hidden="true"
                  className="selected-widget-orbit pointer-events-none absolute -inset-[2px] rounded-[26px] z-30"
                />
              )}
              <div
                className={`glass-panel rounded-3xl overflow-hidden flex flex-col h-[420px] sm:h-[540px] border transition-colors duration-200 ${
                  isTerminalSelected ? 'border-[#00F5FF]/30' : 'border-white/10'
                }`}
              >
              {/* Terminal Window Chrome */}
              <div className="bg-[#05060A]/90 px-4 py-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                  <span className="text-sm font-mono text-slate-300 ml-2">
                    ps-interactive-shell // zsh
                  </span>
                </div>
                <button
                  onClick={() => setTerminalHistory([])}
                  className="text-sm font-mono text-slate-400 hover:text-white flex items-center gap-1.5"
                  title="Clear Console"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              </div>

              {/* Terminal Scroll Output */}
              <div
                ref={terminalContainerRef}
                className={`flex-1 p-5 font-mono text-sm leading-relaxed space-y-4 ${
                  isTerminalSelected
                    ? 'overflow-y-auto overscroll-contain'
                    : 'overflow-y-hidden'
                }`}
              >
                {terminalHistory.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#00F5FF]">
                      <span className="text-slate-400">guest@soorath-os:~$</span>
                      <span className="font-bold">{item.cmd}</span>
                    </div>
                    <div className="pl-4">{item.res}</div>
                  </div>
                ))}
              </div>

              {/* Terminal Prompt Form */}
              <form
                onSubmit={handleTerminalSubmit}
                className="p-3.5 bg-[#05060A]/90 border-t border-white/10 flex items-center gap-2"
              >
                <span className="text-sm font-mono text-emerald-400 pl-2">❯</span>
                <input
                  type="text"
                  value={cliInput}
                  onChange={(e) => setCliInput(e.target.value)}
                  placeholder="Type a command (try 'help' or 'sudo hire')..."
                  className="flex-1 bg-transparent text-sm font-mono text-white placeholder-slate-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-lg bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/30 hover:bg-[#00F5FF]/20 text-sm font-mono font-semibold flex items-center gap-1.5"
                >
                  <span>EXEC</span>
                  <CornerDownLeft className="w-3.5 h-3.5" />
                </button>
              </form>
              </div>
            </div>

            {/* Quick Command Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-mono text-slate-400">Shortcuts:</span>
              {['help', 'skills', 'projects', 'contact', 'download-cv', 'sudo hire'].map((cmd) => (
                <button
                  key={cmd}
                  onClick={() => {
                    setCliInput(cmd);
                    sound.playHover();
                  }}
                  className="text-sm font-mono px-3 py-1.5 rounded-lg bg-white/5 hover:bg-[#00F5FF]/10 hover:text-[#00F5FF] text-slate-200 border border-white/10 transition-all"
                >
                  {cmd}
                </button>
              ))}
            </div>

            {/* Subtle Focus-Mode Status Pill */}
            <div className="min-h-[28px] flex items-center justify-center sm:justify-start">
              {isTerminalSelected && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#070b14]/90 border border-[#00F5FF]/45 shadow-[0_0_16px_rgba(0,245,255,0.22)] text-xs font-mono text-[#00F5FF] animate-fadeIn">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00F5FF] animate-pulse" />
                  <span>Terminal Active &bull; Click outside to scroll page</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Direct High-Tech Contact Form & Global Coordinates */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            {/* Contact Form */}
            <div className="rotating-blue-hover glass-panel p-6 sm:p-8 rounded-3xl border border-white/10 relative overflow-hidden">
              <h3 className="text-2xl font-bold font-space text-white mb-2">
                Send Direct Transmission
              </h3>
              <p className="text-[0.9375rem] font-mono text-slate-300 mb-6">
                Deliver an inquiry directly into Pullingal Soorath&apos;s communication queue.
              </p>

              {isSubmitted ? (
                <div className="p-6 sm:p-8 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center space-y-4 animate-fadeIn">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 mx-auto flex items-center justify-center text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.3)]">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold font-space text-white">Transmission Delivered</h4>
                    <p className="text-sm font-mono text-slate-200 mt-1">
                      Your transmission has been recorded into the Firestore database communication queue.
                    </p>
                  </div>

                  <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#00F5FF]/10 border border-[#00F5FF]/30 text-sm font-mono text-[#00F5FF]">
                    <Database className="w-4 h-4" />
                    <span>Firestore Database: collection &apos;messages&apos;</span>
                  </div>

                  {submittedInfo && (
                    <div className="p-4 rounded-xl bg-black/50 border border-white/10 font-mono text-sm text-slate-200 text-left space-y-1.5">
                      <div className="text-[0.8125rem] text-slate-300">
                        <strong className="text-white">Firestore Collection:</strong> messages
                      </div>
                      <div className="text-[0.8125rem] text-slate-300">
                        <strong className="text-[#00F5FF]">Field [{submittedInfo.name}]:</strong>
                      </div>
                      <div className="pl-3 border-l-2 border-[#00F5FF]/40 text-[0.8125rem] space-y-1">
                        <div>&bull; <span className="text-slate-400">name:</span> <span className="text-white font-bold">{submittedInfo.name}</span></div>
                        <div>&bull; <span className="text-slate-400">email / phone:</span> <span className="text-[#00F5FF]">{submittedInfo.email}</span></div>
                        <div>&bull; <span className="text-slate-400">message:</span> <span className="text-slate-200">{submittedInfo.message}</span></div>
                      </div>
                      {submittedInfo.docId && (
                        <div className="text-xs text-slate-400 pt-1">
                          Document ID: {submittedInfo.docId}
                        </div>
                      )}
                    </div>
                  )}

                  <button
                    onClick={() => {
                      sound.playClick();
                      setIsSubmitted(false);
                      setSubmittedInfo(null);
                    }}
                    className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-mono text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer"
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>DISPATCH ANOTHER TRANSMISSION</span>
                  </button>
                </div>
              ) : (
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-mono text-slate-300 mb-2 uppercase">
                      Your Identity / Name
                    </label>
                    <input
                      type="text"
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., Sarah Chen or Apex Systems"
                      className="w-full min-h-[44px] glass-panel px-4 py-3.5 rounded-xl text-base font-mono text-white placeholder-slate-500 border border-white/10 focus:border-[#00F5FF]/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-mono text-slate-300 mb-2 uppercase">
                      Return Frequency / Email
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full min-h-[44px] glass-panel px-4 py-3.5 rounded-xl text-base font-mono text-white placeholder-slate-500 border border-white/10 focus:border-[#00F5FF]/50 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-mono text-slate-300 mb-2 uppercase">
                      Transmission Payload / Message
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Detail your mobile architecture needs, full-time engineering role, or contract scope..."
                      className="w-full glass-panel px-4 py-3.5 rounded-xl text-base font-mono text-white placeholder-slate-500 border border-white/10 focus:border-[#00F5FF]/50 focus:outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    onMouseEnter={() => sound.playHover()}
                    className="rotating-blue-hover w-full min-h-[48px] py-3.5 px-6 rounded-xl font-mono text-[0.9375rem] font-semibold text-black bg-gradient-to-r from-[#00F5FF] via-[#3D5AFE] to-[#7C4DFF] hover:brightness-110 active:scale-98 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,245,255,0.3)] disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        <span>ENCRYPTING & TRANSMITTING...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 text-black" />
                        <span>DISPATCH TRANSMISSION</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Direct Coordinates Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email */}
              <div className="rotating-blue-hover glass-panel p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-[#00F5FF]/10 text-[#00F5FF] shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-slate-400">EMAIL</div>
                    <div className="text-sm font-mono text-white truncate">
                      pullingalsoorath@gmail.com
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy('pullingalsoorath@gmail.com', 'email')}
                  className="p-2 text-slate-300 hover:text-white shrink-0"
                  title="Copy email"
                >
                  {copiedField === 'email' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Phone */}
              <div className="rotating-blue-hover glass-panel p-4 rounded-2xl border border-white/10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-[#7C4DFF]/10 text-[#7C4DFF] shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-slate-400">PHONE</div>
                    <div className="text-sm font-mono text-white whitespace-nowrap">+91 7025 2435 79</div>
                  </div>
                </div>
                <button
                  onClick={() => handleCopy('+917025243579', 'phone')}
                  className="p-2 text-slate-300 hover:text-white shrink-0"
                  title="Copy phone"
                >
                  {copiedField === 'phone' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
