import React, { useState } from 'react';
import { ShieldAlert, ExternalLink, Filter, AlertTriangle, CheckCircle2, Flame, RefreshCw, Search } from 'lucide-react';

export interface ThreatAdvisory {
  cveId: string;
  title: string;
  cvss: number;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  affectedSystem: string;
  mitreTactic: string;
  mitreId: string;
  publishDate: string;
  status: 'ACTIVE WATCH' | 'PATCH DEPLOYED' | 'EXPLOIT IN WILD';
  vector: 'NETWORK' | 'AD / DOMAIN' | 'LOCAL KERNEL' | 'WEB EDGE';
  description: string;
}

export const REAL_THREAT_ADVISORIES: ThreatAdvisory[] = [
  {
    cveId: 'CVE-2024-6387',
    title: 'regreSSHion: OpenSSH Remote Code Execution in sshd',
    cvss: 9.8,
    severity: 'CRITICAL',
    affectedSystem: 'Linux glibc-based OpenSSH (sshd)',
    mitreTactic: 'Initial Access',
    mitreId: 'T1190',
    publishDate: '2024-07-01',
    status: 'EXPLOIT IN WILD',
    vector: 'NETWORK',
    description: 'Signal handler race condition in OpenSSH sshd process allowing unauthenticated remote root privilege execution.',
  },
  {
    cveId: 'CVE-2024-38077',
    title: 'Windows Remote Desktop Licensing Service RCE',
    cvss: 9.8,
    severity: 'CRITICAL',
    affectedSystem: 'Windows Server 2008 - 2022 (RDLsvc)',
    mitreTactic: 'Lateral Movement',
    mitreId: 'T1210',
    publishDate: '2024-07-09',
    status: 'ACTIVE WATCH',
    vector: 'NETWORK',
    description: 'Heap-based buffer overflow in Windows Remote Desktop Licensing service enabling unauthenticated arbitrary code execution.',
  },
  {
    cveId: 'CVE-2024-4577',
    title: 'PHP-CGI Argument Injection Remote Code Execution',
    cvss: 9.8,
    severity: 'CRITICAL',
    affectedSystem: 'PHP on Windows (CGI Mode)',
    mitreTactic: 'Execution',
    mitreId: 'T1059',
    publishDate: '2024-06-06',
    status: 'EXPLOIT IN WILD',
    vector: 'WEB EDGE',
    description: 'Best-fit encoding conversion bypass in Windows allows remote attackers to pass arbitrary query parameters into php.exe.',
  },
  {
    cveId: 'CVE-2024-21413',
    title: 'Microsoft Outlook Moniker Link Security Feature Bypass',
    cvss: 8.8,
    severity: 'HIGH',
    affectedSystem: 'Microsoft Outlook 365 / 2016-2019',
    mitreTactic: 'Credential Access',
    mitreId: 'T1187',
    publishDate: '2024-02-13',
    status: 'PATCH DEPLOYED',
    vector: 'NETWORK',
    description: 'Unchecked file:// moniker link parsing leaks NTLMv2 hashes and triggers remote execution without Protected View protection.',
  },
  {
    cveId: 'CVE-2024-30078',
    title: 'Windows Wi-Fi Driver Remote Code Execution Vulnerability',
    cvss: 8.8,
    severity: 'HIGH',
    affectedSystem: 'Windows 10 / 11 / Server Wireless Stack',
    mitreTactic: 'Initial Access',
    mitreId: 'T1200',
    publishDate: '2024-06-11',
    status: 'PATCH DEPLOYED',
    vector: 'LOCAL KERNEL',
    description: 'Network-adjacent vulnerability enabling an unauthenticated attacker to broadcast malicious packets to execute code via Wi-Fi.',
  },
];

