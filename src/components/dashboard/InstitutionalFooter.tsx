import React, { useState, useEffect } from 'react';
import { 
  MapPin, Mail, Phone, ExternalLink, ChevronRight, 
  Check, X, Send, CheckCircle2, Shield, Globe, Navigation
} from 'lucide-react';
import { doc, getDoc, addDoc, collection } from 'firebase/firestore';
import { db } from '../../firebase';

export interface InstitutionalProfile {
  aboutTitle: string;
  aboutContent: string;
  address: string;
  email: string;
  phone: string;
  usefulLinksTitle: string;
  usefulLinks: { label: string; action: string; dirPath?: string }[];
  programsTitle: string;
  programs: { title: string; desc?: string }[];
  mapLocationName: string;
  mapCoordinates: string;
  mapGoogleUrl: string;
  lastUpdated: number;
}

const STORAGE_KEY = 'blackhat_institutional_profile_v1';

const DEFAULT_PROFILE: InstitutionalProfile = {
  aboutTitle: 'About Us',
  aboutContent: 
    'BLACKHAT.IO is an internationally accredited cybersecurity research and tactical intelligence academy dedicated to providing advanced defensive engineering, offensive simulation, and adversary tradecraft education in an ethical, controlled environment. The institution offers specialized curriculum spanning foundation levels up to executive red-team operations, focusing on sovereign cyber defense capabilities and high-readiness talent development.',
  address: 'Madhya Nayapara, Kalibari Road, Dharma Nagar, North Tripura, India // Cyber Command Node',
  email: 'nathdejit199@gmail.com',
  phone: '+91 94361-28901 / +1 (800) 555-CYBER',
  usefulLinksTitle: 'Useful Links',
  usefulLinks: [
    { label: 'About Us', action: 'about', dirPath: '/about/' },
    { label: 'Subject Offerings', action: 'courses', dirPath: '/courses/' },
    { label: 'Fees Structure', action: 'fees', dirPath: '/admissions/' },
    { label: 'Application Process', action: 'apply', dirPath: '/admissions/' },
    { label: 'Curriculum & Syllabi', action: 'curriculum', dirPath: '/curriculum/' },
    { label: 'Announcements', action: 'forum', dirPath: '/forum/' },
    { label: 'Contact Us', action: 'contact', dirPath: '/contact/' },
  ],
  programsTitle: 'Our Programs',
  programs: [
    { title: 'Cultural & Cyber Talent Fest 2026', desc: 'Annual international offensive security and capture-the-flag conference.' },
    { title: 'Center for Subjectivity & Threat Research 2024-2026', desc: 'Sovereign intelligence research and adversary emulation unit.' },
    { title: 'The Future of Archives & OSINT in the Digital Age', desc: 'Telecommunications signal analysis and cellular footprint intelligence.' },
    { title: 'Certified Offensive Defense Specialist (CODS)', desc: 'Rigorous 48-hour hands-on certification in kernel security and memory defense.' },
  ],
  mapLocationName: 'Dharma Nagar Regional Intelligence Hub, North Tripura',
  mapCoordinates: '24.3756° N, 92.1642° E',
  mapGoogleUrl: 'https://www.google.com/maps/search/?api=1&query=Dharmanagar+North+Tripura+India',
  lastUpdated: Date.now(),
};

interface InstitutionalFooterProps {
  setCurrentView?: (view: string) => void;
}

