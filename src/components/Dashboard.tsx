import React, { useEffect, useState } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { USER_STATS, MOCK_COURSES } from '../data';
import { 
  Activity, ShieldAlert, Crosshair, Award, Wrench, Shield, 
  Clock, AlertTriangle, FileText, Download, CheckCircle2, 
  Terminal, Flame, ChevronRight, BarChart3, Radio, ArrowUpRight, Orbit, Mail
} from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, onSnapshot, collection } from 'firebase/firestore';
import { db } from '../firebase';
import { VpnStatusBadge } from './dashboard/VpnStatusBadge';
import { ClearanceTracker } from './dashboard/ClearanceTracker';
import { DailyMissions } from './dashboard/DailyMissions';
import { CyberAttackMap } from './dashboard/CyberAttackMap';
import { LiveSyslogStream } from './dashboard/LiveSyslogStream';
import { CyberArsenalModal } from './dashboard/CyberArsenalModal';
import { ThreatIntelFeed } from './dashboard/ThreatIntelFeed';
import { CustomDirectiveCard } from './dashboard/CustomDirectiveCard';
import { InstitutionalFooter } from './dashboard/InstitutionalFooter';

interface DashboardProps {
  user: User | null;
  onReplayIntro?: () => void;
  setCurrentView?: (view: string) => void;
}

