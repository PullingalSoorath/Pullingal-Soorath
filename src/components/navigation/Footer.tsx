import React from 'react';
import { sound } from '../audio/audioEngine';
import {
  ArrowUp,
  Mail,
  Phone,
  MapPin,
  Cpu,
} from 'lucide-react';
import { GithubIcon, LinkedinIcon, InstagramIcon } from '../icons/SocialIcons';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

const CURRENT_YEAR = new Date().getFullYear();

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const scrollToTop = () => {
    sound.playChirp(900, 0.1);
    onNavigate('hero');
  };

  return (
    <footer className="relative bg-[#030407] border-t border-white/10 pt-7 pb-4 overflow-hidden">
      {/* Background glow line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-[#00F5FF]/50 to-transparent" />

      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20 2xl:px-24 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center mb-5">
          {/* Brand & Manifesto with User's Logo */}
          <div className="md:col-span-5 space-y-2.5">
            <div className="flex items-center gap-3">
              <div className="p-1.5 rounded-xl bg-slate-900 border border-[#00F5FF]/30 shadow-[0_0_15px_rgba(0,245,255,0.2)]">
                <img src="./ps-logo.png" alt="PS Logo" className="h-9 w-auto object-contain" />
              </div>
              <span className="font-orbitron font-bold text-xl text-white tracking-wider">
                PULLINGAL SOORATH
              </span>
            </div>
            <p className="text-[0.9375rem] text-slate-300 font-sans leading-snug max-w-lg">
              Flutter Developer &bull; UI/UX Designer &bull; Web Designer. Building high-performance mobile applications,
              real-time Firebase chat engines, Gemini AI integrations, and interactive mobile simulation experiences.
            </p>
            <div className="flex items-center gap-2 text-[0.9375rem] font-mono text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>Available for Flutter Developer & Mobile Engineering Roles</span>
            </div>
          </div>

          {/* Quick Navigation Coordinates */}
          <div className="md:col-span-3 space-y-1.5 font-mono">
            <h4 className="text-white font-bold tracking-wider text-base uppercase mb-2">
              SYSTEM SECTORS
            </h4>
            <ul className="space-y-1.5 text-[0.9375rem]">
              {[
                { id: 'hero', label: 'Core Overview' },
                { id: 'about', label: 'Human Architecture' },
                { id: 'timeline', label: 'Journey & Education' },
                { id: 'smartphone', label: 'Live Phone View' },
                { id: 'skills', label: 'Skill Matrix' },
                { id: 'projects', label: 'Featured Projects' },
                { id: 'connect', label: 'Command Connect' },
              ].map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => {
                      sound.playClick();
                      onNavigate(link.id);
                    }}
                    onMouseEnter={() => sound.playHover()}
                    className="text-slate-300 hover:text-[#00F5FF] transition-colors leading-snug"
                  >
                    &gt; {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Direct Coordinates & Social Anchors */}
          <div className="md:col-span-4 space-y-1.5 font-mono">
            <h4 className="text-white font-bold tracking-wider text-base uppercase mb-2">
              DIRECT COORDINATES
            </h4>
            <div className="space-y-1.5 text-[0.9375rem] text-slate-300">
              <div className="flex items-center gap-2.5">
                <Mail className="w-[1.125rem] h-[1.125rem] text-[#00F5FF] shrink-0" />
                <a href="mailto:pullingalsoorath@gmail.com" className="hover:text-white break-all">
                  pullingalsoorath@gmail.com
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-[1.125rem] h-[1.125rem] text-[#7C4DFF] shrink-0" />
                <a href="tel:+917025243579" className="hover:text-white">
                  +91 7025 2435 79
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin className="w-[1.125rem] h-[1.125rem] text-[#3D5AFE] shrink-0" />
                <span>Thirupuram, Trivandrum, Kerala, India</span>
              </div>
            </div>

            <div className="pt-2.5 flex items-center gap-3">
              <a
                href="https://github.com/PullingalSoorath"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sound.playHover()}
                className="p-2.5 rounded-xl glass-panel border border-white/10 hover:border-[#00F5FF]/50 text-slate-200 hover:text-[#00F5FF] transition-all"
                title="GitHub Repository"
              >
                <GithubIcon className="w-5 h-5" />
              </a>
              <a
                href="https://www.linkedin.com/in/pullingal-soorath"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sound.playHover()}
                className="p-2.5 rounded-xl glass-panel border border-white/10 hover:border-[#3D5AFE]/50 text-slate-200 hover:text-[#3D5AFE] transition-all"
                title="LinkedIn Profile"
              >
                <LinkedinIcon className="w-5 h-5" />
              </a>
              <a
                href="https://www.instagram.com/pullingal_soorath/"
                target="_blank"
                rel="noreferrer"
                onMouseEnter={() => sound.playHover()}
                className="p-2.5 rounded-xl glass-panel border border-white/10 hover:border-[#EC4899]/50 text-slate-200 hover:text-[#EC4899] transition-all"
                title="Instagram Profile"
              >
                <InstagramIcon className="w-5 h-5" />
              </a>
            </div>
          </div>
        </div>

        {/* System Stamp & Back to Top */}
        <div className="pt-4 pb-1 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 font-mono text-[0.9375rem] text-slate-300">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <Cpu className="w-4 h-4 text-[#00F5FF] shrink-0" />
            <span>&copy; {CURRENT_YEAR} Pullingal Soorath &bull; Powered by AntiGravity 3D Engine &bull; Smart Phone View</span>
          </div>

          <button
            onClick={scrollToTop}
            onMouseEnter={() => sound.playHover()}
            className="flex items-center gap-2 px-4 py-2 rounded-full glass-panel border border-white/15 text-sm font-semibold text-slate-200 hover:text-white hover:border-[#00F5FF]/50 transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>WARP TO TOP</span>
            <ArrowUp className="w-4 h-4 text-[#00F5FF]" />
          </button>
        </div>
      </div>
    </footer>
  );
};
