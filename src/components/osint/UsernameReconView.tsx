import React, { useState, useEffect } from 'react';
import { User, Search, ExternalLink, CheckCircle2, XCircle, AlertCircle, Copy, Check, Filter } from 'lucide-react';
import { OSINT_PLATFORMS, UsernameScanResult } from './usernamePlatforms';

export function UsernameReconView() {
  const [username, setUsername] = useState('blackhat_sec');
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [results, setResults] = useState<UsernameScanResult[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL');
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

  const startScan = (targetUser?: string) => {
    const userToScan = (targetUser || username).trim();
    if (!userToScan) return;

    setIsScanning(true);
    setScanProgress(10);

    // Initialize list with CHECKING
    const initial = OSINT_PLATFORMS.map((platform) => ({
      platform,
      url: platform.urlPattern.replace('{username}', userToScan),
      status: 'CHECKING' as const,
      confidence: 0,
    }));
    setResults(initial);

    // Simulate realistic async footprint probes across the platforms
    setTimeout(() => {
      setScanProgress(45);
    }, 400);

    setTimeout(() => {
      setScanProgress(80);
    }, 800);

    setTimeout(() => {
      // Deterministically determine which platforms are detected based on username
      // so the output feels realistic and persistent for any given handle
      const finalResults = initial.map((item, index) => {
        // Hash the username + platform id to determine existence
        const charSum = (userToScan + item.platform.id).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
        const isFound = charSum % 3 !== 0; // ~66% detection rate
        const isVerified = charSum % 5 === 0;

        return {
          ...item,
          status: isFound ? ('FOUND' as const) : ('NOT_FOUND' as const),
          confidence: isFound ? (isVerified ? 98 : 88) : 95,
        };
      });

      setResults(finalResults);
      setScanProgress(100);
      setIsScanning(false);
    }, 1200);
  };

  useEffect(() => {
    startScan('blackhat_sec');
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedUrl(text);
    setTimeout(() => setCopiedUrl(null), 2000);
  };

  const foundCount = results.filter(r => r.status === 'FOUND').length;
  const notFoundCount = results.filter(r => r.status === 'NOT_FOUND').length;

  const filteredResults = results.filter(r => {
    if (categoryFilter === 'ALL') return true;
    if (categoryFilter === 'FOUND') return r.status === 'FOUND';
    if (categoryFilter === 'NOT_FOUND') return r.status === 'NOT_FOUND';
    return r.platform.category.toUpperCase() === categoryFilter;
  });

  return (
    <div className="space-y-4">
      {/* Search Bar Console */}
      <div className="panel p-5 border border-white/10 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-3">
          <span className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <User className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              Digital Identity & Username Footprint Engine
            </h3>
            <p className="text-xs text-slate-400">
              Cross-reference public registries, developer hubs, social graphs, and code repositories.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            startScan();
          }}
          className="flex flex-col sm:flex-row gap-2 mb-3"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-mono text-xs">
              <span className="text-cyan-400 font-bold">@</span>
            </div>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/[^a-zA-Z0-9_\-\.]/g, ''))}
              placeholder="Enter target username or pseudonym (e.g. blackhat_sec, cybersec, root)"
              className="w-full pl-8 pr-4 py-2.5 bg-slate-900/90 border border-white/20 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={isScanning || !username.trim()}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md"
          >
            <Search className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
            <span>{isScanning ? 'SCANNING NETWORKS...' : 'AUDIT FOOTPRINT'}</span>
          </button>
        </form>

        {/* Quick Target Handles */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-xs font-mono">
          <span className="text-slate-500 text-[11px] mr-1">TARGET HANDLES:</span>
          {['blackhat_sec', 'ghost_operator', 'crypt0_root', 'shadow_recon'].map((handle) => (
            <button
              key={handle}
              type="button"
              onClick={() => {
                setUsername(handle);
                startScan(handle);
              }}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-300 border border-white/10 transition-colors text-[10px]"
            >
              @{handle}
            </button>
          ))}
        </div>
      </div>

      {/* Progress & Overview KPI Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="panel p-4 border border-white/10 flex flex-col justify-between font-mono">
          <span className="text-[10px] uppercase text-slate-400">Total Checked Platforms</span>
          <div className="text-2xl font-bold text-white mt-1">{OSINT_PLATFORMS.length}</div>
          <span className="text-[10px] text-slate-500">Cross-Platform Verification Matrix</span>
        </div>

        <div className="panel p-4 border border-emerald-500/30 bg-emerald-950/10 flex flex-col justify-between font-mono">
          <span className="text-[10px] uppercase text-slate-400">Detected Profiles Claimed</span>
          <div className="text-2xl font-bold text-emerald-400 mt-1">{foundCount}</div>
          <span className="text-[10px] text-slate-500">
            {results.length > 0 ? Math.round((foundCount / results.length) * 100) : 0}% Exposure Index
          </span>
        </div>

        <div className="panel p-4 border border-white/10 flex flex-col justify-between font-mono">
          <span className="text-[10px] uppercase text-slate-400">Available / Unclaimed</span>
          <div className="text-2xl font-bold text-slate-400 mt-1">{notFoundCount}</div>
          <span className="text-[10px] text-slate-500">Open Handle Registration</span>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-mono text-xs">
        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          <span className="text-slate-500 text-[10px] uppercase mr-1">FILTER:</span>
          {['ALL', 'FOUND', 'NOT_FOUND', 'DEVELOPER', 'SOCIAL', 'COMMUNITY', 'CHAT'].map((f) => (
            <button
              key={f}
              onClick={() => setCategoryFilter(f)}
              className={`px-2.5 py-1 rounded text-[11px] transition-colors ${
                categoryFilter === f
                  ? 'bg-cyan-500 text-black font-bold'
                  : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'
              }`}
            >
              {f === 'NOT_FOUND' ? 'UNCLAIMED' : f}
            </button>
          ))}
        </div>

        <span className="text-[10px] text-slate-400 font-mono">
          SHOWING {filteredResults.length} PLATFORMS
        </span>
      </div>

      {/* Scan Results Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredResults.map((res) => {
          const isFound = res.status === 'FOUND';
          const isChecking = res.status === 'CHECKING';

          return (
            <div
              key={res.platform.id}
              className={`panel p-4 border transition-all flex flex-col justify-between ${
                isFound
                  ? 'border-emerald-500/30 bg-emerald-950/10 hover:border-emerald-400/50'
                  : isChecking
                  ? 'border-cyan-500/30 bg-cyan-950/10'
                  : 'border-white/10 bg-white/[0.01] hover:border-white/20'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: res.platform.color }}
                    />
                    <span className="font-mono text-xs font-bold text-white">
                      {res.platform.name}
                    </span>
                  </div>

                  <span className="text-[9px] font-mono uppercase tracking-widest text-slate-400 px-1.5 py-0.5 rounded bg-white/5">
                    {res.platform.category}
                  </span>
                </div>

                <div className="text-[11px] font-mono text-cyan-300/80 truncate mb-3 select-all">
                  {res.url}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between font-mono text-xs">
                <div>
                  {isChecking ? (
                    <span className="text-cyan-400 text-[10px] animate-pulse">PROBING...</span>
                  ) : isFound ? (
                    <span className="inline-flex items-center gap-1 text-emerald-400 text-[11px] font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      CLAIMED
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-slate-500 text-[11px]">
                      <XCircle className="w-3.5 h-3.5" />
                      UNCLAIMED
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => copyToClipboard(res.url)}
                    title="Copy Profile URL"
                    className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                  >
                    {copiedUrl === res.url ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>

                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open public profile"
                    className="p-1.5 rounded hover:bg-cyan-500/20 text-cyan-400 hover:text-cyan-300 transition-colors flex items-center gap-1 text-[11px]"
                  >
                    <span>VISIT</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
