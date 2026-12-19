import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Play, Pause, Trash2, Filter, Copy, Check, Search, Shield } from 'lucide-react';

interface SyslogEntry {
  id: string;
  time: string;
  level: 'CRIT' | 'WARN' | 'INFO' | 'PASS';
  source: string;
  message: string;
}

interface LiveSyslogStreamProps {
  onOpenFirewall?: () => void;
}

const SAMPLE_LOG_POOL: Omit<SyslogEntry, 'id' | 'time'>[] = [
  { level: 'CRIT', source: 'SURICATA', message: 'ET EXPLOIT Possible Log4j JNDI Lookup attempt in User-Agent header from 194.26.29.112:38902' },
  { level: 'WARN', source: 'WAF-EDGE', message: 'Blocked SQLi pattern detected in query param ?id=1\' OR \'1\'=\'1 from 45.154.255.8' },
  { level: 'INFO', source: 'WIREGUARD', message: 'ChaCha20-Poly1305 handoff re-keyed with peer node [Zurich-CH-04] (latency 24ms)' },
  { level: 'PASS', source: 'AUTH-GATE', message: 'Ed25519 public key handshake authorized for root operator session [token: 0x9f2a]' },
  { level: 'WARN', source: 'HONEYPOT', message: 'Telnet port 23 scan hit by automated Mirai variant probe (185.220.101.5:4192)' },
  { level: 'CRIT', source: 'IDS-KERNEL', message: 'Dirty Pipe privilege escalation attempt blocked by eBPF LSM guard' },
  { level: 'INFO', source: 'DNS-CRYPT', message: 'Resolved doh.cloudflare.com via TLS 1.3 encrypted DNS channel (8ms)' },
  { level: 'WARN', source: 'PORT-SCAN', message: 'SYN stealth scan detected on ports 21, 22, 80, 443, 8080 from 103.102.253.12' },
  { level: 'INFO', source: 'CERT-BOT', message: 'Strict-Transport-Security preload cache validated for domain edge certificate' },
  { level: 'CRIT', source: 'DEFENSE-0', message: 'Zero-day heap overflow probe on RDLsvc port 3389 intercepted and quarantined' },
];

export function LiveSyslogStream({ onOpenFirewall }: LiveSyslogStreamProps) {
  const [logs, setLogs] = useState<SyslogEntry[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'CRIT' | 'WARN' | 'INFO' | 'PASS'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initialize with several entries
  useEffect(() => {
    const now = new Date();
    const initial: SyslogEntry[] = SAMPLE_LOG_POOL.slice(0, 6).map((item, idx) => {
      const t = new Date(now.getTime() - (6 - idx) * 2500);
      return {
        id: `log-${Date.now()}-${idx}`,
        time: t.toTimeString().split(' ')[0],
        ...item,
      };
    });
    setLogs(initial);
  }, []);

  // Stream new logs periodically
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      const template = SAMPLE_LOG_POOL[Math.floor(Math.random() * SAMPLE_LOG_POOL.length)];
      const now = new Date();
      const newEntry: SyslogEntry = {
        id: `log-${Date.now()}-${Math.random()}`,
        time: now.toTimeString().split(' ')[0],
        ...template,
      };

      setLogs(prev => [...prev.slice(-40), newEntry]);
    }, 2800);

    return () => clearInterval(interval);
  }, [isPaused]);

  // Auto-scroll to bottom on new log if near bottom
  useEffect(() => {
    if (!isPaused && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, isPaused]);

  const filteredLogs = logs.filter(l => {
    const matchesLevel = filter === 'ALL' || l.level === filter;
    const matchesSearch = searchQuery === '' ||
      l.message.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.source.toLowerCase().includes(searchQuery.toLowerCase()) ||
      l.level.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesLevel && matchesSearch;
  });

  const handleCopyLogs = () => {
    const text = filteredLogs.map(l => `[${l.time}] [${l.level}] [${l.source}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  return (
    <div className="panel hud-corner p-5 relative overflow-hidden flex flex-col h-[340px]">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Terminal className="w-4 h-4" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
                Real-Time Security Event Stream
                <span className={`w-2 h-2 rounded-full ${isPaused ? 'bg-amber-400' : 'bg-emerald-400 animate-ping'}`} />
              </h3>
              {onOpenFirewall && (
                <button
                  onClick={onOpenFirewall}
                  className="px-2 py-0.5 rounded bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-mono text-[10px] font-bold flex items-center gap-1 transition-all"
                  title="Open Firewall Packet Filter Lab"
                >
                  <Shield className="w-3 h-3 text-emerald-400" />
                  <span>FIREWALL RULES</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-slate-400">Intercepted telemetry, IDS alert triggers, and firewall drop logs.</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          {/* Quick Search */}
          <div className="relative">
            <Search className="w-3 h-3 absolute left-2 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter log text..."
              className="pl-6 pr-2 py-0.5 text-[11px] bg-slate-950/80 border border-white/10 rounded text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/40 w-32"
            />
          </div>

          {/* Level Filters */}
          <div className="flex bg-black/40 rounded p-0.5 border border-white/10 text-[10px]">
            {(['ALL', 'CRIT', 'WARN', 'INFO', 'PASS'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-1.5 py-0.5 rounded transition-colors ${
                  filter === f ? 'bg-cyan-500/20 text-cyan-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <button
            onClick={() => setIsPaused(!isPaused)}
            title={isPaused ? 'Resume live stream' : 'Pause live stream'}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10"
          >
            {isPaused ? <Play className="w-3 h-3 text-emerald-400" /> : <Pause className="w-3 h-3 text-amber-400" />}
          </button>

          <button
            onClick={handleCopyLogs}
            title="Copy logs to clipboard"
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10"
          >
            {isCopied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
          </button>

          <button
            onClick={() => setLogs([])}
            title="Clear buffer"
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-400 hover:text-rose-400 border border-white/10"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Terminal View Container */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto overflow-x-hidden bg-slate-950/90 rounded-lg p-3 border border-white/10 font-mono text-xs space-y-1.5 select-text"
      >
        {filteredLogs.length === 0 ? (
          <div className="text-center text-slate-600 py-12 text-xs">NO EVENT LOGS MATCHING CRITERIA</div>
        ) : (
          filteredLogs.map((log) => {
            const levelBadge = {
              CRIT: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
              WARN: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
              INFO: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40',
              PASS: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
            }[log.level];

            return (
              <div key={log.id} className="flex items-start gap-2 leading-relaxed hover:bg-white/[0.03] p-1 rounded transition-colors min-w-0">
                <span className="text-slate-500 text-[10px] shrink-0 font-normal">{log.time}</span>
                <span className={`text-[9px] px-1.5 py-0.2 rounded border shrink-0 font-bold ${levelBadge}`}>
                  {log.level}
                </span>
                <span className="text-cyan-400 text-[10px] shrink-0 font-semibold">[{log.source}]</span>
                <span className="text-slate-200 text-[11px] break-words min-w-0 flex-1">{log.message}</span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
