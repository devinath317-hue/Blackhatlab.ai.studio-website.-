import React, { useState } from 'react';
import { Terminal, Code, Cpu, ShieldAlert, Flag } from 'lucide-react';
import { TerminalView } from './lab/TerminalView';
import { ToolsetView } from './lab/ToolsetView';
import { OracleView } from './lab/OracleView';
import { CtfChallengesView } from './lab/CtfChallengesView';

export function Lab() {
  const [activeTab, setActiveTab] = useState<'terminal' | 'toolset' | 'ctf' | 'oracle'>('ctf');

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-700 h-full flex flex-col">
      <header className="mb-2 md:mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-2">
        <div>
          <h2 className="text-xl md:text-2xl font-bold mb-1 uppercase">
            <span className="text-[var(--color-neon-cyan)]">Module:</span> Operative Lab &amp; CTF
          </h2>
          <p className="text-xs md:text-sm opacity-70">
            Sandbox environment, CTF challenge range, decoding utilities, and AI Oracle mentor.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
           <button onClick={() => setActiveTab('ctf')} className={`px-4 py-2 border rounded font-mono text-xs font-bold transition-all flex items-center gap-1.5 ${activeTab === 'ctf' ? 'border-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/15 text-[var(--color-neon-cyan)] shadow-[0_0_12px_rgba(0,243,255,0.2)]' : 'border-white/20 text-gray-400 hover:text-white'}`}>
             <Flag className="w-3.5 h-3.5" /> CTF RANGE
           </button>
           <button onClick={() => setActiveTab('terminal')} className={`px-4 py-2 border rounded font-mono text-xs font-bold transition-all ${activeTab === 'terminal' ? 'border-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/10 text-[var(--color-neon-cyan)]' : 'border-white/20 text-gray-400 hover:text-white'}`}>TERMINAL</button>
           <button onClick={() => setActiveTab('toolset')} className={`px-4 py-2 border rounded font-mono text-xs font-bold transition-all ${activeTab === 'toolset' ? 'border-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/10 text-[var(--color-neon-cyan)]' : 'border-white/20 text-gray-400 hover:text-white'}`}>TOOLSET</button>
           <button onClick={() => setActiveTab('oracle')} className={`px-4 py-2 border rounded font-mono text-xs font-bold transition-all ${activeTab === 'oracle' ? 'border-[var(--color-neon-magenta)] bg-[var(--color-neon-magenta)]/10 text-[var(--color-neon-magenta)]' : 'border-white/20 text-gray-400 hover:text-white'}`}>AI ORACLE</button>
        </div>
      </header>

      <div className="flex-1 overflow-hidden min-h-[500px]">
        {activeTab === 'ctf' && <CtfChallengesView />}
        {activeTab === 'terminal' && <TerminalView />}
        {activeTab === 'toolset' && <ToolsetView />}
        {activeTab === 'oracle' && <OracleView />}
      </div>
    </div>
  );
}