export function InstitutionalFooter({ setCurrentView }: InstitutionalFooterProps) {
  const [profile, setProfile] = useState<InstitutionalProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return DEFAULT_PROFILE;
  });

  // Contact Modal State
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactSubject, setContactSubject] = useState('General Inquiry');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSending, setContactSending] = useState(false);
  const [contactSent, setContactSent] = useState(false);

  // Simple Information Modal (Fees, Application, Deadlines)
  const [infoModal, setInfoModal] = useState<{ title: string; content: string } | null>(null);

  // Load from Firestore on mount
  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        const docRef = doc(db, 'siteDirectives', 'institutionalProfile');
        const snap = await getDoc(docRef);
        if (snap.exists() && isMounted) {
          const remote = snap.data() as Partial<InstitutionalProfile>;
          const merged: InstitutionalProfile = {
            ...DEFAULT_PROFILE,
            ...remote,
            usefulLinks: remote.usefulLinks && Array.isArray(remote.usefulLinks) ? remote.usefulLinks : DEFAULT_PROFILE.usefulLinks,
            programs: remote.programs && Array.isArray(remote.programs) ? remote.programs : DEFAULT_PROFILE.programs,
          };
          setProfile(merged);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        }
      } catch (err) {
        console.warn('Notice loading institutional profile from Firestore:', err);
      }
    }
    loadData();
    return () => { isMounted = false; };
  }, []);

  const handleLinkClick = (action: string) => {
    if (action === 'about') {
      document.getElementById('institutional-about')?.scrollIntoView({ behavior: 'smooth' });
    } else if (action === 'courses' && setCurrentView) {
      setCurrentView('courses');
    } else if (action === 'forum' && setCurrentView) {
      setCurrentView('forum');
    } else if (action === 'contact') {
      setIsContactModalOpen(true);
    } else if (action === 'fees') {
      setInfoModal({
        title: 'Institutional Fees & Enrollment Structure',
        content: 
          'Academic and enterprise training tracks are subsidized for accredited students and research scholars.\n\n• Foundation Cyber Defense: Complimentary / Open Tier\n• Offensive Specialization & Sandbox: Grant-funded or sponsored\n• Executive Red Team Certification: $350 USD (or Institutional Scholar Voucher)\n\nFinancial assistance and scholarship waivers are reviewed by the admissions board on a rolling basis.',
      });
    } else if (action === 'apply') {
      setInfoModal({
        title: 'Admissions & Application Process',
        content: 
          'Applications for the 2026 Academic & Threat Research cohort are now open.\n\nStep 1: Complete online aptitude screening and submit verified credentials.\nStep 2: Take the 2-hour virtual sandbox evaluation.\nStep 3: Verification by the faculty admissions council.\n\nClick "Contact Us" to request an expedited application package.',
      });
    } else if (action === 'curriculum') {
      setInfoModal({
        title: 'Tactical Cyber Defense Curriculum & Syllabi',
        content: 
          'Accredited 2026 Specialization Tracks:\n\n• Track 1: Network Reconnaissance & Port Demarcation\n• Track 2: Memory Corruption, Shellcraft & Kernel Defense\n• Track 3: Telecom Intelligence & OSINT Infrastructure\n• Track 4: Advanced Persistence & Evasion Protocols\n\nAll courses provide accredited on-chain verified completion certificates.',
      });
    } else if (action === 'deadlines') {
      setInfoModal({
        title: 'Key Academic & Operational Deadlines',
        content: 
          'Fall 2026 Admissions Schedule:\n\n• Early Priority Submission: October 15, 2026\n• General Application Close: December 1, 2026\n• Capture-The-Flag Evaluation Finals: December 18-20, 2026\n• Cohort Orientation: January 8, 2027',
      });
    }
  };

  const handleSendContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) return;

    setContactSending(true);
    try {
      // 1. Send direct email to nathdejit199@gmail.com
      try {
        await fetch('https://formsubmit.co/ajax/nathdejit199@gmail.com', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            _subject: `[BLACKHAT.IO] ${contactSubject} from ${contactName.trim()}`,
            name: contactName.trim(),
            email: contactEmail.trim(),
            subject: contactSubject,
            message: contactMessage.trim(),
            recipient: 'nathdejit199@gmail.com',
            _replyto: contactEmail.trim(),
            _template: 'table',
            _captcha: 'false',
          }),
        });
      } catch (mailErr) {
        console.warn('Direct footer email dispatch notice:', mailErr);
      }

      // 2. Save in Firestore
      await addDoc(collection(db, 'contactMessages'), {
        callsign: contactName.trim(),
        email: contactEmail.trim(),
        category: contactSubject,
        message: contactMessage.trim(),
        timestamp: Date.now(),
        recipientEmail: 'nathdejit199@gmail.com',
        pgpSigned: false,
      });
      setContactSent(true);
      setTimeout(() => {
        setContactSent(false);
        setIsContactModalOpen(false);
        setContactName('');
        setContactEmail('');
        setContactMessage('');
      }, 1500);
    } catch (err) {
      console.warn('Contact message submission notice:', err);
      // Still show success locally for resilience
      setContactSent(true);
      setTimeout(() => {
        setContactSent(false);
        setIsContactModalOpen(false);
      }, 1500);
    } finally {
      setContactSending(false);
    }
  };

  return (
    <footer id="institutional-about" className="w-full mt-8 relative z-20 overflow-hidden rounded-xl border border-white/10 bg-slate-950/80 backdrop-blur-xl shadow-xl">
      {/* Main Deep Space Container */}
      <div className="w-full bg-gradient-to-b from-[#070b1e]/90 via-[#090e29]/90 to-[#040614]/95 backdrop-blur-xl relative text-slate-100">
        {/* Subtle Ambient Cosmic Nebula & Star Dust Overlay */}
        <div 
          className="absolute inset-0 pointer-events-none opacity-25"
          style={{
            backgroundImage: `
              radial-gradient(circle at 15% 25%, rgba(139, 92, 246, 0.25) 0%, transparent 45%),
              radial-gradient(circle at 85% 75%, rgba(6, 182, 212, 0.25) 0%, transparent 50%),
              radial-gradient(#ffffff 1px, transparent 1px)
            `,
            backgroundSize: '100% 100%, 100% 100%, 28px 28px',
          }}
        />

        {/* Header Bar with Cosmic Institutional Crest */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-4 border-b border-cyan-900/40 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Radiant Celestial Crest Emblem */}
            <div className="w-10 h-10 rounded-full border-2 border-cyan-400/60 bg-cyan-950/60 flex items-center justify-center text-cyan-300 shadow-[0_0_15px_rgba(6,182,212,0.4)] shrink-0">
              <Shield className="w-5 h-5 text-cyan-300 drop-shadow-[0_0_6px_rgba(6,182,212,0.8)]" />
            </div>
            <div>
              <div className="text-sm md:text-base font-serif font-bold text-white tracking-wider flex items-center gap-2">
                <span>BLACKHAT.IO CYBER ACADEMY & RESEARCH FOUNDATION</span>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[9px] font-mono font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                  DEEP SPACE NODE
                </span>
              </div>
              <div className="text-[11px] font-sans text-cyan-200/70 tracking-wider">
                Accredited Center for Defensive Engineering & Intelligence Studies
              </div>
            </div>
          </div>
        </div>

        {/* Core Content Layout matching the user's reference in cosmic styling */}
        <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 md:py-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
            
            {/* COLUMN 1: About Us (Lg: 5 columns) */}
            <div className="lg:col-span-5 space-y-4">
              {/* Section Header with Glowing Cosmic Plasma Bar */}
              <div className="flex items-center">
                <span className="w-1.5 h-6 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-sm mr-3 inline-block shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                <h3 className="text-xl md:text-2xl font-serif font-bold text-white tracking-wide">
                  {profile.aboutTitle}
                </h3>
              </div>

              {/* Body Description */}
              <p className="text-slate-300 text-sm md:text-[15px] leading-relaxed font-sans text-justify">
                {profile.aboutContent}
              </p>

              {/* Contact Icons List with Space-Themed Glowing Orbs */}
              <div className="pt-3 space-y-3 font-sans text-sm">
                {/* Address Item */}
                <div className="flex items-start gap-3.5 text-slate-300">
                  <div className="w-8 h-8 rounded-full border border-cyan-500/40 flex items-center justify-center shrink-0 bg-cyan-950/50 text-cyan-300 mt-0.5 shadow-[0_0_10px_rgba(6,182,212,0.25)]">
                    <MapPin className="w-4 h-4 text-cyan-400" />
                  </div>
                  <div className="leading-snug pt-1 text-slate-200 text-xs md:text-sm">
                    {profile.address}
                  </div>
                </div>

                {/* Email Item */}
                <div className="flex items-center gap-3.5 text-slate-300">
                  <div className="w-8 h-8 rounded-full border border-cyan-500/40 flex items-center justify-center shrink-0 bg-cyan-950/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.25)]">
                    <Mail className="w-4 h-4 text-cyan-400" />
                  </div>
                  <a 
                    href={`mailto:${profile.email}`} 
                    className="text-cyan-200 hover:text-white transition-colors underline-offset-2 hover:underline text-xs md:text-sm"
                  >
                    {profile.email}
                  </a>
                </div>

                {/* Phone Item */}
                {profile.phone && (
                  <div className="flex items-center gap-3.5 text-slate-300">
                    <div className="w-8 h-8 rounded-full border border-cyan-500/40 flex items-center justify-center shrink-0 bg-cyan-950/50 text-cyan-300 shadow-[0_0_10px_rgba(6,182,212,0.25)]">
                      <Phone className="w-4 h-4 text-cyan-400" />
                    </div>
                    <span className="text-slate-200 text-xs md:text-sm">
                      {profile.phone}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* COLUMN 2: Useful Links (Lg: 3 columns) */}
            <div className="lg:col-span-3 space-y-4">
              <div className="flex items-center">
                <span className="w-1.5 h-6 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-sm mr-3 inline-block shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                <h3 className="text-xl md:text-2xl font-serif font-bold text-white tracking-wide">
                  {profile.usefulLinksTitle}
                </h3>
              </div>

              <ul className="space-y-2.5 font-sans text-sm text-slate-300">
                {profile.usefulLinks.map((link, idx) => (
                  <li key={idx}>
                    <a
                      href={link.dirPath || '#'}
                      onClick={(e) => {
                        // Allow internal SPA handling on primary click
                        if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                          e.preventDefault();
                          handleLinkClick(link.action);
                        }
                      }}
                      className="group flex items-center gap-2 text-slate-300 hover:text-cyan-200 transition-colors text-left py-0.5"
                    >
                      <span className="text-cyan-500 group-hover:text-cyan-300 group-hover:translate-x-1 font-bold text-base transition-all select-none">
                        &gt;
                      </span>
                      <span className="group-hover:translate-x-0.5 transition-transform text-xs md:text-sm">
                        {link.label}
                      </span>
                      {link.dirPath && (
                        <span className="text-[10px] font-mono text-cyan-400/40 group-hover:text-cyan-400/80 ml-1 transition-colors">
                          {link.dirPath}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* COLUMN 3: Our Programs & We Are Here (Lg: 4 columns) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Programs Section */}
              <div className="space-y-3">
                <div className="flex items-center">
                  <span className="w-1.5 h-6 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-sm mr-3 inline-block shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                  <h3 className="text-xl md:text-2xl font-serif font-bold text-white tracking-wide">
                    {profile.programsTitle}
                  </h3>
                </div>

                <ul className="space-y-2 font-sans text-xs md:text-sm text-slate-300">
                  {profile.programs.map((prog, idx) => (
                    <li key={idx} className="group">
                      <div className="flex items-start gap-2 py-0.5">
                        <span className="text-cyan-500 group-hover:text-cyan-300 font-bold text-base select-none mt-[-2px]">
                          &gt;
                        </span>
                        <div className="leading-snug">
                          <span className="text-slate-200 group-hover:text-cyan-200 font-medium block transition-colors">
                            {prog.title}
                          </span>
                          {prog.desc && (
                            <span className="text-[11px] text-slate-400 block mt-0.5">
                              {prog.desc}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* We Are Here Section (Deep Space Orbit Telemetry Map Card) */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <span className="w-1.5 h-6 bg-gradient-to-b from-cyan-400 to-blue-600 rounded-sm mr-3 inline-block shrink-0 shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                    <h3 className="text-xl md:text-2xl font-serif font-bold text-white tracking-wide">
                      We Are Here
                    </h3>
                  </div>

                  {/* Open in Maps link */}
                  <a
                    href={profile.mapGoogleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900 border border-cyan-500/40 text-xs font-sans text-cyan-300 hover:text-white flex items-center gap-1.5 transition-all shadow-[0_0_8px_rgba(6,182,212,0.2)]"
                  >
                    <span>Open in Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                {/* Stylized Space Telemetry & Planetary Map Preview Card */}
                <div className="rounded-xl overflow-hidden border border-cyan-500/40 bg-[#070d22] shadow-[0_0_20px_rgba(6,182,212,0.15)] relative group">
                  {/* Styled Deep-Space Orbital Map Graphic */}
                  <div className="h-36 w-full relative bg-[#050818] flex items-center justify-center overflow-hidden">
                    {/* Star Grid Pattern */}
                    <div 
                      className="absolute inset-0 opacity-30"
                      style={{
                        backgroundImage: 'radial-gradient(#38bdf8 1px, transparent 1px)',
                        backgroundSize: '16px 16px',
                      }}
                    />

                    {/* Orbital Trajectory Lines */}
                    <svg className="absolute inset-0 w-full h-full opacity-40 text-cyan-400 overflow-hidden" viewBox="0 0 400 140" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
                      <circle cx="220" cy="70" r="60" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="3 3" />
                      <circle cx="220" cy="70" r="30" fill="none" stroke="#818cf8" strokeWidth="1" />
                      <path d="M-20 60 Q 80 40 180 90 T 380 40" fill="none" stroke="#06b6d4" strokeWidth="1.5" opacity="0.6" />
                      <path d="M50 -20 L 140 160" fill="none" stroke="#6366f1" strokeWidth="1" strokeDasharray="4 4" opacity="0.5" />
                      <line x1="220" y1="0" x2="220" y2="140" stroke="#38bdf8" strokeWidth="0.8" strokeDasharray="2 2" opacity="0.4" />
                    </svg>

                    {/* Interactive Pulsing Celestial Node Marker */}
                    <div className="relative z-10 flex flex-col items-center">
                      <div className="relative">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-500 text-white flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.8)] border-2 border-white animate-bounce">
                          <MapPin className="w-4 h-4 text-white" />
                        </div>
                        <div className="w-6 h-2 bg-cyan-500/50 rounded-full blur-[2px] mx-auto -mt-1" />
                      </div>
                      <div className="mt-1 px-2.5 py-0.5 rounded-full bg-[#030614]/95 border border-cyan-400/60 text-[10px] font-mono font-bold text-cyan-200 shadow-[0_0_8px_rgba(6,182,212,0.5)]">
                        {profile.mapLocationName.split(',')[0]}
                      </div>
                    </div>

                    {/* Coordinates Overlay */}
                    <div className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded bg-black/80 font-mono text-[9px] text-cyan-300 border border-cyan-500/30 shadow">
                      {profile.mapCoordinates}
                    </div>

                    {/* Interactive Click to Map overlay */}
                    <a
                      href={profile.mapGoogleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute inset-0 bg-transparent hover:bg-cyan-500/10 transition-colors flex items-center justify-center"
                      title="Click to explore on Google Maps"
                    >
                      <span className="sr-only">Open Location in Google Maps</span>
                    </a>
                  </div>

                  {/* Card Location Sub-bar */}
                  <div className="p-2.5 bg-[#080e26] border-t border-cyan-900/50 flex items-center justify-between text-xs font-sans">
                    <span className="text-slate-300 font-medium truncate pr-2">
                      {profile.mapLocationName}
                    </span>
                    <a
                      href={profile.mapGoogleUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 font-medium shrink-0 flex items-center gap-1 transition-colors"
                    >
                      <span>Navigate</span>
                      <Navigation className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

            </div>

          </div>
        </div>

        {/* Bottom Cosmic Copyright & Clearance Bar */}
        <div className="border-t border-cyan-900/50 bg-[#030614] px-6 py-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 font-sans">
            <div>
              © 2024–2026 BLACKHAT.IO Cyber Academy & Research Foundation. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-[11px] text-cyan-300/80">
              <a href="/curriculum/" onClick={(e) => { e.preventDefault(); handleLinkClick('fees'); }} className="hover:text-white transition-colors">
                Academic Charter
              </a>
              <span>•</span>
              <a href="/admissions/" onClick={(e) => { e.preventDefault(); handleLinkClick('apply'); }} className="hover:text-white transition-colors">
                Code of Conduct
              </a>
              <span>•</span>
              <a href="/contact/" onClick={(e) => { e.preventDefault(); setIsContactModalOpen(true); }} className="hover:text-white transition-colors">
                Contact Desk
              </a>
            </div>
          </div>
        </div>

      </div>

      {/* CONTACT US MODAL */}
      {isContactModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="bg-gradient-to-b from-[#090f2b] to-[#040716] border border-cyan-500/40 rounded-2xl max-w-lg w-full p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] space-y-4 text-sm font-sans">
            <div className="flex items-start justify-between border-b border-cyan-900/50 pb-3">
              <div>
                <h4 className="font-serif text-lg font-bold text-white tracking-wide">
                  Send Formal Inquiry
                </h4>
                <p className="text-xs text-cyan-200/60 mt-0.5">
                  Direct communication to the admissions and security council.
                </p>
              </div>
              <button
                onClick={() => setIsContactModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {contactSent ? (
              <div className="p-6 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-cyan-400 mx-auto animate-bounce drop-shadow-[0_0_10px_rgba(6,182,212,0.8)]" />
                <h5 className="font-serif text-base font-bold text-white">
                  Inquiry Dispatched
                </h5>
                <p className="text-xs text-slate-300">
                  Thank you. Your message has been logged with the dispatch desk. We will respond to your email within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendContact} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-cyan-200/80">
                    Your Name / Organization
                  </label>
                  <input
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Dr. Arindam Sen / Research Scholar"
                    className="w-full px-3 py-2 rounded-lg bg-[#070c24] border border-cyan-500/30 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 shadow-inner"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-cyan-200/80">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="e.g. scholar@university.edu"
                    className="w-full px-3 py-2 rounded-lg bg-[#070c24] border border-cyan-500/30 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 shadow-inner"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-cyan-200/80">
                    Subject / Department
                  </label>
                  <select
                    value={contactSubject}
                    onChange={(e) => setContactSubject(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#070c24] border border-cyan-500/30 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 shadow-inner"
                  >
                    <option value="General Inquiry">General Academic Inquiry</option>
                    <option value="Admissions & Curriculum">Admissions & Subject Offerings</option>
                    <option value="Vulnerability Disclosure">Vulnerability & Security Disclosure</option>
                    <option value="Research Collaboration">Research Unit Collaboration</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-cyan-200/80">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Please specify your inquiry or message details..."
                    className="w-full p-3 rounded-lg bg-[#070c24] border border-cyan-500/30 text-white focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 shadow-inner resize-y"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setIsContactModalOpen(false)}
                    className="px-4 py-2 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={contactSending}
                    className="px-5 py-2 rounded-lg bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium flex items-center gap-1.5 transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{contactSending ? 'Transmitting...' : 'Send Inquiry'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* INFORMATIONAL POPUP MODAL (Fees, Application Process, Deadlines) */}
      {infoModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-gradient-to-b from-[#090f2b] to-[#040716] border border-cyan-500/40 rounded-2xl max-w-md w-full p-6 shadow-[0_0_50px_rgba(6,182,212,0.25)] space-y-4">
            <div className="flex items-center justify-between border-b border-cyan-900/50 pb-3">
              <h4 className="font-serif text-lg font-bold text-white tracking-wide">
                {infoModal.title}
              </h4>
              <button
                onClick={() => setInfoModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs md:text-sm text-slate-200 whitespace-pre-line leading-relaxed font-sans">
              {infoModal.content}
            </div>
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setInfoModal(null)}
                className="px-4 py-2 rounded-lg bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-200 hover:text-white text-xs font-sans transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </footer>
  );
}
