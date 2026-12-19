import React, { useState, useEffect } from 'react';
import { Globe, Radio, ShieldAlert, Zap, Filter, Activity, Server, Layers } from 'lucide-react';
import { CyberGlobe3D } from './CyberGlobe3D';

interface CityNode {
  id: string;
  name: string;
  x: number; // 0 to 1000 SVG coordinates
  y: number; // 0 to 500 SVG coordinates
  region: string;
  status: 'ONLINE' | 'INTERCEPTING' | 'ELEVATED';
  packetsFiltered: number;
}

interface AttackEvent {
  id: number;
  from: CityNode;
  to: CityNode;
  type: string;
  category: 'DDOS' | 'ZERODAY' | 'BRUTEFORCE' | 'WEB' | 'BGP';
  protocol: string;
  color: string;
}

const CITIES: CityNode[] = [
  { id: 'sfo', name: 'San Francisco', x: 180, y: 190, region: 'US-WEST', status: 'INTERCEPTING', packetsFiltered: 41200 },
  { id: 'nyc', name: 'New York', x: 280, y: 180, region: 'US-EAST', status: 'ONLINE', packetsFiltered: 29800 },
  { id: 'lon', name: 'London', x: 490, y: 140, region: 'EU-WEST', status: 'ONLINE', packetsFiltered: 54100 },
  { id: 'fra', name: 'Frankfurt', x: 520, y: 150, region: 'EU-CENTRAL', status: 'ELEVATED', packetsFiltered: 88400 },
  { id: 'tok', name: 'Tokyo', x: 860, y: 200, region: 'AP-NORTHEAST', status: 'INTERCEPTING', packetsFiltered: 62300 },
  { id: 'sin', name: 'Singapore', x: 770, y: 310, region: 'AP-SOUTHEAST', status: 'ONLINE', packetsFiltered: 38900 },
  { id: 'syd', name: 'Sydney', x: 910, y: 400, region: 'AP-OCEANIA', status: 'ONLINE', packetsFiltered: 18400 },
  { id: 'sao', name: 'São Paulo', x: 360, y: 380, region: 'SA-EAST', status: 'ONLINE', packetsFiltered: 14200 },
];

const ATTACK_TYPES: Omit<AttackEvent, 'id' | 'from' | 'to'>[] = [
  { type: 'DDoS SYN Flood (420 Gbps)', category: 'DDOS', protocol: 'TCP/SYN', color: '#f43f5e' },
  { type: 'Zero-Day RCE Exploit', category: 'ZERODAY', protocol: 'HTTPS/443', color: '#bc13fe' },
  { type: 'SSH Distributed Bruteforce', category: 'BRUTEFORCE', protocol: 'SSH/22', color: '#00f3ff' },
  { type: 'SQLi Filter Evasion', category: 'WEB', protocol: 'HTTP/8080', color: '#fbbf24' },
  { type: 'BGP Hijack & Route Leak', category: 'BGP', protocol: 'BGP/179', color: '#38bdf8' },
];