export function ThreatIntelFeed() {
  const [filter, setFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCve, setSelectedCve] = useState<ThreatAdvisory | null>(null);

  const filtered = REAL_THREAT_ADVISORIES.filter(item => {
    const matchesFilter = filter === 'ALL' || item.severity === filter;
    const matchesSearch = 
      item.cveId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.affectedSystem.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.mitreTactic.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="panel p-5 relative overflow-hidden flex flex-col">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <Flame className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              Threat Intelligence & Zero-Day Radar
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
                NVD / MITRE SYNC
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Active weaponized CVE vectors, exploit mechanics, and MITRE ATT&CK tactics.
            </p>
          </div>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search CVE or tactic..."
              className="pl-8 pr-3 py-1 text-xs bg-slate-950/80 border border-white/10 rounded-md text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/50 w-44"
            />
          </div>

          <div className="flex bg-black/40 rounded p-0.5 border border-white/10 text-[10px]">
            {(['ALL', 'CRITICAL', 'HIGH'] as const).map(sev => (
              <button
                key={sev}
                onClick={() => setFilter(sev)}
                className={`px-2 py-0.5 rounded transition-colors ${
                  filter === sev ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Advisory Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(adv => {
          const isCritical = adv.severity === 'CRITICAL';
          return (
            <div
              key={adv.cveId}
              onClick={() => setSelectedCve(adv)}
              className="p-3.5 rounded-lg bg-slate-950/50 border border-white/10 hover:border-cyan-500/40 transition-all duration-200 cursor-pointer flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="font-mono text-xs font-bold text-cyan-300 group-hover:text-cyan-200 transition-colors">
                    {adv.cveId}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className={`text-[10px] font-mono font-bold px-1.5 py-0.2 rounded border ${
                      isCritical
                        ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                        : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                    }`}>
                      CVSS {adv.cvss}
                    </span>
                    <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                      adv.status === 'EXPLOIT IN WILD'
                        ? 'bg-red-950 text-red-400 border border-red-800'
                        : adv.status === 'ACTIVE WATCH'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800'
                        : 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                    }`}>
                      {adv.status}
                    </span>
                  </div>
                </div>

                <h4 className="text-xs font-semibold text-white leading-snug line-clamp-2 mb-2 group-hover:text-cyan-100">
                  {adv.title}
                </h4>

                <p className="text-[11px] text-slate-400 line-clamp-2 mb-3">
                  {adv.description}
                </p>
              </div>

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[10px] font-mono text-slate-400">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-400">
                    {adv.mitreId}
                  </span>
                  <span className="truncate max-w-[110px]">{adv.mitreTactic}</span>
                </div>
                <span className="text-slate-500">{adv.vector}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* CVE Inspection Modal */}
      {selectedCve && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel max-w-lg w-full p-5 border border-cyan-500/40 bg-slate-950 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between gap-3 mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-sm font-bold text-cyan-300">{selectedCve.cveId}</span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/20 text-rose-300 border border-rose-500/40">
                    CVSS {selectedCve.cvss} {selectedCve.severity}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white leading-snug">{selectedCve.title}</h3>
              </div>
              <button
                onClick={() => setSelectedCve(null)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 font-mono text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs font-mono text-slate-300 my-4">
              <div className="p-3 rounded bg-white/5 border border-white/10">
                <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1">Impact & Threat Mechanics</span>
                <p className="text-slate-200 text-xs leading-relaxed font-sans">{selectedCve.description}</p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[9px] uppercase">Target Stack</span>
                  <span className="text-white font-semibold truncate block">{selectedCve.affectedSystem}</span>
                </div>
                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[9px] uppercase">MITRE Technique</span>
                  <span className="text-cyan-400 font-semibold">{selectedCve.mitreId} - {selectedCve.mitreTactic}</span>
                </div>
                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[9px] uppercase">Attack Vector</span>
                  <span className="text-amber-400 font-semibold">{selectedCve.vector}</span>
                </div>
                <div className="p-2 rounded bg-black/40 border border-white/5">
                  <span className="text-slate-500 block text-[9px] uppercase">Current Status</span>
                  <span className="text-rose-400 font-semibold">{selectedCve.status}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10 font-mono text-xs">
              <a
                href={`https://nvd.nist.gov/vuln/detail/${selectedCve.cveId}`}
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 flex items-center gap-1.5 transition-colors"
              >
                <span>NVD BULLETIN</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <button
                onClick={() => setSelectedCve(null)}
                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
