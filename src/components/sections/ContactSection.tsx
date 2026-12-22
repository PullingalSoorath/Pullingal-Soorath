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
import { onAuthStateChangedProfile } from '../../lib/chatService';

interface ContactSectionProps {
  onOpenCVModal: () => void;
}

interface CommandHistory {
  cmd: string;
  res: React.ReactNode;
}

const getAge = (birthDate: string): number => {
  const [year, month, day] = birthDate.split('-').map(Number);
  const today = new Date();
  let age = today.getFullYear() - year;
  const monthDiff = today.getMonth() + 1 - month;
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < day)) {
    age--;
  }
  return age;
};

interface TerminalEntry {
  keys: string[];
  response: (age: number) => React.ReactNode;
}

const LinkText: React.FC<{ href: string }> = ({ href }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="text-[#00F5FF] underline hover:text-white break-all"
  >
    {href}
  </a>
);

const TERMINAL_DICTIONARY: TerminalEntry[] = [
  {
    keys: ['help'],
    response: () => (
      <span className="text-slate-300">
        Available commands: name, whoami, age, email, phone, place, languages, status, hire, pricing, notice, single,
        skills, flutter, firebase, webrtc, uiux, projects, thanusree, metzup, optimuz, nexcart, gobus, camshare,
        qualification, education, school, college, bsc, dca, iti, brototype, experience, youtube, pc, goal, linkedin,
        instagram, github, portfolio, clear.
      </span>
    ),
  },
  {
    keys: ['what is your name', 'your name', 'who are you'],
    response: () => (
      <span className="text-[#00F5FF]">
        I&apos;m OPTIMUZ &mdash; the personal assistant of Pullingal Soorath. Type &apos;help&apos; to see what I can
        tell you!
      </span>
    ),
  },
  {
    keys: ['how are you', 'how r u', 'how are u', 'hru', 'how you doing'],
    response: () => (
      <span className="text-[#00F5FF]">
        All systems running smoothly at 60fps! I&apos;m OPTIMUZ, here to help you explore Pullingal Soorath&apos;s work. How can I
        help you?
      </span>
    ),
  },
  {
    keys: ['whats going on', "what's going on", "what's up", 'whats up', 'wassup', 'what are you doing'],
    response: () => (
      <span className="text-slate-200">
        Just assisting visitors on Pullingal Soorath&apos;s portfolio! Ask me about &apos;projects&apos;,
        &apos;skills&apos;, &apos;experience&apos;, or &apos;hire&apos;.
      </span>
    ),
  },
  {
    keys: ['are you ai', 'are you a bot', 'are you real'],
    response: () => (
      <span className="text-[#00F5FF]">
        I&apos;m OPTIMUZ, Pullingal Soorath&apos;s interactive portfolio assistant &mdash; fast, helpful, and always
        online.
      </span>
    ),
  },
  {
    keys: ['who made you', 'who built you', 'who created you'],
    response: () => (
      <span className="text-[#00F5FF]">
        I&apos;m OPTIMUZ, built by Pullingal Soorath to assist you around his portfolio.
      </span>
    ),
  },
  {
    keys: ['good morning', 'gm'],
    response: () => (
      <span className="text-[#00F5FF]">
        Good morning! I&apos;m OPTIMUZ, Pullingal Soorath&apos;s assistant. How can I help you today?
      </span>
    ),
  },
  {
    keys: ['good afternoon'],
    response: () => (
      <span className="text-[#00F5FF]">
        Good afternoon! Ready to assist &mdash; try &apos;projects&apos;, &apos;skills&apos;, or &apos;whoami&apos;.
      </span>
    ),
  },
  {
    keys: ['good evening'],
    response: () => (
      <span className="text-[#00F5FF]">
        Good evening! Welcome &mdash; ask me anything about Pullingal Soorath&apos;s work.
      </span>
    ),
  },
  {
    keys: ['good night', 'gn'],
    response: () => (
      <span className="text-[#00F5FF]">
        Good night! Catch you next session &mdash; type &apos;contact&apos; anytime if you&apos;d like to reach Pullingal Soorath.
      </span>
    ),
  },
  {
    keys: ['fullname', 'full name', 'name'],
    response: () => <span className="text-slate-200">Pullingal Soorath</span>,
  },
  {
    keys: ['whoami'],
    response: () => (
      <span className="text-slate-200">
        Pullingal Soorath &mdash; Self-taught Flutter Developer, UI/UX Designer &amp; Web Designer from Kerala, India.
      </span>
    ),
  },
  {
    keys: ['age', 'dob', 'birthday', 'date of birth'],
    response: (age) => <span className="text-slate-200">{age} years old (Born: May 9, 2001)</span>,
  },
  {
    keys: ['email', 'mail'],
    response: () => <span className="text-[#00F5FF]">pullingalsoorath@gmail.com</span>,
  },
  {
    keys: ['phone', 'number', 'whatsapp', 'contact'],
    response: () => <span className="text-[#00F5FF]">+91 7025 2435 79 (Call / WhatsApp)</span>,
  },
  {
    keys: ['linkedin'],
    response: () => <LinkText href="https://www.linkedin.com/in/pullingal-soorath" />,
  },
  {
    keys: ['instagram', 'insta'],
    response: () => <LinkText href="https://www.instagram.com/pullingal_soorath/" />,
  },
  {
    keys: ['github', 'git'],
    response: () => <LinkText href="https://github.com/pullingalsoorath" />,
  },
  {
    keys: ['portfolio', 'website'],
    response: () => <LinkText href="https://pullingal-soorath.web.app/" />,
  },
  {
    keys: ['place', 'location', 'city', 'from'],
    response: () => <span className="text-slate-200">Thirupuram, Thiruvananthapuram, Kerala, India.</span>,
  },
  {
    keys: ['languages', 'language', 'lang'],
    response: () => <span className="text-slate-200">English &amp; Malayalam.</span>,
  },
  {
    keys: ['noticeperiod', 'notice period', 'notice'],
    response: () => <span className="text-slate-200">No notice period &mdash; I&apos;m a freelancer now.</span>,
  },
  {
    keys: ['status', 'current', 'job'],
    response: () => <span className="text-emerald-400">Freelancer, Flutter Developer.</span>,
  },
  {
    keys: ['hire', 'available', 'freelance', 'freelancer'],
    response: () => <span className="text-emerald-400">Available for Full-time &amp; Freelance.</span>,
  },
  {
    keys: ['pricing', 'price', 'salary', 'rate'],
    response: () => <span className="text-slate-200">Based on work.</span>,
  },
  {
    keys: ['single', 'relationship', 'married'],
    response: () => <span className="text-slate-200">Unmarried, Single.</span>,
  },
  {
    keys: ['food', 'fav', 'favorite', 'hobbies', 'hobby'],
    response: () => <span className="text-slate-300">Hidden.</span>,
  },
  {
    keys: ['setup', 'pc', 'specs'],
    response: () => (
      <span className="text-slate-200">
        Ryzen 7 5700X &bull; GTX 5060 Ti 16GB &bull; 16GB DDR4 &bull; Dual Monitors &bull; HyperX Origins 60.
      </span>
    ),
  },
  {
    keys: ['thanusree', 'hospital'],
    response: () => (
      <span className="text-slate-200">
        THANUSREE Hospital Management &amp; POS Suite (v1.1.2&ndash;v1.1.6) &mdash; Live production app for billing,
        pharmacy POS &amp; inventory across Web, Windows &amp; Android. Private/NDA protected.
      </span>
    ),
  },
  {
    keys: ['metzup', 'metzyou'],
    response: () => (
      <span className="text-slate-200">
        Cross-platform Flutter &amp; Firebase social/dating app with real-time Near Me radar, messaging, WebRTC
        audio/video calls &amp; age verification.
      </span>
    ),
  },
  {
    keys: ['optimuz', 'jarvis'],
    response: () => (
      <span className="text-slate-200">
        Voice-interactive AI live companion inspired by J.A.R.V.I.S. &mdash; featuring full-duplex STT/TTS, barge-in
        interruption &amp; echo shield.
      </span>
    ),
  },
  {
    keys: ['nexcart'],
    response: () => <span className="text-slate-200">E-commerce web app built with HTML, CSS, JavaScript &amp; Firebase.</span>,
  },
  {
    keys: ['gobus'],
    response: () => (
      <span className="text-slate-200">
        Bus ticket booking web app prototype built with HTML, CSS, Bootstrap &amp; JavaScript.
      </span>
    ),
  },
  {
    keys: ['camshare'],
    response: () => (
      <span className="text-slate-200">
        Low-latency Android-to-PC webcam streaming utility via RTSP/HTTP for OBS Studio.
      </span>
    ),
  },
  {
    keys: ['flutter'],
    response: () => (
      <span className="text-slate-200">
        Primary framework &mdash; 3+ years building cross-platform Android, Web &amp; Windows Desktop apps.
      </span>
    ),
  },
  {
    keys: ['database', 'firebase', 'db'],
    response: () => (
      <span className="text-slate-200">
        Firebase (Cloud Firestore &amp; Realtime Database) for cloud sync, plus SQFlite, Hive &amp; Shared Preferences
        for local storage.
      </span>
    ),
  },
  {
    keys: ['webrtc'],
    response: () => (
      <span className="text-slate-200">
        Used for zero-cost peer-to-peer audio and video calling (e.g., in MetzUP).
      </span>
    ),
  },
  {
    keys: ['uiux', 'ui/ux', 'figma', 'design'],
    response: () => (
      <span className="text-slate-200">
        Clean, modern UI/UX and web design crafted in Figma, Adobe XD &amp; Photoshop.
      </span>
    ),
  },
  {
    keys: ['school', 'plustwo', 'plus two', 'hss', 'highersecondary', '12th'],
    response: () => (
      <span className="text-slate-200">
        Higher Secondary Education (2017&ndash;2019) at P K S H S S Kanjiramkulam.
      </span>
    ),
  },
  {
    keys: ['college', 'university', 'msu'],
    response: () => (
      <span className="text-slate-200">
        Manonmaniam Sundaranar (MS) University &mdash; currently pursuing B.Sc. Computer Science.
      </span>
    ),
  },
  {
    keys: ['bsc', 'degree', 'cs', 'computerscience', 'graduation'],
    response: () => (
      <span className="text-slate-200">
        B.Sc. Computer Science at Manonmaniam Sundaranar (MS) University (5th-semester coursework completed in DBMS,
        Digital Image Processing, Data Analytics using R, and Software Engineering).
      </span>
    ),
  },
  {
    keys: ['dca', 'diploma', 'computerapplication'],
    response: () => (
      <span className="text-slate-200">
        Diploma in Computer Application (DCA) (2017&ndash;2018) from Pearl Computer Institution (C-DIT).
      </span>
    ),
  },
  {
    keys: ['iti', 'trade', 'technical'],
    response: () => (
      <span className="text-slate-200">
        Industrial Training Institution (ITI) (2019&ndash;2022) at Govt. ITI Dhanuvachapuram.
      </span>
    ),
  },
  {
    keys: ['brototype', 'internship', 'intern', 'training', 'course'],
    response: () => (
      <span className="text-slate-200">
        Flutter Developer Internship at Brototype (2022&ndash;2023) &mdash; intensive self-learning environment focused
        on rapid adaptation to new technologies and weekly mentorship reviews.
      </span>
    ),
  },
  {
    keys: ['qualification', 'qualifications', 'education', 'study', 'studies', 'academic'],
    response: () => (
      <div className="space-y-0.5 text-slate-200">
        <div className="text-[#00F5FF] font-semibold">Qualifications:</div>
        <div>&bull; B.Sc. Computer Science &mdash; MS University (Ongoing)</div>
        <div>&bull; ITI (2019&ndash;2022) &mdash; Govt. ITI Dhanuvachapuram</div>
        <div>&bull; DCA (2017&ndash;2018) &mdash; Pearl Computer Institution (C-DIT)</div>
        <div>&bull; Higher Secondary (2017&ndash;2019) &mdash; P K S H S S Kanjiramkulam</div>
        <div>&bull; Flutter Developer Internship (2022&ndash;2023) &mdash; Brototype</div>
      </div>
    ),
  },
  {
    keys: ['experience', 'exp'],
    response: () => (
      <span className="text-slate-200">
        3+ years in Flutter/Web development + previous Sales Executive role at HP World (LuLu Mall, Trivandrum).
      </span>
    ),
  },
  {
    keys: ['gaming', 'youtube', 'yt'],
    response: () => (
      <span className="text-slate-200">
        Content creator &amp; streamer on OPTIMUZ GAMING (500+ subs) &mdash; GTA V/RP, PUBG PC, Blood Strike, RDR2 RP
        &amp; co-op games.
      </span>
    ),
  },
  {
    keys: ['goal', 'dream', 'vision'],
    response: () => (
      <span className="text-slate-200">
        Exploring AI, robotics, future innovations, and next-gen software built for our future world.
      </span>
    ),
  },
  {
    keys: ['role', 'bio', 'about'],
    response: () => (
      <span className="text-slate-200">
        Flutter Developer, UI/UX Designer &amp; Web Designer with 3+ years building cross-platform mobile, web, and
        desktop apps.
      </span>
    ),
  },
  {
    keys: ['skills', 'stack'],
    response: () => (
      <span className="text-slate-200">
        Flutter, Dart, Firebase (Firestore, Auth, Cloud Functions, Hosting), WebRTC, HTML, CSS, Bootstrap, JavaScript,
        Figma, Adobe XD, Photoshop.
      </span>
    ),
  },
  {
    keys: ['projects', 'work'],
    response: () => (
      <span className="text-slate-200">
        THANUSREE Hospital Suite, MetzUP (social/dating app), OPTIMUZ (JARVIS-inspired AI live companion), NexCart,
        GoBus, CamShare, and 3D Rally.
      </span>
    ),
  },
  {
    keys: ['hack', 'matrix'],
    response: () => (
      <span className="text-emerald-400">
        Initializing neural bypass... Access denied. Try &apos;projects&apos; instead.
      </span>
    ),
  },
  {
    keys: ['coffee'],
    response: () => <span className="text-amber-300">418 I&apos;m a teapot. Fueling code with focus.</span>,
  },
  {
    keys: ['reboot'],
    response: () => (
      <span className="text-[#00F5FF]">Rebooting OPTIMUZ assistant... Done. Ready to help!</span>
    ),
  },
  {
    keys: ['hi', 'hello', 'hai', 'hey', 'yo', 'hola', 'sup'],
    response: () => (
      <span className="text-[#00F5FF]">
        Hi! I&apos;m OPTIMUZ, the assistant of Pullingal Soorath. How can I help you?
      </span>
    ),
  },
];

