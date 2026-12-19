import React, { useState } from 'react';
import { Flag, Terminal, Award, CheckCircle2, AlertTriangle, HelpCircle, Lock, Unlock, Play, RefreshCw, Send, Check } from 'lucide-react';

export interface CtfChallenge {
  id: string;
  title: string;
  category: 'WEB' | 'CRYPTO' | 'OSINT' | 'PWN' | 'API';
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'INSANE';
  points: number;
  description: string;
  hint: string;
  flag: string;
  interactiveType: 'sqli' | 'decoder' | 'osint' | 'pwn' | 'api';
}

const CTF_CHALLENGES: CtfChallenge[] = [
  {
    id: 'ctf-01',
    title: 'Bypassing the Legacy SOC Login',
    category: 'WEB',
    difficulty: 'EASY',
    points: 100,
    description: 'The operator login portal at /api/v1/auth/login is vulnerable to basic SQL authentication bypass. Inject a tautology payload into the username field to authenticate as admin and retrieve the flag.',
    hint: 'Try using an SQL tautology such as admin\' OR \'1\'=\'1 in the username field.',
    flag: 'BH{sqli_auth_bypass_master_2026}',
    interactiveType: 'sqli',
  },
  {
    id: 'ctf-02',
    title: 'Intercepted Intercept Cipher',
    category: 'CRYPTO',
    difficulty: 'EASY',
    points: 150,
    description: 'An encrypted radio transmission was intercepted by our ground station. Decode the following Base64 string to reveal the operational payload: Qkgze2Jhc2U2NF9kZWNvZGluZ19pbnRlbF9zdWNjZXNzXzIwMjZ9',
    hint: 'Use a standard Base64 decoding utility or paste the string into the decoder below.',
    flag: 'BH{base64_decoding_intel_success_2026}',
    interactiveType: 'decoder',
  },
  {
    id: 'ctf-03',
    title: 'Subdomain Recon & DNS Teardown',
    category: 'OSINT',
    difficulty: 'MEDIUM',
    points: 250,
    description: 'Perform a simulated zone transfer or DNS enumeration against blackhat.io. One of the hidden TXT records contains the confidential intelligence flag.',
    hint: 'Query the TXT record for flag.blackhat.io using the DNS tool below.',
    flag: 'BH{dns_zone_transfer_osint_master}',
    interactiveType: 'osint',
  },
  {
    id: 'ctf-04',
    title: 'Stack Smearing & Register Leak',
    category: 'PWN',
    difficulty: 'HARD',
    points: 400,
    description: 'Analyze the stack frame buffer overflow dump from the daemon binary. Determine the correct return pointer overwrite value to hijack control flow and print the flag.',
    hint: 'Look for the memory address pointing directly to the win() function at 0x00401162.',
    flag: 'BH{stack_buffer_overflow_rip_hijack}',
    interactiveType: 'pwn',
  },
  {
    id: 'ctf-05',
    title: 'Rate Limit Token Bucket Brute',
    category: 'API',
    difficulty: 'MEDIUM',
    points: 200,
    description: 'The API endpoint /api/v1/telemetry enforces rate limiting after 5 failed attempts. Use the X-Forwarded-For header rotation technique to bypass rate limits and retrieve the admin token.',
    hint: 'Rotate IP addresses in the X-Forwarded-For header for each request batch.',
    flag: 'BH{api_rate_limit_ip_rotation_win}',
    interactiveType: 'api',
  },
];

