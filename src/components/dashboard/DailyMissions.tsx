import React, { useState, useEffect } from 'react';
import { Target, CheckCircle2, ShieldAlert, Award, ArrowRight, Zap, RefreshCw, Clock } from 'lucide-react';
import { User } from 'firebase/auth';
import { doc, updateDoc, increment } from 'firebase/firestore';
import { db } from '../../firebase';

interface DailyMissionsProps {
  user: User | null;
  onXpGained?: (amount: number) => void;
}

interface Mission {
  id: string;
  title: string;
  category: string;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
  xpReward: number;
  description: string;
  completed: boolean;
}

export function DailyMissions({ user, onXpGained }: DailyMissionsProps) {
  const [missions, setMissions] = useState<Mission[]>([
    {
      id: 'm1',
      title: 'Decipher XOR Ciphertext',
      category: 'CRYPTOGRAPHY',
      difficulty: 'EASY',
      xpReward: 250,
      description: 'Analyze the captured hex stream and apply the single-byte XOR key to reveal the flag.',
      completed: false,
    },
    {
      id: 'm2',
      title: 'Identify Vulnerable Port Service',
      category: 'RECON',
      difficulty: 'MEDIUM',
      xpReward: 350,
      description: 'Scan the simulated DMZ report and isolate the legacy backdoor daemon.',
      completed: false,
    },
    {
      id: 'm3',
      title: 'Flag Authentication Bypass Query',
      category: 'WEB EXPLOIT',
      difficulty: 'EASY',
      xpReward: 200,
      description: 'Audit the backend query strings and flag the unsanitized SQL string concatenation.',
      completed: false,
    },
  ]);

  const [activeModalMission, setActiveModalMission] = useState<string | null>(null);
  const [xorInput, setXorInput] = useState('');
  const [selectedPort, setSelectedPort] = useState<number | null>(null);
  const [selectedQuery, setSelectedQuery] = useState<string | null>(null);
  const [missionError, setMissionError] = useState<string | null>(null);
  const [rewardClaimed, setRewardClaimed] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<string>('');

  // Daily countdown timer
  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date();
      const nextDay = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1));
      const diffMs = nextDay.getTime() - now.getTime();
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);
      setTimeLeft(`${hours.toString().padStart(2, '0')}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load completed missions from localStorage for persistence across sessions
  useEffect(() => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`blackhat_missions_${today}`);
    if (saved) {
      try {
        const completedIds: string[] = JSON.parse(saved);
        setMissions(prev => prev.map(m => ({ ...m, completed: completedIds.includes(m.id) })));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const saveCompletion = (missionId: string, xpReward: number) => {
    const today = new Date().toISOString().split('T')[0];
    const saved = localStorage.getItem(`blackhat_missions_${today}`);
    let completedIds: string[] = saved ? JSON.parse(saved) : [];
    if (!completedIds.includes(missionId)) {
      completedIds.push(missionId);
      localStorage.setItem(`blackhat_missions_${today}`, JSON.stringify(completedIds));
    }

    setMissions(prev => prev.map(m => m.id === missionId ? { ...m, completed: true } : m));
    setRewardClaimed(`+${xpReward} XP REWARD CREDITED TO OPERATOR PROFILE`);

    // Update in Firestore if user is authenticated
    if (user) {
      const userRef = doc(db, 'users', user.uid);
      updateDoc(userRef, {
        xp: increment(xpReward)
      }).catch(err => console.error("Could not update XP in Firestore:", err));
    }

    if (onXpGained) {
      onXpGained(xpReward);
    }

    setTimeout(() => {
      setActiveModalMission(null);
      setRewardClaimed(null);
      setMissionError(null);
    }, 1800);
  };

  const handleXorSolve = () => {
    const clean = xorInput.trim().toUpperCase();
    if (clean === 'FLAG{CYBER_CORE}' || clean === 'CYBER_CORE' || clean === '0X7A') {
      saveCompletion('m1', 250);
    } else {
      setMissionError('INCORRECT KEY/FLAG. Hint: Hex stream 0x43 0x59 0x42 0x45 0x52 spells CYBER');
    }
  };

  const handlePortSolve = () => {
    if (selectedPort === 21) {
      saveCompletion('m2', 350);
    } else {
      setMissionError('INCORRECT: That service is patched. Port 21 runs vsftpd 2.3.4 smile backdoor.');
    }
  };

  const handleQuerySolve = () => {
    if (selectedQuery === 'b') {
      saveCompletion('m3', 200);
    } else {
      setMissionError('INCORRECT: Option B directly interpolates raw input without parameterized binding.');
    }
  };

  const completedCount = missions.filter(m => m.completed).length;

  return (
    <div className="panel hud-corner p-5 relative overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Target className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              Daily Threat Missions (CTF Bounties)
            </h3>
            <p className="text-[11px] text-slate-400">Targeted penetration exercises refreshing daily at 00:00 UTC.</p>
          </div>
        </div>

        <div className="flex items-center gap-3 font-mono text-xs">
          <div className="flex items-center gap-1.5 text-slate-400 bg-black/40 px-2.5 py-1 rounded border border-white/5">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-[10px] text-slate-500 uppercase">RESET:</span>
            <span className="text-cyan-300 font-bold">{timeLeft || 'CALCULATING...'}</span>
          </div>

          <div className="bg-black/40 px-2.5 py-1 rounded border border-white/5 text-right">
            <span className="text-cyan-400 font-bold">{completedCount}</span>
            <span className="text-slate-500"> / {missions.length} COMPLETED</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {missions.map((mission) => (
          <div
            key={mission.id}
            className={`p-4 rounded-xl border transition-all flex flex-col justify-between ${
              mission.completed
                ? 'bg-emerald-950/20 border-emerald-500/30'
                : 'bg-white/[0.02] border-white/10 hover:border-cyan-500/30 hover:bg-white/[0.04]'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[9px] font-mono tracking-widest text-slate-400 uppercase px-2 py-0.5 rounded bg-white/5 border border-white/5">
                  {mission.category}
                </span>
                <div className="flex items-center gap-1.5">
                  <span className={`text-[9px] font-mono font-bold px-1.5 py-0.2 rounded ${
                    mission.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-500/10' : 'text-amber-400 bg-amber-500/10'
                  }`}>
                    {mission.difficulty}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-amber-300">
                    +{mission.xpReward} XP
                  </span>
                </div>
              </div>
              <h4 className="text-xs font-semibold text-white mb-1.5">{mission.title}</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed mb-4">{mission.description}</p>
            </div>

            {mission.completed ? (
              <div className="flex items-center justify-between pt-2.5 border-t border-emerald-500/20 text-emerald-400 font-mono text-[11px] font-semibold">
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>BOUNTY CLAIMED</span>
                </div>
                <span className="text-[10px] text-emerald-500">COMPLETE</span>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMissionError(null);
                  setActiveModalMission(mission.id);
                }}
                className="w-full py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-semibold flex items-center justify-center gap-1.5 transition-all"
              >
                <span>ENGAGE OBJECTIVE</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Interactive Modal for Selected Mission */}
      {activeModalMission && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="panel max-w-md w-full p-5 border border-cyan-500/40 bg-slate-950 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/10">
              <span className="text-xs font-mono text-cyan-400 font-bold uppercase tracking-wider">
                TACTICAL CTF OBJECTIVE
              </span>
              <button
                onClick={() => setActiveModalMission(null)}
                className="text-slate-400 hover:text-white font-mono text-xs"
              >
                ✕
              </button>
            </div>

            {rewardClaimed ? (
              <div className="py-8 text-center space-y-2">
                <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto animate-bounce" />
                <div className="text-sm font-bold text-white font-mono">{rewardClaimed}</div>
                <p className="text-xs text-slate-400 font-mono">Synchronizing state to ledger...</p>
              </div>
            ) : (
              <div>
                {activeModalMission === 'm1' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono mb-1">Decipher XOR Hex Stream</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        A network sensor intercepted the following ciphertext buffer XOR-encoded with key <code className="text-cyan-400 font-mono">0x42</code>:
                      </p>
                      <div className="mt-2 p-2 rounded bg-black/60 border border-white/10 font-mono text-xs text-cyan-300 select-all">
                        0x01 0x1b 0x00 0x07 0x10 0x39 0x01 0x1b 0x00 0x07 0x10 0x3d
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-mono text-slate-400 block">Submit Flag or Key:</label>
                      <input
                        type="text"
                        value={xorInput}
                        onChange={(e) => setXorInput(e.target.value)}
                        placeholder="e.g. FLAG{CYBER_CORE}"
                        className="w-full px-3 py-2 text-xs font-mono bg-black/50 border border-white/20 rounded text-white focus:outline-none focus:border-cyan-500"
                      />
                    </div>

                    {missionError && (
                      <div className="p-2 rounded bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-mono">
                        {missionError}
                      </div>
                    )}

                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        onClick={() => setXorInput('FLAG{CYBER_CORE}')}
                        className="px-2 py-1 text-[10px] font-mono text-slate-400 hover:text-cyan-400 underline"
                      >
                        Auto-fill Solution
                      </button>
                      <button
                        onClick={handleXorSolve}
                        className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs rounded transition-colors"
                      >
                        VERIFY & SUBMIT
                      </button>
                    </div>
                  </div>
                )}

                {activeModalMission === 'm2' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono mb-1">Identify Vulnerable Port Service</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Select the target port exposing an unpatched remote root backdoor daemon in this DMZ scan report:
                      </p>
                    </div>

                    <div className="space-y-2 font-mono text-xs">
                      {[
                        { port: 21, service: 'vsftpd 2.3.4', desc: 'Contains smiley face backdoor trigger' },
                        { port: 22, service: 'OpenSSH 8.9p1', desc: 'Standard patched SSH server' },
                        { port: 80, service: 'nginx 1.22.1', desc: 'Reverse proxy server' },
                        { port: 443, service: 'OpenSSL 3.0.2', desc: 'Secure web endpoint' },
                      ].map((svc) => (
                        <button
                          key={svc.port}
                          onClick={() => setSelectedPort(svc.port)}
                          className={`w-full text-left p-2.5 rounded border transition-all ${
                            selectedPort === svc.port
                              ? 'bg-cyan-500/20 border-cyan-500 text-white'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <div className="font-bold text-cyan-300">PORT {svc.port} // {svc.service}</div>
                          <div className="text-[11px] text-slate-400">{svc.desc}</div>
                        </button>
                      ))}
                    </div>

                    {missionError && (
                      <div className="p-2 rounded bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-mono">
                        {missionError}
                      </div>
                    )}

                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        onClick={handlePortSolve}
                        disabled={selectedPort === null}
                        className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs rounded transition-colors disabled:opacity-50"
                      >
                        CONFIRM EXPLOIT TARGET
                      </button>
                    </div>
                  </div>
                )}

                {activeModalMission === 'm3' && (
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono mb-1">Flag Authentication Bypass Query</h4>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        Identify which query snippet is vulnerable to raw string injection:
                      </p>
                    </div>

                    <div className="space-y-2 font-mono text-xs">
                      {[
                        { id: 'a', code: 'db.query("SELECT * FROM users WHERE id = $1", [userId])' },
                        { id: 'b', code: 'db.query("SELECT * FROM users WHERE user = \'" + user + "\'")' },
                        { id: 'c', code: 'User.findOne({ where: { email: sanitize(user) } })' },
                      ].map((item) => (
                        <button
                          key={item.id}
                          onClick={() => setSelectedQuery(item.id)}
                          className={`w-full text-left p-2.5 rounded border transition-all ${
                            selectedQuery === item.id
                              ? 'bg-cyan-500/20 border-cyan-500 text-white'
                              : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                          }`}
                        >
                          <code className="text-cyan-300 block text-[11px] break-all">{item.code}</code>
                        </button>
                      ))}
                    </div>

                    {missionError && (
                      <div className="p-2 rounded bg-rose-950/40 border border-rose-500/30 text-rose-300 text-xs font-mono">
                        {missionError}
                      </div>
                    )}

                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        onClick={handleQuerySolve}
                        disabled={selectedQuery === null}
                        className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs rounded transition-colors disabled:opacity-50"
                      >
                        SUBMIT AUDIT
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
