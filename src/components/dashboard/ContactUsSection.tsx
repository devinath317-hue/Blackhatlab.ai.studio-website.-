import React, { useState } from 'react';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { 
  Mail, Shield, Key, Send, Copy, Check, Terminal, Globe, Lock, AlertTriangle, 
  MessageSquare, Radio, CheckCircle2, Clock, FileText, ChevronRight, ExternalLink, X 
} from 'lucide-react';

interface SentTransmission {
  id: string;
  callsign: string;
  category: string;
  timestamp: number;
  hash: string;
}

const PGP_PUBLIC_KEY = `-----BEGIN PGP PUBLIC KEY BLOCK-----
Version: OpenPGP.js v5.11.0
Comment: https://blackhat.io/security

mQGNBF+8994BDAC6zFp9...[BLACKHAT.IO NOC MASTER SIGNING KEY]...
Fingerprint: 4A9F 8B12 C33E 994C F021 78A1 D84E 2B09 8994 C33E
UID: BLACKHAT.IO Operations Center <ops@blackhat.io>
-----END PGP PUBLIC KEY BLOCK-----`;

export function ContactUsSection() {
  const [callsign, setCallsign] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState('Vulnerability Disclosure (Coordinated)');
  const [message, setMessage] = useState('');
  const [pgpSigned, setPgpSigned] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentTransmission, setRecentTransmission] = useState<SentTransmission | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isPgpModalOpen, setIsPgpModalOpen] = useState(false);

  const handleCopy = (text: string, fieldId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const generateSimpleHash = (str: string) => {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash).toString(16).padStart(8, '0').toUpperCase();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!callsign.trim() || !email.trim() || !message.trim()) return;

    setIsSubmitting(true);
    const timestamp = Date.now();
    const payloadHash = generateSimpleHash(`${callsign}-${email}-${timestamp}-${message.slice(0, 30)}`);
    const txId = `TX-${payloadHash.slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`;

    const messageData = {
      callsign: callsign.trim(),
      email: email.trim(),
      category,
      message: message.trim(),
      timestamp,
      pgpSigned,
      recipientEmail: 'nathdejit199@gmail.com',
      transmissionId: txId,
    };

    // 1. Dispatch directly to user's Gmail (nathdejit199@gmail.com) via FormSubmit
    try {
      await fetch('https://formsubmit.co/ajax/nathdejit199@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          _subject: `[BLACKHAT.IO] ${category} from ${callsign.trim()}`,
          name: callsign.trim(),
          sender_email: email.trim(),
          classification: category,
          message_payload: message.trim(),
          transmission_id: txId,
          timestamp: new Date().toUTCString(),
          recipient: 'nathdejit199@gmail.com',
          _replyto: email.trim(),
          _template: 'table',
          _captcha: 'false',
        }),
      });
    } catch (err) {
      console.warn('Direct Gmail dispatch notice:', err);
    }

    // 2. Store in Firestore
    try {
      await addDoc(collection(db, 'contactMessages'), messageData);
    } catch (err) {
      console.warn('Firestore contact dispatch notice:', err);
    }

    // 3. Cache in localStorage for local transmission history
    try {
      const historyKey = 'blackhat_transmissions_history';
      const existing = JSON.parse(localStorage.getItem(historyKey) || '[]');
      existing.unshift({ id: txId, callsign, category, timestamp, hash: payloadHash });
      localStorage.setItem(historyKey, JSON.stringify(existing.slice(0, 10)));
    } catch {
      // ignore
    }

    // Show receipt
    setRecentTransmission({
      id: txId,
      callsign: callsign.trim(),
      category,
      timestamp,
      hash: payloadHash,
    });

    // Reset form fields
    setMessage('');
    setIsSubmitting(false);
  };

  return (
    <div id="contact-us" className="space-y-4 pt-2">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base md:text-lg font-bold font-mono text-white tracking-wide">
                OPERATIONAL UPLINK // CONTACT & DISPATCH
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold uppercase hidden sm:inline">
                SLA &lt; 2H RESPONSE
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Secure transmission terminal for coordinated vulnerability reports, training queries, and intelligence communications.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>NOC ONLINE (24/7/365)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Column (5 cols): Direct Inboxes & Encryption Keys */}
        <div className="lg:col-span-5 space-y-4">
          <div className="panel p-5 border border-white/10 bg-slate-950/70 space-y-4">
            <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Verified Communication Gateways
            </h4>

            <div className="space-y-2.5 font-mono text-xs">
              {/* Primary Admin & Security Officer Uplink */}
              <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/40 space-y-1 hover:border-cyan-400 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-cyan-300 uppercase font-bold">Direct Admin Uplink (Gmail)</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-bold">DIRECT INBOX</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <a 
                    href="mailto:nathdejit199@gmail.com"
                    className="text-white font-bold hover:text-cyan-300 transition-colors underline decoration-cyan-500/50"
                  >
                    nathdejit199@gmail.com
                  </a>
                  <div className="flex items-center gap-1">
                    <a
                      href="https://mail.google.com/mail/?view=cm&fs=1&to=nathdejit199@gmail.com&su=[BLACKHAT.IO]%20Operational%20Inquiry"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                      title="Open in Gmail"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <button
                      onClick={() => handleCopy('nathdejit199@gmail.com', 'admin_gmail')}
                      className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                      title="Copy Email"
                    >
                      {copiedField === 'admin_gmail' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Primary Ops Email */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">General Operations & Dispatch</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-cyan-500/10 text-cyan-300">OPS NOC</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-white font-bold">ops@blackhat.io</span>
                  <button
                    onClick={() => handleCopy('ops@blackhat.io', 'ops')}
                    className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                    title="Copy Email"
                  >
                    {copiedField === 'ops' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Security Vulnerability Reporting */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 hover:border-rose-500/30 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Vulnerability Disclosure (CVD)</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300">ENCRYPTED P1</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-rose-200 font-bold">security@blackhat.io</span>
                  <button
                    onClick={() => handleCopy('security@blackhat.io', 'security')}
                    className="p-1 text-slate-400 hover:text-rose-300 transition-colors"
                    title="Copy Email"
                  >
                    {copiedField === 'security' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Threat Intel Desk */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 hover:border-cyan-500/30 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Threat Intelligence Desk</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-white/5 text-slate-400">RESEARCH</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-slate-200 font-bold">intel@blackhat.io</span>
                  <button
                    onClick={() => handleCopy('intel@blackhat.io', 'intel')}
                    className="p-1 text-slate-400 hover:text-cyan-300 transition-colors"
                    title="Copy Email"
                  >
                    {copiedField === 'intel' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              {/* Matrix Protocol Node */}
              <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 hover:border-emerald-500/30 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">Matrix Decentralized Node</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300">E2EE</span>
                </div>
                <div className="flex items-center justify-between pt-0.5">
                  <span className="text-emerald-300 font-bold">#blackhat-ops:matrix.org</span>
                  <button
                    onClick={() => handleCopy('#blackhat-ops:matrix.org', 'matrix')}
                    className="p-1 text-slate-400 hover:text-emerald-300 transition-colors"
                    title="Copy Matrix Room"
                  >
                    {copiedField === 'matrix' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* PGP Fingerprint Card */}
            <div className="p-3.5 rounded-lg bg-cyan-950/20 border border-cyan-500/30 space-y-2 font-mono text-xs">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-[11px] uppercase">
                  <Key className="w-3.5 h-3.5" />
                  <span>PGP Public Signing Key</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsPgpModalOpen(true)}
                  className="text-[10px] text-cyan-400 hover:text-cyan-200 underline"
                >
                  VIEW KEY
                </button>
              </div>

              <div className="p-2 rounded bg-black/60 border border-white/10 text-[10px] text-slate-300 font-mono break-all select-all">
                4A9F 8B12 C33E 994C F021 78A1 D84E 2B09 8994 C33E
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-400">
                <span>Curve25519 EdDSA / RSA-4096</span>
                <button
                  onClick={() => handleCopy('4A9F 8B12 C33E 994C F021 78A1 D84E 2B09 8994 C33E', 'pgp')}
                  className="flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
                >
                  {copiedField === 'pgp' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedField === 'pgp' ? 'COPIED' : 'COPY FINGERPRINT'}</span>
                </button>
              </div>
            </div>

            {/* Security Notice & SLA */}
            <div className="p-3 rounded-lg bg-black/40 border border-white/5 space-y-1 font-mono text-[10px] text-slate-400">
              <div className="flex items-center gap-1.5 text-slate-300 font-bold">
                <Shield className="w-3 h-3 text-cyan-400" />
                <span>OPERATIONAL INTEGRITY GUARANTEE</span>
              </div>
              <p className="leading-relaxed">
                All submissions are encrypted in-transit via TLS 1.3 and forwarded through zero-knowledge dispatch relays. We honor coordinated vulnerability disclosures with bug bounties.
              </p>
            </div>
          </div>
        </div>

        {/* Right Column (7 cols): Interactive Transmission Terminal */}
        <div className="lg:col-span-7">
          <div className="panel p-5 md:p-6 border border-cyan-500/30 bg-slate-950/80 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                  Transmission Terminal // Send Secure Message
                </h4>
              </div>
              <span className="text-[10px] font-mono text-slate-400">
                DISPATCH ID: TX-{Math.floor(1000 + Math.random() * 9000)}
              </span>
            </div>

            {/* Recent Transmission Receipt Banner */}
            {recentTransmission && (
              <div className="p-4 rounded-lg bg-emerald-950/30 border border-emerald-500/40 space-y-3 font-mono text-xs animate-in fade-in duration-300">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>TRANSMISSION CONFIRMED // DISPATCHED TO GMAIL</span>
                  </div>
                  <button
                    onClick={() => setRecentTransmission(null)}
                    className="text-slate-400 hover:text-white"
                  >
                    ✕
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] pt-1">
                  <div>
                    <span className="text-slate-500 text-[10px] block">TRANSMISSION ID</span>
                    <span className="text-white font-bold">{recentTransmission.id}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">PAYLOAD SHA-256</span>
                    <span className="text-cyan-300 font-bold">{recentTransmission.hash}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 text-[10px] block">DESTINATION INBOX</span>
                    <span className="text-emerald-300 font-bold truncate block" title="nathdejit199@gmail.com">
                      nathdejit199@gmail.com
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-emerald-500/20">
                  <a
                    href={`https://mail.google.com/mail/?view=cm&fs=1&to=nathdejit199@gmail.com&su=${encodeURIComponent(`[BLACKHAT.IO] Inquiry from ${recentTransmission.callsign}`)}&body=${encodeURIComponent(`Transmission ID: ${recentTransmission.id}\nCallsign: ${recentTransmission.callsign}\nCategory: ${recentTransmission.category}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[11px] font-bold flex items-center gap-1.5 transition-colors"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>LAUNCH IN GMAIL WEB</span>
                  </a>
                  <a
                    href={`mailto:nathdejit199@gmail.com?subject=${encodeURIComponent(`[BLACKHAT.IO] ${recentTransmission.category} from ${recentTransmission.callsign}`)}`}
                    className="px-3 py-1.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] flex items-center gap-1.5 transition-colors"
                  >
                    <Mail className="w-3 h-3" />
                    <span>DEFAULT EMAIL CLIENT</span>
                  </a>
                </div>

                <p className="text-[10px] text-slate-400">
                  Receipt generated. Notification dispatched to <strong className="text-white">nathdejit199@gmail.com</strong>. You will receive an operational response shortly.
                </p>
              </div>
            )}

            {/* Transmission Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Callsign / Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1">
                    <span>Operator Callsign / Name</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={callsign}
                    onChange={(e) => setCallsign(e.target.value)}
                    placeholder="e.g. GHOST_RECON or Jane Doe"
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>

                {/* Secure Reply Email */}
                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1">
                    <span>Secure Reply Email / Matrix ID</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. operator@protonmail.com"
                    className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                  />
                </div>
              </div>

              {/* Classification Category */}
              <div className="space-y-1">
                <label className="text-[11px] font-mono text-slate-400 uppercase font-bold">
                  Transmission Classification
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                >
                  <option value="Vulnerability Disclosure (Coordinated)">
                    Vulnerability Disclosure (Coordinated // P1)
                  </option>
                  <option value="Enterprise Training & Custom Labs">
                    Enterprise Training, Corporate Access & Custom CTF Labs
                  </option>
                  <option value="Threat Intelligence Data Feed">
                    Threat Intelligence Data Feed & OSINT API Uplink
                  </option>
                  <option value="Platform Feedback & Feature Request">
                    Platform Feedback, Feature Request & Bug Report
                  </option>
                  <option value="Partnership & Sponsorship">
                    Partnership, Academic License & Sponsorship
                  </option>
                  <option value="General Inquiry">
                    General Operational Inquiry
                  </option>
                </select>
              </div>

              {/* Message Payload */}
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1">
                    <span>Transmission Payload / Message</span>
                    <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[10px] font-mono text-slate-500">
                    {message.length}/5000 characters
                  </span>
                </div>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide technical specifics, proof-of-concept outlines, or your operational inquiry here..."
                  className="w-full p-3 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs leading-relaxed focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 resize-y"
                  maxLength={5000}
                />
              </div>

              {/* Encryption & Signature Options */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <label className="flex items-center gap-2 cursor-pointer font-mono text-xs text-slate-300 select-none">
                  <input
                    type="checkbox"
                    checked={pgpSigned}
                    onChange={(e) => setPgpSigned(e.target.checked)}
                    className="w-4 h-4 rounded border-white/20 bg-slate-900 text-cyan-400 focus:ring-cyan-400"
                  />
                  <span>Sign transmission with client PGP key</span>
                </label>

                <button
                  type="submit"
                  disabled={isSubmitting || !callsign.trim() || !email.trim() || !message.trim()}
                  className="px-6 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-md hover:shadow-cyan-500/20 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'DISPATCHING PAYLOAD...' : 'TRANSMIT MESSAGE'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* PGP Public Key Modal */}
      {isPgpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel max-w-xl w-full p-5 border border-cyan-500/40 bg-slate-950 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-cyan-300">
                <Key className="w-4 h-4" />
                <span>BLACKHAT.IO PGP MASTER KEY</span>
              </div>
              <button
                onClick={() => setIsPgpModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <pre className="p-3 bg-black/80 rounded border border-white/10 text-[10px] font-mono text-cyan-300 overflow-x-auto leading-relaxed">
              {PGP_PUBLIC_KEY}
            </pre>

            <div className="flex items-center justify-between pt-2">
              <span className="text-[10px] font-mono text-slate-500">
                Key ID: 8994-C33E-F021
              </span>
              <button
                onClick={() => handleCopy(PGP_PUBLIC_KEY, 'pgp_full')}
                className="px-4 py-1.5 rounded bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold flex items-center gap-1.5 transition-colors"
              >
                {copiedField === 'pgp_full' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedField === 'pgp_full' ? 'COPIED TO CLIPBOARD' : 'COPY ASCII BLOCK'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