const MODERATION_REPLIES = [
  "Easy there. I'm OPTIMUZ — built for innovation, not insults. Try 'projects' or 'skills' instead.",
  "Language filter triggered. Let's keep this space respectful and productive. Type 'help' to see what I can do.",
  "Access denied for negativity. Ask me something worth answering — like 'optimuz', 'thanusree', or 'hire'.",
  "I don't process disrespect. Resetting focus... How can I actually help you explore Pullingal Soorath's work?",
  "Not cool. If you're here to build, learn, or hire, I'm all ears. Otherwise, 'clear' is right at the top.",
];

const MODERATION_MUTE_REPLY =
  "Multiple violations detected. OPTIMUZ is muting abusive input for this session. Type 'clear' to start fresh with respect.";

const ABUSIVE_WORD_REGEX =
  /\b(?:fuck|fucking|fucker|fucked|fck|f[*u]+ck|shit|shitty|bullshit|sh[*i]+t|bitch|bitches|b[*i]+tch|asshole|a[*s]{2}hole|ass|bastard|dick|cock|cunt|pussy|whore|slut|motherfucker|mf|dumbass|idiot|idiots|moron|stupid|loser|pathetic|trash|garbage|useless|stfu|gtfo|wtf|suck|sucks|crap|jerk|douche|scum|myre|myru|thayoli|thendi|patti|poori|poorimone|kundan|kunna|oombi|oomb|kazhuveri|mairan|mairu|naye|nayinte|potta|pottan|mandan|mandathi|chetta)\b/i;

