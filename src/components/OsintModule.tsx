import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { Fingerprint, Phone, UserCheck, FileText, Shield, Eye, Download, Info } from 'lucide-react';
import { PhoneReconView } from './osint/PhoneReconView';
import { UsernameReconView } from './osint/UsernameReconView';

interface OsintModuleProps {
  user: User | null;
}

export function OsintModule({ user }: OsintModuleProps) {
  const [activeTab, setActiveTab] = useState<'phone' | 'username' | 'guidelines'>('phone');

  return (
    <div className="p-3 md:p-5 space-y-4 animate-in fade-in duration-500">
      {/* Module Header */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Fingerprint className="w-5 h-5" />
            </span>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white font-mono">
              <span className="text-[var(--color-neon-cyan)]">Module:</span> OSINT Reconnaissance
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Open-Source Intelligence analysis framework for telecom routing, SIM carrier identification, and digital identity footprint auditing.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 p-1 rounded-lg bg-black/40 border border-white/10 shrink-0 font-mono text-xs">
          <button
            onClick={() => setActiveTab('phone')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-all ${
              activeTab === 'phone'
                ? 'bg-cyan-500 text-black font-bold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Phone className="w-4 h-4" />
            <span>SIM & TELECOM</span>
          </button>

          <button
            onClick={() => setActiveTab('username')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-all ${
              activeTab === 'username'
                ? 'bg-cyan-500 text-black font-bold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <UserCheck className="w-4 h-4" />
            <span>USERNAME AUDIT</span>
          </button>

          <button
            onClick={() => setActiveTab('guidelines')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-md transition-all ${
              activeTab === 'guidelines'
                ? 'bg-cyan-500 text-black font-bold shadow-sm'
                : 'text-slate-300 hover:text-white hover:bg-white/5'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>OPSEC FRAMEWORK</span>
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      {activeTab === 'phone' && <PhoneReconView />}
      {activeTab === 'username' && <UsernameReconView />}
      {activeTab === 'guidelines' && (
        <div className="panel p-6 border border-white/10 space-y-6 font-mono text-xs">
          <div className="flex items-center gap-3 pb-4 border-b border-white/10">
            <span className="p-2 rounded bg-amber-500/10 border border-amber-500/30 text-amber-400">
              <Shield className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-base font-bold text-white uppercase tracking-wider">
                Ethical OSINT & Telecom Reconnaissance Architecture
              </h3>
              <p className="text-slate-400">Operational security protocols and passive intelligence methodologies.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-black/40 border border-white/5 space-y-2">
              <h4 className="text-cyan-400 font-bold uppercase flex items-center gap-1.5">
                <Info className="w-4 h-4" />
                1. ITU E.164 Dial Plan & MCC/MNC Resolution
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Cellular number resolution operates by dissecting canonical international prefixes against national telecom allocation databases (ITU-T E.164, Mobile Country Codes, and Mobile Network Codes). This enables identification of carrier operators (e.g. Jio, Airtel, AT&T, EE) and telecom circles without intrusive subscriber querying.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-black/40 border border-white/5 space-y-2">
              <h4 className="text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                <Shield className="w-4 h-4" />
                2. Cross-Platform Handle Enumeration
              </h4>
              <p className="text-slate-300 leading-relaxed">
                Username footprinting interrogates public endpoint schemas across code repositories, forums, and social networks to determine pseudonym re-use. Operators utilize this to evaluate digital exposure, prevent impersonation, and tighten personal privacy.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-black/40 border border-white/5 space-y-2">
              <h4 className="text-[var(--color-neon-magenta)] font-bold uppercase flex items-center gap-1.5">
                <Eye className="w-4 h-4" />
                3. SIM Swap & 2FA Hardening
              </h4>
              <p className="text-slate-300 leading-relaxed">
                SMS-based two-factor authentication is susceptible to SIM swaps and SS7 interception. Security practitioners recommend migrating high-value accounts from SMS OTP to hardware security keys (FIDO2 / YubiKey) or time-based one-time password (TOTP) authenticators.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-black/40 border border-white/5 space-y-2">
              <h4 className="text-amber-400 font-bold uppercase flex items-center gap-1.5">
                <FileText className="w-4 h-4" />
                4. Compliance & Privacy Boundaries
              </h4>
              <p className="text-slate-300 leading-relaxed">
                All intelligence routines executed within this module are strictly passive and non-invasive. No private cellular subscriber registers, location tracking taps, or unauthorized databases are accessed.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
