import React, { useState, useEffect, useRef } from 'react';
import { Terminal, Play, Square } from 'lucide-react';

export function TerminalView() {
  const [logs, setLogs] = useState<string[]>([
    '[SYS] Initializing automated lab environment...',
    '[SYS] Connecting to testing hypervisor...',
    '[OUT] Connection established. Lab instance ready.',
    'root@blackhat:~$ '
  ]);
  const [isRunning, setIsRunning] = useState(false);
  const [selectedTool, setSelectedTool] = useState('NMAP');
  const logsEndRef = useRef<HTMLDivElement>(null);

  const tools = [
    { id: 'NMAP', desc: 'Network mapper & port scanner' },
    { id: 'DIRB', desc: 'Web content scanner' },
    { id: 'SQLMAP', desc: 'Automatic SQL injection' },
    { id: 'MSFCONSOLE', desc: 'Metasploit exploit framework' }
  ];

  const scrollToBottom = () => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [logs]);

  const runTool = () => {
    if (isRunning) return;
    setIsRunning(true);
    setLogs(prev => [...prev, `[CMD] Executing ${selectedTool} against target...`]);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (selectedTool === 'NMAP') {
        if (step === 1) setLogs(prev => [...prev, '[OUT] Starting Nmap 7.93 ( https://nmap.org )']);
        if (step === 2) setLogs(prev => [...prev, '[OUT] Nmap scan report for 10.10.10.25']);
        if (step === 3) setLogs(prev => [...prev, '[OUT] Host is up (0.041s latency).']);
        if (step === 4) setLogs(prev => [...prev, '[OUT] PORT   STATE SERVICE']);
        if (step === 5) setLogs(prev => [...prev, '[OUT] 22/tcp open  ssh']);
        if (step === 6) setLogs(prev => [...prev, '[OUT] 80/tcp open  http']);
        if (step === 7) {
          setLogs(prev => [...prev, '[SYS] Scan completed in 1.42 seconds.', 'root@blackhat:~$ ']);
          setIsRunning(false);
          clearInterval(interval);
        }
      } else if (selectedTool === 'DIRB') {
        if (step === 1) setLogs(prev => [...prev, '[OUT] Starting DIRB v2.22']);
        if (step === 2) setLogs(prev => [...prev, '[OUT] URL_BASE: http://10.10.10.25/']);
        if (step === 3) setLogs(prev => [...prev, '[OUT] WORDLIST_FILES: common.txt']);
        if (step === 4) setLogs(prev => [...prev, '[OUT] + http://10.10.10.25/admin (CODE:403|SIZE:277)']);
        if (step === 5) setLogs(prev => [...prev, '[OUT] + http://10.10.10.25/login (CODE:200|SIZE:1542)']);
        if (step === 6) {
          setLogs(prev => [...prev, '[SYS] Directory bruteforce complete.', 'root@blackhat:~$ ']);
          setIsRunning(false);
          clearInterval(interval);
        }
      } else {
        if (step === 1) setLogs(prev => [...prev, `[OUT] Initializing ${selectedTool} engine...`]);
        if (step === 2) setLogs(prev => [...prev, '[OUT] Targeting isolated lab network...']);
        if (step === 3) setLogs(prev => [...prev, '[OUT] Exploitation failed. Target patched.']);
        if (step === 4) {
          setLogs(prev => [...prev, '[SYS] Operation terminated.', 'root@blackhat:~$ ']);
          setIsRunning(false);
          clearInterval(interval);
        }
      }
    }, 800);
  };

  const stopTool = () => {
    setIsRunning(false);
    setLogs(prev => [...prev, '[SYS] User interrupted operation.', 'root@blackhat:~$ ']);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 h-full">
      <div className="panel p-4 flex flex-col gap-4 lg:col-span-1">
        <h3 className="text-xs font-mono text-[var(--color-neon-magenta)] uppercase">Arsenal Selection</h3>
        <div className="space-y-2 flex-1 overflow-y-auto">
          {tools.map(tool => (
            <button
              key={tool.id}
              onClick={() => !isRunning && setSelectedTool(tool.id)}
              disabled={isRunning}
              className={`w-full text-left p-3 border rounded transition-all ${
                selectedTool === tool.id 
                  ? 'border-[var(--color-neon-cyan)] bg-[var(--color-neon-cyan)]/10 shadow-[0_0_10px_rgba(0,243,255,0.1)]' 
                  : 'border-[var(--color-border-glass)] opacity-60 hover:opacity-100 hover:bg-white/5'
              } ${isRunning ? 'cursor-not-allowed opacity-30' : ''}`}
            >
              <div className={`font-bold text-sm ${selectedTool === tool.id ? 'text-[var(--color-neon-cyan)]' : 'text-white'}`}>
                {tool.id}
              </div>
              <div className="text-[10px] opacity-60 mt-1 font-mono">{tool.desc}</div>
            </button>
          ))}
        </div>

        <div className="pt-4 border-t border-[var(--color-border-glass)] flex gap-2">
          {!isRunning ? (
            <button 
              onClick={runTool}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-[var(--color-neon-cyan)] text-black font-black uppercase text-xs tracking-tighter shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_25px_rgba(0,243,255,0.5)] transition-shadow rounded"
            >
              <Play className="w-4 h-4" /> Launch
            </button>
          ) : (
            <button 
              onClick={stopTool}
              className="flex-1 flex items-center justify-center gap-2 py-3 bg-[var(--color-neon-magenta)] text-white font-black uppercase text-xs tracking-tighter shadow-[0_0_15px_rgba(255,0,229,0.3)] hover:shadow-[0_0_25px_rgba(255,0,229,0.5)] transition-shadow rounded"
            >
              <Square className="w-4 h-4 fill-current" /> Abort
            </button>
          )}
        </div>
      </div>

      <div className="panel p-0 flex flex-col lg:col-span-3 bg-[#0a0a0f] border-[var(--color-border-glass)] overflow-hidden h-full">
        <div className="flex items-center gap-2 px-4 py-2 border-b border-[var(--color-border-glass)] bg-white/5">
          <Terminal className="w-4 h-4 text-[var(--color-neon-cyan)]" />
          <span className="text-[10px] font-mono text-[var(--color-neon-cyan)] uppercase">Terminal Emulator // Target: 10.10.10.25</span>
        </div>
        <div className="flex-1 p-4 overflow-y-auto font-mono text-xs md:text-sm space-y-1">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-2 break-all">
              {log.startsWith('[SYS]') && <span className="text-[var(--color-neon-magenta)] shrink-0">[SYS]</span>}
              {log.startsWith('[OUT]') && <span className="text-gray-400 shrink-0">[OUT]</span>}
              {log.startsWith('[CMD]') && <span className="text-yellow-400 shrink-0">[CMD]</span>}
              {!log.startsWith('[SYS]') && !log.startsWith('[OUT]') && !log.startsWith('[CMD]') && !log.startsWith('root@') ? (
                <span className="text-white ml-10">{log}</span>
              ) : (
                <span className={
                  log.startsWith('root@') ? 'text-emerald-400' : 
                  log.startsWith('[CMD]') ? 'text-yellow-400' : 'text-gray-300'
                }>
                  {log.replace(/^\[.*?\]\s*/, '')}
                  {log.startsWith('root@') && i === logs.length - 1 && !isRunning && <span className="animate-pulse">_</span>}
                </span>
              )}
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>
    </div>
  );
}