export function CyberAttackMap() {
  const [projectionMode, setProjectionMode] = useState<'3D' | '2D'>('3D');
  const [activeAttacks, setActiveAttacks] = useState<AttackEvent[]>([]);
  const [totalIntercepted, setTotalIntercepted] = useState(142850);
  const [latestEvent, setLatestEvent] = useState<AttackEvent | null>(null);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [selectedCity, setSelectedCity] = useState<CityNode | null>(null);

  useEffect(() => {
    // Generate initial attacks
    const initial: AttackEvent[] = [
      {
        id: Date.now() - 1000,
        from: CITIES[3], // Frankfurt
        to: CITIES[4],   // Tokyo
        ...ATTACK_TYPES[0],
      },
      {
        id: Date.now() - 500,
        from: CITIES[0], // SFO
        to: CITIES[2],   // London
        ...ATTACK_TYPES[1],
      },
    ];
    setActiveAttacks(initial);
    setLatestEvent(initial[0]);

    // Interval to push realistic attack bursts
    const interval = setInterval(() => {
      const fromIdx = Math.floor(Math.random() * CITIES.length);
      let toIdx = Math.floor(Math.random() * CITIES.length);
      while (toIdx === fromIdx) {
        toIdx = Math.floor(Math.random() * CITIES.length);
      }
      const typeObj = ATTACK_TYPES[Math.floor(Math.random() * ATTACK_TYPES.length)];

      const newAttack: AttackEvent = {
        id: Date.now(),
        from: CITIES[fromIdx],
        to: CITIES[toIdx],
        ...typeObj,
      };

      setLatestEvent(newAttack);
      setTotalIntercepted(prev => prev + Math.floor(Math.random() * 8) + 1);

      setActiveAttacks(prev => {
        const next = [...prev.slice(-5), newAttack];
        return next;
      });
    }, 2600);

    return () => clearInterval(interval);
  }, []);

  const displayedAttacks = filterCategory === 'ALL'
    ? activeAttacks
    : activeAttacks.filter(a => a.category === filterCategory);

  return (
    <div className="panel hud-corner p-5 relative overflow-hidden">
      {/* Header with High-Tech SOC HUD */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400">
            <Globe className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              Global Cyber Threat Vectors & Planetary Radar
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400 text-[10px] font-bold animate-pulse">
                <Radio className="w-2.5 h-2.5" /> LIVE INTERCEPT
              </span>
            </h3>
            <p className="text-[11px] text-slate-400">
              Distributed edge sensor telemetry, automated packet mitigation, and real-time transit trajectory.
            </p>
          </div>
        </div>

        {/* Global Telemetry Metrics & Projection Switcher */}
        <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
          <div className="flex items-center p-0.5 rounded-lg bg-black/60 border border-white/10 font-mono text-[11px]">
            <button
              onClick={() => setProjectionMode('3D')}
              className={`px-3 py-1.5 rounded font-bold transition-all flex items-center gap-1.5 ${
                projectionMode === '3D'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              <span>3D HOLOGRAPHIC</span>
            </button>
            <button
              onClick={() => setProjectionMode('2D')}
              className={`px-3 py-1.5 rounded font-bold transition-all flex items-center gap-1.5 ${
                projectionMode === '2D'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-slate-400" />
              <span>2D TACTICAL</span>
            </button>
          </div>

          <div className="p-2 px-3 rounded bg-black/40 border border-white/5 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 uppercase">Throughput</span>
            <span className="text-cyan-400 font-bold">428 Gbps</span>
          </div>

          <div className="p-2 px-3 rounded bg-black/40 border border-white/5 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 uppercase">Mitigation Rate</span>
            <span className="text-emerald-400 font-bold">99.98%</span>
          </div>

          <div className="p-2 px-3 rounded bg-black/40 border border-white/5 flex items-center gap-2">
            <span className="text-[10px] text-slate-500 uppercase">Intercepts</span>
            <span className="text-white font-bold">{totalIntercepted.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {projectionMode === '3D' ? (
        <CyberGlobe3D />
      ) : (
        <>
          {/* Filter Chips Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3 text-xs font-mono">
            <div className="flex items-center gap-1.5">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <span className="text-[10px] text-slate-500 uppercase">Vector Filter:</span>
              {(['ALL', 'DDOS', 'ZERODAY', 'BRUTEFORCE', 'WEB'] as const).map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`px-2 py-0.5 rounded text-[10px] transition-colors ${
                    filterCategory === cat
                      ? 'bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-white border border-white/5'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {selectedCity && (
              <div className="flex items-center gap-2 text-[11px] text-cyan-300 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/30">
                <span>Node: <strong>{selectedCity.name}</strong> ({selectedCity.region})</span>
                <span className="text-slate-400">| Packets: {selectedCity.packetsFiltered.toLocaleString()}</span>
                <button
                  onClick={() => setSelectedCity(null)}
                  className="text-slate-400 hover:text-white ml-1"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* SVG Map Container */}
          <div className="relative w-full aspect-[2/1] max-h-[300px] bg-slate-950/70 rounded-lg border border-white/10 overflow-hidden">
            {/* Ambient Grid overlay */}
            <div 
              className="absolute inset-0 pointer-events-none opacity-25"
              style={{
            backgroundImage: 'radial-gradient(circle, rgba(0,243,255,0.4) 1px, transparent 1px)',
            backgroundSize: '24px 24px'
          }}
        />

        <svg viewBox="0 0 1000 500" className="w-full h-full">
          <defs>
            <filter id="glow-vector" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* World Continents Geometry */}
          <g fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.12)" strokeWidth="0.8">
            {/* North America */}
            <path d="M 120 90 Q 200 60, 320 100 Q 360 140, 310 210 Q 240 240, 200 230 Q 150 200, 110 140 Z" />
            {/* South America */}
            <path d="M 300 270 Q 380 290, 390 350 Q 370 450, 330 460 Q 300 420, 280 340 Z" />
            {/* Europe */}
            <path d="M 470 100 Q 570 90, 580 160 Q 520 200, 480 180 Q 450 140, 470 100 Z" />
            {/* Africa */}
            <path d="M 480 200 Q 580 210, 590 300 Q 550 400, 500 420 Q 450 340, 460 250 Z" />
            {/* Asia */}
            <path d="M 590 80 Q 820 60, 880 140 Q 890 240, 770 270 Q 650 250, 600 170 Z" />
            {/* Australia */}
            <path d="M 820 340 Q 940 330, 930 420 Q 850 440, 810 390 Z" />
          </g>

          {/* City Nodes */}
          {CITIES.map((c) => {
            const isSelected = selectedCity?.id === c.id;
            return (
              <g
                key={c.id}
                className="cursor-pointer group"
                onClick={() => setSelectedCity(c)}
              >
                <circle cx={c.x} cy={c.y} r={isSelected ? "5" : "3.5"} fill={isSelected ? "#bc13fe" : "#00f3ff"} opacity="0.9" />
                <circle cx={c.x} cy={c.y} r={isSelected ? "10" : "7"} fill="none" stroke={isSelected ? "#bc13fe" : "#00f3ff"} strokeWidth="0.8" opacity="0.5" />
                <text
                  x={c.x}
                  y={c.y - 10}
                  textAnchor="middle"
                  fill={isSelected ? "#bc13fe" : "rgba(255,255,255,0.75)"}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily="monospace"
                >
                  {c.name}
                </text>
              </g>
            );
          })}

          {/* Animated Attack Arcs */}
          {displayedAttacks.map((att) => {
            const cx = (att.from.x + att.to.x) / 2;
            const cy = Math.min(att.from.y, att.to.y) - 65;

            const pathD = `M ${att.from.x} ${att.from.y} Q ${cx} ${cy}, ${att.to.x} ${att.to.y}`;

            return (
              <g key={att.id}>
                {/* Background Arc Path */}
                <path
                  d={pathD}
                  fill="none"
                  stroke={att.color}
                  strokeWidth="1.4"
                  strokeDasharray="4 4"
                  opacity="0.65"
                />

                {/* Traveling Projectile Photon */}
                <circle r="3.5" fill={att.color} filter="url(#glow-vector)">
                  <animateMotion path={pathD} dur="2.2s" repeatCount="indefinite" />
                </circle>

                {/* Pulsing Target Hit Ring */}
                <circle cx={att.to.x} cy={att.to.y} r="8" fill="none" stroke={att.color} strokeWidth="1.5">
                  <animate attributeName="r" values="3;16;3" dur="1.8s" repeatCount="indefinite" />
                  <animate attributeName="opacity" values="0.9;0.1;0.9" dur="1.8s" repeatCount="indefinite" />
                </circle>
              </g>
            );
          })}
        </svg>

        {/* Live Attack Ticker Bar */}
        {latestEvent && (
          <div className="absolute bottom-2 left-2 right-2 p-2 rounded bg-black/85 border border-white/10 backdrop-blur-md flex items-center justify-between font-mono text-[11px]">
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: latestEvent.color }} />
              <span className="text-white font-bold shrink-0">{latestEvent.from.name}</span>
              <span className="text-slate-500">➔</span>
              <span className="text-cyan-300 font-bold shrink-0">{latestEvent.to.name}</span>
              <span className="text-slate-400 truncate ml-1">{latestEvent.type}</span>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-2">
              <span className="text-[10px] text-rose-400 font-bold px-1.5 py-0.5 rounded bg-rose-500/10 border border-rose-500/20">
                INTERCEPTED
              </span>
              <span className="text-[10px] text-amber-400 font-bold">{latestEvent.protocol}</span>
            </div>
          </div>
        )}
      </div>
    </>
  )}
</div>
);
}