export function CtfChallengesView() {
  const [selectedChallengeId, setSelectedChallengeId] = useState<string>(CTF_CHALLENGES[0].id);
  const [solvedIds, setSolvedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('blackhat_solved_ctfs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [flagInput, setFlagInput] = useState('');
  const [submissionFeedback, setSubmissionFeedback] = useState<{ success?: boolean; message?: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  // Interactive sandbox state for challenge 1 (SQLi)
  const [sqliUser, setSqliUser] = useState("admin' OR '1'='1");
  const [sqliPass, setSqliPass] = useState("anything");
  const [sqliResult, setSqliResult] = useState<any>(null);

  // Interactive sandbox state for challenge 2 (Decoder)
  const [cipherInput, setCipherInput] = useState('Qkgze2Jhc2U2NF9kZWNvZGluZ19pbnRlbF9zdWNjZXNzXzIwMjZ9');
  const [decodedOutput, setDecodedOutput] = useState('');

  // Interactive sandbox state for challenge 3 (OSINT)
  const [dnsQueryDomain, setDnsQueryDomain] = useState('flag.blackhat.io');
  const [dnsResult, setDnsResult] = useState<string | null>(null);

  // Interactive sandbox state for challenge 5 (API)
  const [apiIp, setApiIp] = useState('198.51.100.44');
  const [apiResult, setApiResult] = useState<any>(null);

  const currentChallenge = CTF_CHALLENGES.find(c => c.id === selectedChallengeId) || CTF_CHALLENGES[0];
  const isSolved = solvedIds.includes(currentChallenge.id);
  const totalScore = solvedIds.reduce((acc, id) => {
    const ch = CTF_CHALLENGES.find(c => c.id === id);
    return acc + (ch ? ch.points : 0);
  }, 0);

  const handleSelectChallenge = (id: string) => {
    setSelectedChallengeId(id);
    setFlagInput('');
    setSubmissionFeedback(null);
    setShowHint(false);
    setSqliResult(null);
    setDnsResult(null);
    setApiResult(null);
  };

  const handleFlagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!flagInput.trim()) return;

    if (flagInput.trim() === currentChallenge.flag) {
      setSubmissionFeedback({ success: true, message: `ACCESS GRANTED! Flag accepted. +${currentChallenge.points} XP` });
      if (!solvedIds.includes(currentChallenge.id)) {
        const nextSolved = [...solvedIds, currentChallenge.id];
        setSolvedIds(nextSolved);
        try {
          localStorage.setItem('blackhat_solved_ctfs', JSON.stringify(nextSolved));
        } catch {}
      }
    } else {
      setSubmissionFeedback({ success: false, message: 'ACCESS DENIED // Invalid Flag Signature. Try again.' });
    }
  };

  const handleTestSqli = () => {
    if (sqliUser.includes("' OR") || sqliUser.includes("'=''") || sqliUser.includes("OR 1=1")) {
      setSqliResult({
        success: true,
        message: 'Authentication Successful! Welcome, Administrator.',
        flag: 'BH{sqli_auth_bypass_master_2026}'
      });
    } else {
      setSqliResult({
        success: false,
        message: 'Invalid username or password. Access rejected.',
      });
    }
  };

  const handleDecodeBase64 = () => {
    try {
      const decoded = atob(cipherInput.trim());
      setDecodedOutput(decoded);
    } catch {
      setDecodedOutput('Error: Invalid Base64 string.');
    }
  };

  const handleDnsQuery = () => {
    if (dnsQueryDomain.includes('flag.blackhat.io') || dnsQueryDomain.includes('blackhat.io')) {
      setDnsResult('TXT Record: "BH{dns_zone_transfer_osint_master}" (TTL: 300)');
    } else {
      setDnsResult('NXDOMAIN: No records found for specified domain.');
    }
  };

  const handleApiTest = () => {
    setApiResult({
      status: 200,
      clientIp: apiIp,
      ratelimitRemaining: 99,
      token: 'BH{api_rate_limit_ip_rotation_win}',
      message: 'Rate limit bypassed successfully via X-Forwarded-For IP rotation.'
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-full">
      {/* Left Column: Challenge List & Scoreboard */}
      <div className="lg:col-span-4 space-y-4">
        {/* Scoreboard Card */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-[var(--color-neon-cyan)]/30 flex items-center justify-between font-mono">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-lg bg-[var(--color-neon-cyan)]/15 text-[var(--color-neon-cyan)] border border-[var(--color-neon-cyan)]/30">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs text-slate-400">CTF OPERATOR SCORE</div>
              <div className="text-lg font-extrabold text-white">{totalScore} <span className="text-xs text-cyan-400">XP</span></div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">SOLVED</div>
            <div className="text-sm font-bold text-emerald-400">{solvedIds.length} / {CTF_CHALLENGES.length}</div>
          </div>
        </div>

        {/* Challenges Sidebar */}
        <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2.5 font-mono">
          <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
            <span>Available Challenges</span>
            <span className="text-[10px] text-cyan-400">Live Range</span>
          </div>

          <div className="space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto pr-1">
            {CTF_CHALLENGES.map((ch) => {
              const solved = solvedIds.includes(ch.id);
              const isSelected = ch.id === selectedChallengeId;
              return (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChallenge(ch.id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between ${
                    isSelected
                      ? 'bg-[var(--color-neon-cyan)]/15 border-[var(--color-neon-cyan)]/60 text-white shadow-[inset_0_0_12px_rgba(0,243,255,0.1)]'
                      : solved
                      ? 'bg-emerald-950/20 border-emerald-500/30 text-slate-300 hover:bg-emerald-950/30'
                      : 'bg-slate-950/60 border-white/5 text-slate-400 hover:text-white hover:bg-slate-950'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {solved ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      )}
                      <span className="text-xs font-bold truncate max-w-[160px]">{ch.title}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px]">
                      <span className={`px-1.5 py-0.5 rounded font-bold ${
                        ch.category === 'WEB' ? 'bg-cyan-500/20 text-cyan-300' :
                        ch.category === 'CRYPTO' ? 'bg-purple-500/20 text-purple-300' :
                        ch.category === 'OSINT' ? 'bg-emerald-500/20 text-emerald-300' :
                        ch.category === 'PWN' ? 'bg-rose-500/20 text-rose-300' : 'bg-amber-500/20 text-amber-300'
                      }`}>
                        {ch.category}
                      </span>
                      <span className="text-slate-400">{ch.points} XP</span>
                    </div>
                  </div>

                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    ch.difficulty === 'EASY' ? 'text-emerald-400 bg-emerald-950' :
                    ch.difficulty === 'MEDIUM' ? 'text-amber-400 bg-amber-950' :
                    ch.difficulty === 'HARD' ? 'text-rose-400 bg-rose-950' : 'text-purple-400 bg-purple-950'
                  }`}>
                    {ch.difficulty}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Column: Active Challenge Detail & Sandbox */}
      <div className="lg:col-span-8 space-y-4 flex flex-col">
        <div className="p-5 md:p-6 rounded-xl bg-slate-900/90 border border-white/10 space-y-5 flex-1 flex flex-col font-mono">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                  currentChallenge.category === 'WEB' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' :
                  currentChallenge.category === 'CRYPTO' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40' :
                  currentChallenge.category === 'OSINT' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' :
                  currentChallenge.category === 'PWN' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' : 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                }`}>
                  {currentChallenge.category} // {currentChallenge.difficulty}
                </span>
                <span className="text-xs text-amber-400 bg-amber-950 px-2 py-0.5 rounded border border-amber-800">
                  Reward: {currentChallenge.points} XP
                </span>
                {isSolved && (
                  <span className="text-xs text-emerald-400 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-800 flex items-center gap-1 font-bold">
                    <Check className="w-3.5 h-3.5" /> SOLVED
                  </span>
                )}
              </div>
              <h2 className="text-lg md:text-xl font-black text-white">{currentChallenge.title}</h2>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 font-bold uppercase">Mission Briefing:</span>
            <p className="text-xs md:text-sm text-slate-300 font-sans leading-relaxed bg-slate-950/70 p-4 rounded-lg border border-white/5">
              {currentChallenge.description}
            </p>
          </div>

          {/* Interactive Challenge Sandbox Harness */}
          <div className="space-y-3 flex-1">
            <span className="text-xs text-cyan-400 font-bold uppercase flex items-center gap-1.5">
              <Terminal className="w-4 h-4" /> Interactive Challenge Test Harness:
            </span>

            {/* Challenge 1: SQLi */}
            {currentChallenge.interactiveType === 'sqli' && (
              <div className="p-4 rounded-lg bg-slate-950 border border-cyan-500/30 space-y-3 text-xs">
                <div className="text-slate-400">Simulated Vulnerable Login Portal (/api/v1/auth/login)</div>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Username / Payload:</label>
                    <input
                      type="text"
                      value={sqliUser}
                      onChange={(e) => setSqliUser(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-cyan-300 font-mono text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Password:</label>
                    <input
                      type="text"
                      value={sqliPass}
                      onChange={(e) => setSqliPass(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <button
                    onClick={handleTestSqli}
                    className="px-4 py-2 rounded bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-2"
                  >
                    <Play className="w-3.5 h-3.5 fill-slate-950" /> Submit Authentication Query
                  </button>
                </div>

                {sqliResult && (
                  <div className={`p-3 rounded border font-mono text-xs ${sqliResult.success ? 'bg-emerald-950/50 border-emerald-500/40 text-emerald-300' : 'bg-rose-950/50 border-rose-500/40 text-rose-300'}`}>
                    <div>{sqliResult.message}</div>
                    {sqliResult.flag && <div className="mt-1 text-cyan-300 font-bold">Leaked Flag: {sqliResult.flag}</div>}
                  </div>
                )}
              </div>
            )}

            {/* Challenge 2: Decoder */}
            {currentChallenge.interactiveType === 'decoder' && (
              <div className="p-4 rounded-lg bg-slate-950 border border-purple-500/30 space-y-3 text-xs">
                <div className="text-slate-400">Base64 Decoder Utility</div>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">Encoded Ciphertext:</label>
                    <textarea
                      value={cipherInput}
                      onChange={(e) => setCipherInput(e.target.value)}
                      rows={2}
                      className="w-full bg-slate-900 border border-white/10 rounded p-2.5 text-purple-300 font-mono text-xs focus:outline-none focus:border-purple-400"
                    />
                  </div>
                  <button
                    onClick={handleDecodeBase64}
                    className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-500 text-white font-black text-xs uppercase tracking-wider transition-colors flex items-center gap-2"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" /> Decode Ciphertext
                  </button>
                </div>

                {decodedOutput && (
                  <div className="p-3 rounded border bg-purple-950/40 border-purple-500/40 text-purple-200 font-mono text-xs">
                    <span className="text-slate-400 block mb-1">Decoded Output:</span>
                    <span className="font-bold text-cyan-300">{decodedOutput}</span>
                  </div>
                )}
              </div>
            )}

            {/* Challenge 3: OSINT */}
            {currentChallenge.interactiveType === 'osint' && (
              <div className="p-4 rounded-lg bg-slate-950 border border-emerald-500/30 space-y-3 text-xs">
                <div className="text-slate-400">DNS Zone Transfer &amp; TXT Record Lookup</div>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={dnsQueryDomain}
                      onChange={(e) => setDnsQueryDomain(e.target.value)}
                      className="flex-1 bg-slate-900 border border-white/10 rounded px-3 py-2 text-emerald-300 font-mono text-xs focus:outline-none focus:border-emerald-400"
                    />
                    <button
                      onClick={handleDnsQuery}
                      className="px-4 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors"
                    >
                      Query DNS
                    </button>
                  </div>
                </div>

                {dnsResult && (
                  <div className="p-3 rounded border bg-emerald-950/50 border-emerald-500/40 text-emerald-300 font-mono text-xs">
                    {dnsResult}
                  </div>
                )}
              </div>
            )}

            {/* Challenge 4: PWN */}
            {currentChallenge.interactiveType === 'pwn' && (
              <div className="p-4 rounded-lg bg-slate-950 border border-rose-500/30 space-y-3 text-xs">
                <div className="text-slate-400">Stack Buffer Overflow &amp; Register Inspection</div>
                <div className="p-3 bg-slate-900 rounded font-mono text-[11px] text-slate-300 space-y-1">
                  <div>[RBP-0x20] buffer: 32 bytes</div>
                  <div>[RBP-0x08] saved frame pointer: 0x7ffd5a6b8910</div>
                  <div>[RBP+0x00] return address (RIP): <span className="text-rose-400 font-bold">0x00401162 (win)</span></div>
                </div>
                <p className="text-slate-400 text-xs font-sans">
                  The binary reads 48 bytes into a 32-byte buffer. Overwrite RIP with the address <code className="text-cyan-400">0x00401162</code> to trigger the hidden flag function.
                </p>
              </div>
            )}

            {/* Challenge 5: API */}
            {currentChallenge.interactiveType === 'api' && (
              <div className="p-4 rounded-lg bg-slate-950 border border-amber-500/30 space-y-3 text-xs">
                <div className="text-slate-400">API Rate Limiter &amp; IP Rotation Simulator</div>
                <div className="space-y-2">
                  <div>
                    <label className="text-[10px] text-slate-400 block mb-1">X-Forwarded-For Header IP:</label>
                    <input
                      type="text"
                      value={apiIp}
                      onChange={(e) => setApiIp(e.target.value)}
                      className="w-full bg-slate-900 border border-white/10 rounded px-3 py-2 text-amber-300 font-mono text-xs focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <button
                    onClick={handleApiTest}
                    className="px-4 py-2 rounded bg-amber-600 hover:bg-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider transition-colors"
                  >
                    Dispatch Request with Rotated IP
                  </button>
                </div>

                {apiResult && (
                  <div className="p-3 rounded border bg-amber-950/50 border-amber-500/40 text-amber-300 font-mono text-xs space-y-1">
                    <div>Status: HTTP {apiResult.status} OK</div>
                    <div>Rate Limit Remaining: {apiResult.ratelimitRemaining} requests</div>
                    <div className="text-cyan-300 font-bold">Admin Token: {apiResult.token}</div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Hint Section */}
          <div className="space-y-2">
            {!showHint ? (
              <button
                onClick={() => setShowHint(true)}
                className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 font-mono"
              >
                <HelpCircle className="w-4 h-4" /> Need a hint? Reveal operative clue
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-cyan-950/30 border border-cyan-500/30 text-xs text-cyan-300 font-mono flex items-start gap-2">
                <HelpCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block mb-0.5">Operative Hint:</span>
                  {currentChallenge.hint}
                </div>
              </div>
            )}
          </div>

          {/* Flag Submission Form */}
          <form onSubmit={handleFlagSubmit} className="space-y-3 pt-3 border-t border-white/10">
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500 font-mono text-xs">
                  FLAG:
                </div>
                <input
                  type="text"
                  value={flagInput}
                  onChange={(e) => setFlagInput(e.target.value)}
                  placeholder="BH{flag_string_here}"
                  className="w-full bg-slate-950 border border-white/20 rounded-lg pl-14 pr-3 py-2.5 text-white font-mono text-xs focus:outline-none focus:border-[var(--color-neon-cyan)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.5)]"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-[var(--color-neon-cyan)] hover:bg-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,243,255,0.3)] shrink-0"
              >
                <Send className="w-4 h-4 fill-slate-950" /> Submit Flag
              </button>
            </div>

            {submissionFeedback && (
              <div className={`p-3 rounded-lg border font-mono text-xs flex items-center gap-2 ${
                submissionFeedback.success
                  ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.15)]'
                  : 'bg-rose-950/60 border-rose-500/50 text-rose-300 shadow-[0_0_15px_rgba(244,63,94,0.15)]'
              }`}>
                {submissionFeedback.success ? <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />}
                <span>{submissionFeedback.message}</span>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
