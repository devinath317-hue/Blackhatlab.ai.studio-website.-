import React from 'react';
import { Award, Zap, ChevronRight, Lock, CheckCircle2, Shield, Cpu, Key } from 'lucide-react';

interface ClearanceTrackerProps {
  xp: number;
  level: number;
}

const RANKS = [
  { level: 1, code: 'TIER-I', title: 'Novice Recon', minXp: 0, maxXp: 1500, perk: 'Basic Terminal Access & Port Scanners', classification: 'CONFIDENTIAL' },
  { level: 2, code: 'TIER-II', title: 'Cyber Operator', minXp: 1500, maxXp: 3500, perk: 'Exploit Payloads & Interactive CTF Labs', classification: 'SECRET // REL TO OPERATOR' },
  { level: 3, code: 'TIER-III', title: 'Penetration Specialist', minXp: 3500, maxXp: 7500, perk: 'Custom Shellcraft & Zero-Day Sandbox', classification: 'TOP SECRET // NOFORN' },
  { level: 4, code: 'TIER-IV', title: 'Red Team Lead', minXp: 7500, maxXp: 15000, perk: 'Advanced Persistence & Evasion Frameworks', classification: 'TOP SECRET // SCI // COMINT' },
  { level: 5, code: 'TIER-V', title: 'Apex Shadow', minXp: 15000, maxXp: 30000, perk: 'Master Clearance & Unrestricted Neural Tools', classification: 'GAMMA // ORCON // SPECIAL ACCESS' },
];

export function ClearanceTracker({ xp, level }: ClearanceTrackerProps) {
  const currentRankIndex = Math.min(
    RANKS.length - 1,
    RANKS.findIndex(r => xp < r.maxXp) === -1 ? RANKS.length - 1 : RANKS.findIndex(r => xp < r.maxXp)
  );

  const currentRank = RANKS[currentRankIndex];
  const nextRank = currentRankIndex < RANKS.length - 1 ? RANKS[currentRankIndex + 1] : null;

  const currentLevelRange = (currentRank.maxXp - currentRank.minXp);
  const progressInLevel = Math.max(0, Math.min(currentLevelRange, xp - currentRank.minXp));
  const percentage = Math.round((progressInLevel / currentLevelRange) * 100);
  const xpNeeded = nextRank ? nextRank.minXp - xp : 0;

  return (
    <div className="panel hud-corner p-5 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-0 right-1/4 w-72 h-32 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
      {/* Top Credentials & Classification Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-white/[0.08] mb-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 relative">
            <Shield className="w-5 h-5" />
            <span className="w-2 h-2 rounded-full bg-emerald-400 absolute -top-0.5 -right-0.5 ring-2 ring-slate-950 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase">
                Operator Clearance Protocol
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold">
                {currentRank.code}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 mt-0.5">
              CLASSIFICATION: <span className="text-amber-400 font-bold">{currentRank.classification}</span>
            </p>
          </div>
        </div>

        {/* Cryptographic Key & Next Milestone */}
        <div className="flex flex-wrap items-center gap-4 text-xs font-mono">
          <div className="hidden sm:block text-right">
            <span className="text-[10px] text-slate-500 uppercase block">CRYPTOGRAPHIC KEY ID</span>
            <span className="text-cyan-400 font-bold text-xs tracking-wider">0x7F2A...E91C</span>
          </div>

          {nextRank && (
            <div className="text-left sm:text-right p-2 px-3 rounded bg-white/[0.03] border border-white/[0.06]">
              <span className="text-[10px] text-slate-400 block uppercase">Next Tier Milestone</span>
              <span className="text-xs text-[var(--color-neon-magenta)] font-bold">{nextRank.title}</span>
              <span className="text-[10px] text-slate-500 block">
                {xpNeeded > 0 ? `${xpNeeded.toLocaleString()} XP to unlock` : 'Eligible for promotion'}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Progress Bar with Precision Ticks */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-xs font-mono">
          <span className="text-slate-400">Current Velocity: <strong className="text-white">{xp.toLocaleString()} XP</strong></span>
          <span className="text-cyan-400 font-bold">{percentage}% OF TIER COMPLETE</span>
          <span className="text-slate-400">Ceiling: <strong className="text-white">{currentRank.maxXp.toLocaleString()} XP</strong></span>
        </div>
        
        <div className="w-full bg-slate-950/80 h-3 rounded-full overflow-hidden border border-white/10 p-0.5 relative">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-teal-400 to-[var(--color-neon-magenta)] rounded-full transition-all duration-700 shadow-[0_0_15px_rgba(0,243,255,0.6)]"
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>

      {/* Rank Ladder Steps (Tiers 1 through 5) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 mb-4 pt-1">
        {RANKS.map((r, idx) => {
          const isPassed = idx < currentRankIndex;
          const isCurrent = idx === currentRankIndex;
          return (
            <div
              key={r.level}
              className={`p-2 rounded-lg border text-xs font-mono transition-colors ${
                isCurrent
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-white shadow-sm'
                  : isPassed
                  ? 'bg-white/[0.02] border-emerald-500/30 text-slate-300'
                  : 'bg-black/30 border-white/[0.05] text-slate-500'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-bold tracking-wider">{r.code}</span>
                {isPassed ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                ) : isCurrent ? (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                ) : (
                  <Lock className="w-3 h-3 text-slate-600 shrink-0" />
                )}
              </div>
              <div className="font-semibold text-[11px] truncate">{r.title}</div>
              <div className="text-[9px] text-slate-400 truncate">{r.minXp.toLocaleString()} XP</div>
            </div>
          );
        })}
      </div>

      {/* Perks & Unlocked Capabilities */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-white/[0.08] text-xs font-mono">
        <div className="flex items-center gap-2 p-2.5 rounded-lg bg-emerald-950/20 border border-emerald-500/20 text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span className="truncate"><strong>ACTIVE PRIVILEGE:</strong> {currentRank.perk}</span>
        </div>
        {nextRank ? (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-white/[0.02] border border-white/[0.06] text-slate-400">
            <Lock className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="truncate"><strong>NEXT CLEARANCE GRANT:</strong> {nextRank.perk}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-2.5 rounded-lg bg-amber-950/20 border border-amber-500/20 text-amber-300">
            <Zap className="w-4 h-4 text-amber-400 shrink-0" />
            <span>APEX SHADOW // UNRESTRICTED ACCESS GRANTED</span>
          </div>
        )}
      </div>
    </div>
  );
}
