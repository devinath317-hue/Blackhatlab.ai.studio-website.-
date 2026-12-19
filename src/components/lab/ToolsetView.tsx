import React, { useState } from 'react';

export function ToolsetView() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [mode, setMode] = useState<'b64-enc' | 'b64-dec' | 'url-enc' | 'url-dec'>('b64-enc');

  const processData = () => {
    try {
      if (mode === 'b64-enc') setOutput(btoa(input));
      if (mode === 'b64-dec') setOutput(atob(input));
      if (mode === 'url-enc') setOutput(encodeURIComponent(input));
      if (mode === 'url-dec') setOutput(decodeURIComponent(input));
    } catch (e) {
      setOutput('ERROR: Invalid Input');
    }
  };

  return (
    <div className="panel p-6 h-full flex flex-col gap-6 animate-in fade-in">
      <div>
        <h3 className="text-lg font-bold text-[var(--color-neon-cyan)] mb-2 font-mono">ENCODER/DECODER</h3>
        <p className="text-sm opacity-70">Client-side processing of payloads and hashes.</p>
      </div>
      
      <div className="flex gap-2 font-mono text-sm overflow-x-auto pb-2">
        <button onClick={() => setMode('b64-enc')} className={`px-4 py-2 border rounded whitespace-nowrap ${mode === 'b64-enc' ? 'bg-[var(--color-neon-cyan)]/20 border-[var(--color-neon-cyan)] text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>Base64 Encode</button>
        <button onClick={() => setMode('b64-dec')} className={`px-4 py-2 border rounded whitespace-nowrap ${mode === 'b64-dec' ? 'bg-[var(--color-neon-cyan)]/20 border-[var(--color-neon-cyan)] text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>Base64 Decode</button>
        <button onClick={() => setMode('url-enc')} className={`px-4 py-2 border rounded whitespace-nowrap ${mode === 'url-enc' ? 'bg-[var(--color-neon-cyan)]/20 border-[var(--color-neon-cyan)] text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>URL Encode</button>
        <button onClick={() => setMode('url-dec')} className={`px-4 py-2 border rounded whitespace-nowrap ${mode === 'url-dec' ? 'bg-[var(--color-neon-cyan)]/20 border-[var(--color-neon-cyan)] text-white' : 'border-white/10 text-gray-400 hover:text-white'}`}>URL Decode</button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
        <div className="flex flex-col gap-2">
          <label className="text-xs font-mono text-gray-400 uppercase">Input Payload</label>
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter raw data here..."
            className="flex-1 w-full bg-black/50 border border-white/10 rounded p-4 font-mono text-sm resize-none focus:outline-none focus:border-[var(--color-neon-cyan)] transition-colors"
          ></textarea>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-xs font-mono text-[var(--color-neon-magenta)] uppercase">Output</label>
          <textarea 
            readOnly
            value={output}
            placeholder="Result..."
            className="flex-1 w-full bg-[#110515]/50 border border-[var(--color-neon-magenta)]/30 text-[var(--color-neon-magenta)] rounded p-4 font-mono text-sm resize-none focus:outline-none"
          ></textarea>
        </div>
      </div>

      <button onClick={processData} className="w-full py-4 bg-white/5 hover:bg-white/10 border border-white/20 rounded font-mono font-bold tracking-widest text-[var(--color-neon-cyan)] transition-colors">
        EXECUTE TRANSLATION
      </button>
    </div>
  );
}