export function Dashboard({ user, onReplayIntro, setCurrentView }: DashboardProps) {
  const [userData, setUserData] = useState<any>(null);
  const [courseProgressMap, setCourseProgressMap] = useState<Record<string, any>>({});
  const [guestXp, setGuestXp] = useState(1350);
  const [isArsenalOpen, setIsArsenalOpen] = useState(false);
  const [isBriefingOpen, setIsBriefingOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'THREAT_INTEL' | 'OPERATOR_MATRIX'>('OVERVIEW');
  const [currentTimeUtc, setCurrentTimeUtc] = useState<string>('');

  // Live ticking operational UTC clock
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTimeUtc(now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC');
    };
    updateTime();
    const timer = setInterval(updateTime, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!user) {
      setUserData(null);
      setCourseProgressMap({});
      return;
    }
    const unsubUser = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) setUserData(doc.data());
    });

    const unsubProgress = onSnapshot(collection(db, 'users', user.uid, 'courseProgress'), (snapshot) => {
      const progress: Record<string, any> = {};
      snapshot.forEach(d => {
        progress[d.id] = d.data();
      });
      setCourseProgressMap(progress);
    });

    return () => {
      unsubUser();
      unsubProgress();
    };
  }, [user]);

  const operatorName = user ? (user.displayName || 'OPERATOR-' + user.uid.slice(0, 5).toUpperCase()) : 'ANON-OPERATOR';
  const clearanceLevel = userData?.level || (user ? 1 : 1);
  const xp = user ? (userData?.xp || 0) : guestXp;
  const activeCerts = userData?.activeCertifications || 3;
  const completedMods = userData?.completedModules || 9;

  // Merge mock courses with real progress
  const coursesWithProgress = MOCK_COURSES.map(course => {
    const p = courseProgressMap[course.id];
    return {
      ...course,
      progress: p ? p.progress : 0
    };
  });
  const activeCourses = coursesWithProgress.filter(c => c.progress > 0 && c.progress < 100);

  const handleXpGain = (amount: number) => {
    if (!user) {
      setGuestXp(prev => prev + amount);
    }
  };

  return (
    <div className="p-3 md:p-5 space-y-4 animate-in fade-in duration-300 select-none">
      {/* Top Level Master Command Bar */}
      <header className="panel p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-white/10 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 shrink-0 relative">
            <Shield className="w-6 h-6" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 absolute -top-1 -right-1 ring-2 ring-slate-950 animate-pulse" />
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2 mb-0.5">
              <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white font-mono flex items-center gap-2">
                <span>CYBER DEFENSE COMMAND</span>
                <span className="text-xs px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono">
                  SOC // NOC POSTURE
                </span>
              </h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1.5 text-cyan-300">
                <Clock className="w-3.5 h-3.5" />
                <span>{currentTimeUtc || 'SYNCING UTC CLOCK...'}</span>
              </span>
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>DEFCON 2 (ELEVATED)</span>
              </span>
              <span className="text-slate-600 hidden sm:inline">|</span>
              <span className="hidden sm:inline text-slate-400">SENSOR GRID: <strong>1,024 NODES</strong></span>
            </div>
          </div>
        </div>

        {/* Right Action Controls: VPN & Quick Tools */}
        <div className="flex flex-wrap items-center gap-3">
          <VpnStatusBadge />

          <div className="flex items-center gap-2">
            {onReplayIntro && (
              <button
                onClick={onReplayIntro}
                className="px-3 py-2 rounded-lg bg-pink-500/15 hover:bg-pink-500/25 border border-pink-500/30 text-pink-300 font-mono text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95"
                title="Launch 4D Space Hyperspace Warp"
              >
                <Orbit className="w-3.5 h-3.5 text-pink-400 animate-spin" style={{ animationDuration: '8s' }} />
                <span className="font-bold tracking-wider hidden sm:inline">4D WARP</span>
              </button>
            )}

            <button
              onClick={() => setCurrentView?.('firewall')}
              className="px-3 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 font-mono text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95"
              title="Launch Stateful Firewall & Attack Drill"
            >
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-bold tracking-wider">FIREWALL</span>
            </button>

            <button
              onClick={() => setIsArsenalOpen(true)}
              className="px-3 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-mono text-xs flex items-center gap-2 transition-all shadow-sm active:scale-95"
            >
              <Wrench className="w-3.5 h-3.5" />
              <span className="font-bold tracking-wider">CYBER ARSENAL</span>
            </button>

            <button
              onClick={() => setIsBriefingOpen(true)}
              className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white font-mono text-xs flex items-center gap-2 transition-all active:scale-95"
              title="View Intelligence Briefing"
            >
              <FileText className="w-3.5 h-3.5" />
              <span className="font-semibold hidden sm:inline">BRIEFING</span>
            </button>

            <button
              onClick={() => document.getElementById('institutional-about')?.scrollIntoView({ behavior: 'smooth' })}
              className="px-3 py-2 rounded-lg bg-rose-900/30 hover:bg-rose-900/50 border border-rose-700/50 text-rose-200 font-mono text-xs flex items-center gap-1.5 transition-all active:scale-95"
              title="Jump to Institutional Information & Contact Desk"
            >
              <Mail className="w-3.5 h-3.5 text-rose-400" />
              <span className="font-semibold hidden sm:inline">INSTITUTION</span>
            </button>
          </div>
        </div>
      </header>

      {/* Guest Mode Alert Banner */}
      {!user && (
        <div className="p-3 border border-cyan-500/30 bg-cyan-950/30 text-cyan-300 font-mono text-xs rounded-xl flex items-center justify-between backdrop-blur-sm shadow-sm">
          <div className="flex items-center gap-2">
            <span className="p-1 rounded bg-cyan-500/20 text-cyan-400">
              <ShieldAlert className="w-3.5 h-3.5" />
            </span>
            <span>
              OPERATING IN AIR-GAPPED GUEST SANDBOX (OPERATOR: <strong>{operatorName}</strong>). SIGN IN TO PERSIST XP TO FIRESTORE CLOUD.
            </span>
          </div>
          <span className="text-[10px] text-slate-400 uppercase hidden md:inline">AUDIT STATUS: UNRESTRICTED</span>
        </div>
      )}

      {/* Primary KPI Metrics: High-Precision Telemetry Modules */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <StatCard
          title="OPERATOR VELOCITY"
          value={`${xp.toLocaleString()} XP`}
          subtext="+420 XP / 24h Velocity"
          icon={Activity}
          accentColor="text-white"
          metricBar={{ value: Math.min(100, Math.round((xp % 3500) / 35)), label: 'Level Progress' }}
          tag="TIER I RECON"
        />
        <StatCard
          title="ACCREDITED CERTS"
          value={`${activeCerts} ACTIVE`}
          subtext="2 Modules Pending Audit"
          icon={Award}
          accentColor="text-cyan-400"
          tag="VERIFIED ON-CHAIN"
        />
        <StatCard
          title="MODULES NEUTRALIZED"
          value={`${completedMods} / 24`}
          subtext="94.2% Exploitation Rate"
          icon={Crosshair}
          accentColor="text-[var(--color-neon-magenta)]"
          tag="TARGET SECURED"
        />
      </div>

      {/* Navigation Sub-Tabs for High-Density SOC Ergonomics */}
      <div className="flex items-center justify-between border-b border-white/10 pb-2">
        <div className="flex items-center gap-1 font-mono text-xs">
          <button
            onClick={() => setActiveTab('OVERVIEW')}
            className={`px-3 py-1.5 rounded-lg font-bold tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'OVERVIEW'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>COMMAND HUB</span>
          </button>

          <button
            onClick={() => setActiveTab('THREAT_INTEL')}
            className={`px-3 py-1.5 rounded-lg font-bold tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'THREAT_INTEL'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-400" />
            <span>ZERO-DAY RADAR & CVES</span>
          </button>

          <button
            onClick={() => setActiveTab('OPERATOR_MATRIX')}
            className={`px-3 py-1.5 rounded-lg font-bold tracking-wider transition-all flex items-center gap-1.5 ${
              activeTab === 'OPERATOR_MATRIX'
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
            }`}
          >
            <Activity className="w-3.5 h-3.5 text-magenta-400" />
            <span>HEURISTIC SPECTRUM</span>
          </button>
        </div>

        <div className="text-[11px] font-mono text-slate-500 hidden sm:block">
          STATUS: <span className="text-emerald-400">TELEMETRY STREAMING REALTIME</span>
        </div>
      </div>

      {/* Tab 1: COMMAND HUB (Default Primary View) */}
      {activeTab === 'OVERVIEW' && (
        <div className="space-y-4">
          {/* Clearance Level & XP Progression Protocol */}
          <ClearanceTracker xp={xp} level={clearanceLevel} />

          {/* Operational Directive & Mission Objectives (Live Editable & Syncable) */}
          <CustomDirectiveCard user={user} />

          {/* Daily CTF Bounties */}
          <DailyMissions user={user} onXpGained={handleXpGain} />

          {/* Planetary Cyber Threat Attack Map */}
          <CyberAttackMap />

          {/* Active Operations & Real-Time Syslog Stream */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Active Operations Console */}
            <div className="panel hud-corner p-5 relative overflow-hidden flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xs font-mono text-[var(--color-neon-cyan)] uppercase tracking-wider font-bold flex items-center gap-2">
                    <span className="status-dot status-online"></span> Active Operations
                  </h3>
                  <span className="text-[10px] font-mono text-slate-500">
                    {activeCourses.length} IN FLIGHT
                  </span>
                </div>

                <div className="space-y-4">
                  {activeCourses.length > 0 ? (
                    activeCourses.map(course => (
                      <div key={course.id} className="p-3 rounded-lg bg-black/40 border border-white/5 hover:border-cyan-500/30 transition-colors">
                        <div className="flex justify-between text-xs mb-1.5 font-mono">
                          <span className="font-semibold text-white truncate pr-2">{course.title}</span>
                          <span className="text-cyan-400 font-bold">{course.progress}%</span>
                        </div>
                        <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-white/5">
                          <div 
                            className="bg-gradient-to-r from-cyan-500 to-teal-400 h-full progress-bar-inner transition-all duration-1000"
                            style={{ width: `${course.progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between mt-2 text-[10px] font-mono text-slate-400">
                          <span>Sector: {course.tags[0]}</span>
                          <span className="text-cyan-300 font-bold">RESUME OP →</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-xs font-mono text-slate-400 py-8 text-center border border-dashed border-white/10 rounded-xl space-y-2">
                      <p>No active attack operations initialized.</p>
                      <p className="text-[10px] text-slate-500">Deploy a target from the Courses or Lab module.</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>Auto-checkpointing:</span>
                <span className="text-emerald-400 font-bold">SYNCHRONIZED</span>
              </div>
            </div>

            {/* Live Security Event Syslog Stream */}
            <div className="lg:col-span-2">
              <LiveSyslogStream onOpenFirewall={() => setCurrentView?.('firewall')} />
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: THREAT INTELLIGENCE & ZERO-DAY RADAR */}
      {activeTab === 'THREAT_INTEL' && (
        <div className="space-y-4">
          <ThreatIntelFeed />
          <CyberAttackMap />
        </div>
      )}

      {/* Tab 3: OPERATOR HEURISTIC SPECTRUM & RADAR */}
      {activeTab === 'OPERATOR_MATRIX' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="panel p-5 relative lg:col-span-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-mono text-[var(--color-neon-magenta)] uppercase tracking-wider font-bold">
                  OPERATOR_SKILL_MATRIX // HEURISTIC SPECTRUM
                </h3>
                <p className="text-[11px] text-slate-400">Multidimensional proficiency evaluation across offensive attack vectors.</p>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                PERCENTILE: TOP 4.8%
              </span>
            </div>

            <div className="h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="72%" data={user ? USER_STATS.skillRadar : USER_STATS.skillRadar.map(s => ({...s, A: Math.min(100, s.A + 15)}))}>
                  <PolarGrid stroke="rgba(255,255,255,0.12)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 11, fontFamily: 'monospace' }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Operator Score" dataKey="A" stroke="var(--color-neon-magenta)" fill="var(--color-neon-magenta)" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recommendation & Vector Analysis */}
          <div className="panel p-5 relative flex flex-col justify-between space-y-4">
            <div>
              <h4 className="text-xs font-mono text-cyan-400 uppercase tracking-wider font-bold mb-3">
                Proficiency Diagnostics
              </h4>

              <div className="space-y-3 font-mono text-xs">
                <div className="p-3 rounded-lg bg-emerald-950/20 border border-emerald-500/30">
                  <span className="text-[10px] text-emerald-400 uppercase font-bold block mb-1">Dominant Vector</span>
                  <div className="font-bold text-white text-sm">Network Recon (90%)</div>
                  <p className="text-[11px] text-slate-400 mt-1">High-speed port enumeration, protocol fingerprinting, and stealth evasion.</p>
                </div>

                <div className="p-3 rounded-lg bg-cyan-950/20 border border-cyan-500/30">
                  <span className="text-[10px] text-cyan-400 uppercase font-bold block mb-1">Secondary Mastery</span>
                  <div className="font-bold text-white text-sm">Web Exploitation (85%)</div>
                  <p className="text-[11px] text-slate-400 mt-1">SQLi bypass, blind timing inferences, and OAuth flow vulnerabilities.</p>
                </div>

                <div className="p-3 rounded-lg bg-amber-950/20 border border-amber-500/30">
                  <span className="text-[10px] text-amber-400 uppercase font-bold block mb-1">Recommended Growth</span>
                  <div className="font-bold text-white text-sm">Cryptography (40%)</div>
                  <p className="text-[11px] text-slate-400 mt-1">Complete daily CTF XOR deciphering to elevate baseline to Tier II standard.</p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsArsenalOpen(true)}
              className="w-full py-2.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold tracking-wider uppercase transition-colors"
            >
              LAUNCH CYBER ARSENAL BENCHMARK
            </button>
          </div>
        </div>
      )}

      {/* Institutional Academy Profile, Useful Links, Programs, Map & Contact Desk (Matching Screenshot) */}
      <InstitutionalFooter setCurrentView={setCurrentView} />

      {/* Cyber Arsenal Drawer */}
      <CyberArsenalModal isOpen={isArsenalOpen} onClose={() => setIsArsenalOpen(false)} />

      {/* Executive Security Briefing Modal */}
      {isBriefingOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel max-w-xl w-full p-6 border border-cyan-500/40 bg-slate-950 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-start justify-between gap-3 pb-3 border-b border-white/10 mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-mono text-xs font-bold text-cyan-300">INTELLIGENCE DIRECTIVE</span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/40 font-bold">
                    TOP SECRET // NOFORN
                  </span>
                </div>
                <h3 className="text-base font-bold text-white font-mono">SOC Daily Tactical Intelligence Briefing</h3>
              </div>
              <button
                onClick={() => setIsBriefingOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 font-mono text-xs"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 font-mono text-xs text-slate-300 mb-5 max-h-[360px] overflow-y-auto pr-1">
              <div className="p-3 rounded bg-white/[0.03] border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Operator Profile</span>
                <div className="text-white font-semibold">{operatorName} // LEVEL {clearanceLevel} OPERATOR</div>
                <div className="text-cyan-400 text-[11px]">{xp.toLocaleString()} XP Earned • {activeCerts} Verified Certifications</div>
              </div>

              <div className="p-3 rounded bg-white/[0.03] border border-white/10 space-y-1.5">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Executive Threat Summary</span>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  Planetary sensor arrays report an elevated threat environment (DEFCON 2) driven by mass scanning for OpenSSH regreSSHion (CVE-2024-6387) and Windows RDLsvc (CVE-2024-38077). 142,850 attack packets were neutralized at the edge across 8 planetary gateway nodes.
                </p>
              </div>

              <div className="p-3 rounded bg-white/[0.03] border border-white/10 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-bold">Operational Recommendations</span>
                <ul className="list-disc pl-4 text-slate-300 text-[11px] space-y-1">
                  <li>Maintain WireGuard ChaCha20-Poly1305 relay tunnel through Zurich or Reykjavik.</li>
                  <li>Complete the pending daily CTF missions to elevate cryptography index.</li>
                  <li>Verify public-facing services against the updated NVD advisory definitions.</li>
                </ul>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-white/10 font-mono text-xs">
              <button
                onClick={() => {
                  window.print();
                }}
                className="px-3 py-1.5 rounded bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>EXPORT / PRINT BRIEFING</span>
              </button>
              <button
                onClick={() => setIsBriefingOpen(false)}
                className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                DISMISS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtext: string;
  icon: any;
  accentColor: string;
  tag: string;
  metricBar?: { value: number; label: string };
  metricPulse?: boolean;
  onClick?: () => void;
}

function StatCard({ title, value, subtext, icon: Icon, accentColor, tag, metricBar, metricPulse, onClick }: StatCardProps) {
  return (
    <div
      onClick={onClick}
      className={`panel hud-corner p-4 relative overflow-hidden flex flex-col justify-between group transition-all duration-200 hover:border-cyan-500/50 hover:shadow-[0_0_20px_rgba(0,243,255,0.15)] ${
        onClick ? 'cursor-pointer active:scale-[0.98]' : ''
      }`}
    >
      {/* Ambient micro-glow in top right corner */}
      <div className="absolute -top-12 -right-12 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl pointer-events-none group-hover:bg-cyan-500/20 transition-all" />

      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-mono tracking-wider text-slate-400 uppercase font-bold">{title}</span>
          <div className="p-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] group-hover:border-cyan-500/40 group-hover:bg-cyan-500/15 transition-all shadow-sm">
            <Icon className="w-4 h-4 text-cyan-400 group-hover:drop-shadow-[0_0_8px_rgba(0,243,255,0.8)] transition-all" />
          </div>
        </div>

        <div className="flex items-baseline gap-2 mb-1">
          <span className={`text-2xl md:text-3xl font-bold font-mono tracking-tight ${accentColor}`}>{value}</span>
        </div>

        <p className="text-[11px] font-mono text-slate-400 mb-2">{subtext}</p>
      </div>

      {metricBar && (
        <div className="w-full bg-slate-900/80 h-1.5 rounded-full overflow-hidden mb-2 border border-white/10">
          <div
            className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500 shadow-[0_0_8px_rgba(0,243,255,0.8)]"
            style={{ width: `${metricBar.value}%` }}
          />
        </div>
      )}

      <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <div className={`w-1.5 h-1.5 rounded-full ${metricPulse ? 'bg-rose-400 animate-ping' : 'bg-cyan-400 animate-pulse'}`} />
          <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider font-semibold">{tag}</span>
        </div>
        <ArrowUpRight className="w-3 h-3 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
      </div>
    </div>
  );
}
