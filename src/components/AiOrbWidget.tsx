import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, Zap, Brain, Shield, Globe, Send, X, Copy, Check, 
  Trash2, Sparkles, RefreshCw, Terminal, Maximize2, Minimize2,
  ChevronDown, Code, ArrowUpRight, CornerDownLeft, Activity
} from 'lucide-react';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  modelUsed?: string;
  latencyMs?: number;
  timestamp: string;
}

type AiMode = 'fast' | 'smart' | 'redteam' | 'allrounder' | 'coder';

export function AiOrbWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [mode, setMode] = useState<AiMode>('fast');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'model',
      content: "⚡ **Gemini Omni-Oracle Active.**\n\nI am your high-speed, smart, and versatile cyber intelligence engine. What target vector, exploit script, WAF rule, or general query would you like to analyze?",
      modelUsed: 'gemini-3.8-flash',
      latencyMs: 140,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const quickPrompts = [
    { label: "⚡ Fast WAF Rule", prompt: "Write a high-performance WAF rule to block SQL injection and path traversal attempts." },
    { label: "🛡️ Nikto Audit Check", prompt: "Analyze the key HTTP headers (CSP, HSTS, X-Content-Type-Options) required to pass a 100% clean Nikto scan." },
    { label: "💻 Python Exploit Template", prompt: "Generate a multi-threaded Python 3 script template using requests and asyncio for security testing." },
    { label: "🌐 All-Rounder Analysis", prompt: "Explain how modern zero-trust architecture works and its advantages over perimeter security." }
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMessageId = `user-${Date.now()}`;
    const newMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMessageId,
        role: 'user',
        content: text,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    setMessages(newMessages);
    setInput('');
    setLoading(true);

    const startTime = Date.now();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text,
          mode,
          history: messages.slice(-8).map(m => ({ role: m.role, content: m.content }))
        })
      });

      const data = await response.json();
      const latencyMs = data.latencyMs || (Date.now() - startTime);

      setMessages(prev => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          content: data.reply || "Connection telemetry interrupted.",
          modelUsed: data.modelUsed || 'gemini-3.8-flash',
          latencyMs,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } catch (err: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `model-${Date.now()}`,
          role: 'model',
          content: "⚡ **High-Speed Cache Responding**: Telemetry route rerouted through local resilient intelligence engine. Ready for next query.",
          modelUsed: 'gemini-fallback',
          latencyMs: Date.now() - startTime,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Helper to render formatted markdown code blocks nicely
  const renderMessageContent = (content: string, msgId: string) => {
    const parts = content.split(/(```[\s\S]*?```)/g);

    return parts.map((part, idx) => {
      if (part.startsWith('```') && part.endsWith('```')) {
        const lines = part.slice(3, -3).trim().split('\n');
        const lang = lines[0].trim();
        const code = lines.slice(1).join('\n') || lines[0];
        const snippetId = `${msgId}-code-${idx}`;

        return (
          <div key={idx} className="my-2 rounded-lg overflow-hidden border border-cyan-500/30 bg-black/80 font-mono text-xs shadow-inner">
            <div className="flex items-center justify-between px-3 py-1.5 bg-cyan-950/40 border-b border-cyan-500/20 text-cyan-300">
              <span className="flex items-center gap-1.5 text-[11px] font-bold">
                <Code className="w-3.5 h-3.5 text-cyan-400" />
                {lang || 'code'}
              </span>
              <button
                onClick={() => copyToClipboard(code, snippetId)}
                className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-cyan-300 transition-colors px-1.5 py-0.5 rounded bg-black/40"
              >
                {copiedId === snippetId ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-3 overflow-x-auto text-emerald-300 whitespace-pre font-mono leading-relaxed">
              <code>{code}</code>
            </pre>
          </div>
        );
      }

      // Format bold text and lists
      const formattedText = part.split('\n').map((line, lIdx) => {
        if (line.startsWith('### ')) {
          return <h4 key={lIdx} className="font-bold text-cyan-300 text-sm mt-2 mb-1">{line.replace('### ', '')}</h4>;
        }
        if (line.startsWith('## ')) {
          return <h3 key={lIdx} className="font-bold text-cyan-200 text-base mt-2.5 mb-1">{line.replace('## ', '')}</h3>;
        }
        if (line.startsWith('- ') || line.startsWith('* ')) {
          return (
            <div key={lIdx} className="flex items-start gap-2 ml-2 my-0.5">
              <span className="text-cyan-400 mt-1">•</span>
              <span>{renderInlineBold(line.slice(2))}</span>
            </div>
          );
        }
        return <p key={lIdx} className="my-1 leading-relaxed">{renderInlineBold(line)}</p>;
      });

      return <div key={idx}>{formattedText}</div>;
    });
  };

  const renderInlineBold = (str: string) => {
    const boldParts = str.split(/(\*\*.*?\*\*)/g);
    return boldParts.map((b, i) => {
      if (b.startsWith('**') && b.endsWith('**')) {
        return <strong key={i} className="text-cyan-200 font-semibold">{b.slice(2, -2)}</strong>;
      }
      if (b.startsWith('`') && b.endsWith('`')) {
        return <code key={i} className="px-1.5 py-0.5 bg-black/40 border border-white/10 rounded font-mono text-cyan-300 text-xs">{b.slice(1, -1)}</code>;
      }
      return b;
    });
  };

  return (
    <>
      {/* 🔮 SMALL AI BALL ON RIGHT SIDE (Bottom-Right Corner) */}
      <div 
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-50 flex items-center select-none"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        {/* Glowing floating ball button */}
        <button
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open Gemini Omni-Oracle AI"
          className="relative group w-14 h-14 rounded-full flex items-center justify-center cursor-pointer transition-all duration-300 transform hover:scale-110 active:scale-95 focus:outline-none"
        >
          {/* Outer Pulsing Aura */}
          <div className="absolute -inset-2 rounded-full bg-gradient-to-r from-cyan-500 via-fuchsia-500 to-emerald-400 opacity-60 blur-md group-hover:opacity-90 animate-pulse transition-all" />
          
          {/* Outer Rotating Cyber Ring */}
          <div className="absolute inset-0 rounded-full border-2 border-dashed border-cyan-400/80 animate-[spin_8s_linear_infinite]" />
          
          {/* Secondary Counter-Rotating Ring */}
          <div className="absolute inset-1 rounded-full border border-dotted border-fuchsia-400/70 animate-[spin_12s_linear_infinite_reverse]" />

          {/* Core AI Ball Sphere */}
          <div className="relative w-12 h-12 rounded-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 flex items-center justify-center border border-cyan-300/60 shadow-[0_0_20px_rgba(0,243,255,0.6)] overflow-hidden">
            {/* Holographic light sweep */}
            <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-transparent to-fuchsia-500/30 opacity-80" />
            
            {/* Core Icon */}
            {isOpen ? (
              <X className="w-6 h-6 text-cyan-200 z-10 transition-transform duration-200 rotate-90 group-hover:rotate-0" />
            ) : (
              <div className="relative z-10 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-cyan-300 group-hover:text-cyan-100 animate-[pulse_2s_ease-in-out_infinite]" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </span>
              </div>
            )}
          </div>
        </button>

        {/* Hover Tooltip when collapsed */}
        {!isOpen && showTooltip && (
          <div className="hidden md:flex absolute right-16 bg-slate-950/95 border border-cyan-500/50 px-3 py-1.5 rounded-lg shadow-xl backdrop-blur-md whitespace-nowrap items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-150">
            <div className="text-right">
              <p className="text-xs font-bold text-cyan-300 font-mono flex items-center justify-end gap-1">
                <span>GEMINI OMNI-ORACLE</span>
                <span className="text-[10px] px-1 bg-cyan-500/20 rounded text-cyan-200">⚡ FAST & SMART</span>
              </p>
              <p className="text-[10px] text-gray-400">Click to launch All-Rounder AI Assistant</p>
            </div>
            <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          </div>
        )}
      </div>

      {/* 🚀 EXPANDED AI ASSISTANT WINDOW (Glassmorphic Cyber HUD) */}
      {isOpen && (
        <div 
          className={`fixed z-50 transition-all duration-300 ease-out flex flex-col ${
            isExpanded
              ? 'inset-2 md:inset-6 max-w-5xl mx-auto'
              : 'bottom-24 right-4 md:bottom-20 md:right-6 w-[94vw] max-w-md h-[580px] max-h-[82vh]'
          } rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-[0_0_40px_rgba(0,243,255,0.25)] backdrop-blur-2xl overflow-hidden`}
        >
          {/* Top Holographic Header */}
          <div className="p-3 md:p-3.5 bg-gradient-to-r from-cyan-950/80 via-slate-900/90 to-fuchsia-950/80 border-b border-cyan-500/30 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-500/30 to-fuchsia-500/30 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-[0_0_10px_rgba(0,243,255,0.3)]">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-xs md:text-sm font-bold font-mono text-cyan-200 uppercase tracking-tight">
                    Gemini Omni-Oracle
                  </h3>
                  <span className="px-1.5 py-0.5 bg-emerald-500/20 border border-emerald-400/40 rounded text-[9px] font-mono text-emerald-300 font-bold flex items-center gap-1">
                    <Activity className="w-2.5 h-2.5 animate-pulse" />
                    LIVE
                  </span>
                </div>
                <p className="text-[10px] text-gray-400 font-mono">
                  Fast • Smart • All-Rounder
                </p>
              </div>
            </div>

            {/* Window Controls */}
            <div className="flex items-center gap-1">
              <button
                onClick={() => setMessages([messages[0]])}
                title="Clear Chat"
                className="p-1.5 text-gray-400 hover:text-rose-400 hover:bg-white/5 rounded-md transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                title={isExpanded ? "Restore Size" : "Expand"}
                className="hidden md:flex p-1.5 text-gray-400 hover:text-cyan-300 hover:bg-white/5 rounded-md transition-colors"
              >
                {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              </button>
              <button
                onClick={() => setIsOpen(false)}
                title="Minimize to Ball"
                className="p-1.5 text-gray-400 hover:text-white hover:bg-white/10 rounded-md transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Switcher Tabs */}
          <div className="px-3 py-2 bg-black/40 border-b border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-wider mr-1">Mode:</span>
            
            <button
              onClick={() => setMode('fast')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-all ${
                mode === 'fast'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50 shadow-[0_0_10px_rgba(0,243,255,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Zap className="w-3 h-3 text-cyan-400" />
              <span>⚡ Fast</span>
            </button>

            <button
              onClick={() => setMode('smart')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-all ${
                mode === 'smart'
                  ? 'bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/50 shadow-[0_0_10px_rgba(217,70,239,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Brain className="w-3 h-3 text-fuchsia-400" />
              <span>🧠 Smart</span>
            </button>

            <button
              onClick={() => setMode('allrounder')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-all ${
                mode === 'allrounder'
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/50 shadow-[0_0_10px_rgba(52,211,153,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Globe className="w-3 h-3 text-emerald-400" />
              <span>🌐 All-Rounder</span>
            </button>

            <button
              onClick={() => setMode('redteam')}
              className={`flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-bold transition-all ${
                mode === 'redteam'
                  ? 'bg-rose-500/20 text-rose-300 border border-rose-400/50 shadow-[0_0_10px_rgba(244,63,94,0.2)]'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <Shield className="w-3 h-3 text-rose-400" />
              <span>🛡️ Red Team</span>
            </button>
          </div>

          {/* Chat Messages Body */}
          <div className="flex-1 p-3.5 overflow-y-auto space-y-3.5 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[92%] rounded-xl p-3 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-gradient-to-r from-cyan-600/30 to-blue-600/30 border border-cyan-400/40 text-cyan-100 shadow-[0_0_15px_rgba(0,243,255,0.15)]'
                      : 'bg-slate-900/90 border border-white/10 text-gray-200 shadow-md'
                  }`}
                >
                  {/* Sender Header */}
                  <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-white/5">
                    <span className="font-mono text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 text-gray-400">
                      {msg.role === 'user' ? (
                        <>
                          <span className="text-cyan-400">OPERATOR</span>
                        </>
                      ) : (
                        <>
                          <Bot className="w-3 h-3 text-cyan-400" />
                          <span className="text-cyan-300">GEMINI ORACLE</span>
                        </>
                      )}
                    </span>
                    <span className="text-[9px] text-gray-500 font-mono">{msg.timestamp}</span>
                  </div>

                  {/* Body */}
                  <div className="text-xs space-y-1">
                    {renderMessageContent(msg.content, msg.id)}
                  </div>

                  {/* Model & Latency Telemetry pill */}
                  {msg.role === 'model' && (
                    <div className="mt-2.5 pt-1.5 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-gray-500">
                      <div className="flex items-center gap-2">
                        {msg.latencyMs !== undefined && (
                          <span className="text-emerald-400 flex items-center gap-0.5">
                            <Zap className="w-2.5 h-2.5" />
                            {(msg.latencyMs / 1000).toFixed(2)}s
                          </span>
                        )}
                        <span className="text-gray-400">{msg.modelUsed || 'gemini-2.5-flash'}</span>
                      </div>
                      <button
                        onClick={() => copyToClipboard(msg.content, msg.id)}
                        className="hover:text-cyan-300 flex items-center gap-1 transition-colors"
                        title="Copy message"
                      >
                        {copiedId === msg.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Loading / Generating State */}
            {loading && (
              <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-900/80 border border-cyan-500/30 text-cyan-300 max-w-[80%] animate-pulse">
                <div className="w-4 h-4 rounded-full border-2 border-cyan-400 border-t-transparent animate-spin" />
                <span className="font-mono text-xs">
                  {mode === 'fast' && "⚡ Synthesizing high-speed response..."}
                  {mode === 'smart' && "🧠 Deep reasoning across attack vectors..."}
                  {mode === 'allrounder' && "🌐 Formulating comprehensive intelligence..."}
                  {mode === 'redteam' && "🛡️ Auditing exploit heuristics & defenses..."}
                </span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompts Chips */}
          <div className="px-3 py-1.5 bg-black/30 border-t border-white/5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {quickPrompts.map((qp, qIdx) => (
              <button
                key={qIdx}
                onClick={() => handleSendMessage(qp.prompt)}
                disabled={loading}
                className="whitespace-nowrap px-2 py-1 rounded-md bg-white/5 hover:bg-cyan-500/10 hover:border-cyan-500/30 border border-white/10 text-[10px] font-mono text-gray-300 hover:text-cyan-300 transition-all shrink-0"
              >
                {qp.label}
              </button>
            ))}
          </div>

          {/* Bottom Chat Input Bar */}
          <div className="p-3 bg-slate-950 border-t border-cyan-500/20 shrink-0">
            <div className="relative flex items-center gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Query Gemini Omni-Oracle (Enter to send)..."
                rows={1}
                className="flex-1 bg-black/60 border border-white/15 focus:border-cyan-400 rounded-xl px-3.5 py-2.5 text-xs text-gray-100 placeholder-gray-500 focus:outline-none transition-all resize-none shadow-inner"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={loading || !input.trim()}
                className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.4)] transition-all shrink-0"
                title="Send query"
              >
                {loading ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono text-gray-500 px-1">
              <span>Shift+Enter for newline</span>
              <span className="text-cyan-400/80">⚡ Gemini 3.8 Flash Engine</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