const SPACED_ABUSE_REGEX =
  /\b(?:f[\s.*_-]*u[\s.*_-]*c[\s.*_-]*k|s[\s.*_-]*h[\s.*_-]*i[\s.*_-]*t|b[\s.*_-]*i[\s.*_-]*t[\s.*_-]*c[\s.*_-]*h|m[\s.*_-]*y[\s.*_-]*r[\s.*_-]*[eu])\b/i;

const containsAbusiveLanguage = (rawInput: string): boolean => {
  const lower = rawInput.trim().toLowerCase();
  if (!lower) return false;

  if (ABUSIVE_WORD_REGEX.test(lower) || SPACED_ABUSE_REGEX.test(lower)) {
    return true;
  }

  const deobfuscated = lower
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/0/g, 'o')
    .replace(/[1!]/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't');

  const collapsedSingle = deobfuscated.replace(/(.)\1{2,}/g, '$1');
  const collapsedDouble = deobfuscated.replace(/(.)\1{2,}/g, '$1$1');

  return (
    ABUSIVE_WORD_REGEX.test(deobfuscated) ||
    ABUSIVE_WORD_REGEX.test(collapsedSingle) ||
    ABUSIVE_WORD_REGEX.test(collapsedDouble)
  );
};

const escapeRegExp = (str: string): string => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const matchTerminalEntry = (normalized: string): TerminalEntry | undefined => {
  // 1. Exact command or alias match
  const exact = TERMINAL_DICTIONARY.find((entry) => entry.keys.includes(normalized));
  if (exact) return exact;

  // 2. Word-boundary keyword match for natural questions (e.g. "what is your age?")
  const wordMatch = TERMINAL_DICTIONARY.find((entry) =>
    entry.keys.some((key) => new RegExp(`(^|[^a-z0-9])${escapeRegExp(key)}([^a-z0-9]|$)`, 'i').test(normalized))
  );
  if (wordMatch) return wordMatch;

  // 3. Fallback substring match for longer keywords (4+ chars) inside compound phrases
  return TERMINAL_DICTIONARY.find((entry) =>
    entry.keys.some((key) => key.length >= 4 && normalized.includes(key))
  );
};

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
          Hi, I&apos;m <strong className="text-[#00F5FF]">OPTIMUZ</strong> &mdash; the assistant of Pullingal Soorath.
          How can I help you? Type <strong className="text-[#00F5FF]">&apos;help&apos;</strong> or ask me anything (name,
          age, email, place, projects, skills...).
        </span>
      ),
    },
  ]);
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const terminalCardRef = useRef<HTMLDivElement>(null);
  const cliInputRef = useRef<HTMLInputElement>(null);
  const muteTimerRef = useRef<number | null>(null);
  const [isTerminalSelected, setIsTerminalSelected] = useState(false);
  const [warningCount, setWarningCount] = useState(0);
  const [isMutedCooldown, setIsMutedCooldown] = useState(false);
  const [signedInUserName, setSignedInUserName] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedProfile((profile) => {
      if (profile) {
        const name = profile.displayName?.trim() || profile.email?.split('@')[0] || null;
        setSignedInUserName(name);
      } else {
        setSignedInUserName(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    return () => {
      if (muteTimerRef.current !== null) {
        window.clearTimeout(muteTimerRef.current);
      }
    };
  }, []);

  // Click outside or Escape to deselect terminal & restore normal page scroll
  useEffect(() => {
    if (!isTerminalSelected) return;

    const handleOutsidePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (terminalCardRef.current && target && !terminalCardRef.current.contains(target)) {
        setIsTerminalSelected(false);
        cliInputRef.current?.blur();
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsTerminalSelected(false);
        cliInputRef.current?.blur();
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

  const resetTerminalSession = () => {
    if (muteTimerRef.current !== null) {
      window.clearTimeout(muteTimerRef.current);
      muteTimerRef.current = null;
    }
    setTerminalHistory([]);
    setCliInput('');
    setWarningCount(0);
    setIsMutedCooldown(false);
  };

  const handleTerminalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = cliInput.trim();
    const cmd = rawCmd.toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      sound.playTerminalBeep(750);
      resetTerminalSession();
      return;
    }

    if (isMutedCooldown) return;

    // 1. Moderation / abuse filter check before command matching
    if (containsAbusiveLanguage(rawCmd)) {
      sound.playTerminalBeep(320);
      const nextWarning = warningCount + 1;
      setWarningCount(nextWarning);

      let moderationOutput: React.ReactNode;
      if (nextWarning >= 3) {
        moderationOutput = <div className="text-amber-300">{MODERATION_MUTE_REPLY}</div>;
        setIsMutedCooldown(true);
        if (muteTimerRef.current !== null) {
          window.clearTimeout(muteTimerRef.current);
        }
        muteTimerRef.current = window.setTimeout(() => {
          setIsMutedCooldown(false);
          muteTimerRef.current = null;
        }, 5000);
      } else {
        const reply = MODERATION_REPLIES[Math.floor(Math.random() * MODERATION_REPLIES.length)];
        moderationOutput = <div className="text-amber-300">{reply}</div>;
      }

      setTerminalHistory((prev) => [...prev, { cmd: rawCmd, res: moderationOutput }]);
      setCliInput('');
      return;
    }

    sound.playTerminalBeep(750);
    const age = getAge('2001-05-09');
    let output: React.ReactNode;

    if (cmd === 'sudo hire') {
      confetti({
        particleCount: 150,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#00F5FF', '#3D5AFE', '#7C4DFF'],
      });
      sound.playSuccess();
      output = (
        <div className="text-[#00F5FF] font-bold">
          ACCESS GRANTED: Pullingal Soorath is available for Full-time &amp; Freelance! Call / WhatsApp +91 7025 2435 79 or email pullingalsoorath@gmail.com.
        </div>
      );
    } else if (cmd === 'sudo' || cmd.startsWith('sudo ')) {
      output = (
        <div className="text-rose-400">
          Permission denied: guest is not in the sudoers file. Nice try!
        </div>
      );
    } else if (cmd === 'cv' || cmd === 'resume' || cmd === 'download-cv' || /\b(download.?cv|resume|cv)\b/.test(cmd)) {
      onOpenCVModal();
      output = <div className="text-[#7C4DFF]">Launching Terminal CV Compiler modal...</div>;
    } else {
      const matched = matchTerminalEntry(cmd);
      output = matched ? (
        <div>{matched.response(age)}</div>
      ) : (
        <div className="text-rose-400">
          Command not recognized: &apos;{rawCmd}&apos;. Type &apos;help&apos; to see available commands.
        </div>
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
              onClick={(e) => {
                const target = e.target as HTMLElement | null;
                if (target?.closest('button, a')) return;
                if (window.getSelection()?.toString()) return;
                cliInputRef.current?.focus({ preventScroll: true });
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
                    optimuz-assistant // zsh
                  </span>
                </div>
                <button
                  onClick={resetTerminalSession}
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
                className={`flex-1 p-5 font-mono text-sm leading-relaxed space-y-4 cursor-text ${
                  isTerminalSelected
                    ? 'overflow-y-auto overscroll-contain'
                    : 'overflow-y-hidden'
                }`}
              >
                {terminalHistory.map((item, idx) => (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex items-center gap-2 text-[#00F5FF]">
                      <span className="text-slate-400">{signedInUserName || 'guest'}@optimuz:~$</span>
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
                  ref={cliInputRef}
                  type="text"
                  value={cliInput}
                  disabled={isMutedCooldown}
                  onChange={(e) => setCliInput(e.target.value)}
                  enterKeyHint="send"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  placeholder={
                    isMutedCooldown
                      ? "OPTIMUZ paused for 5s — cool down, then type 'clear'..."
                      : "Type a command (try 'help' or 'sudo hire')..."
                  }
                  className="flex-1 bg-transparent text-base sm:text-sm font-mono text-white placeholder-slate-500 focus:outline-none disabled:opacity-50"
                />
                <button
                  type="submit"
                  disabled={isMutedCooldown}
                  className="px-3.5 py-2 rounded-lg bg-[#00F5FF]/10 text-[#00F5FF] border border-[#00F5FF]/30 hover:bg-[#00F5FF]/20 text-sm font-mono font-semibold flex items-center gap-1.5 disabled:opacity-50"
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
                    setIsTerminalSelected(true);
                    sound.playHover();
                    cliInputRef.current?.focus({ preventScroll: true });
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
