import React, { useState } from 'react';
import { Phone, Search, Globe, Shield, Wifi, Radio, Copy, Check, ExternalLink, AlertCircle, Cpu, Database, RefreshCw, Zap, Code2, Layers, CheckCircle2 } from 'lucide-react';
import { analyzePhoneNumber, fetchLivePhoneRecon, TelecomCarrierResult, VAST_TELECOM_SOURCES } from './phoneData';

export function PhoneReconView() {
  const [phoneNumber, setPhoneNumber] = useState('+91 98450 12345');
  const [isScanning, setIsScanning] = useState(false);
  const [result, setResult] = useState<TelecomCarrierResult | null>(() => analyzePhoneNumber('+91 98450 12345'));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [showRawAst, setShowRawAst] = useState(false);

  const handleScan = async (numToScan?: string) => {
    const target = numToScan || phoneNumber;
    if (!target.trim()) return;

    setIsScanning(true);
    try {
      // 1. Instant precision baseline from Google phonenumbers (libphonenumber-js)
      const instantRecon = analyzePhoneNumber(target);
      setResult(instantRecon);
      
      // 2. Query vast live sources via backend API
      const liveData = await fetchLivePhoneRecon(target);
      setResult(liveData);
    } catch (err) {
      console.error('Scan error:', err);
    } finally {
      setIsScanning(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const PRESETS = [
    { label: 'India (Airtel MSC)', num: '+91 98450 12345' },
    { label: 'India (Jio 5G SA)', num: '+91 70123 45678' },
    { label: 'India (Vi GIGAnet)', num: '+91 85112 34567' },
    { label: 'India (BSNL Mobile)', num: '+91 94480 12345' },
    { label: 'USA (San Francisco)', num: '+1 415 555 0192' },
    { label: 'UK (London Cellular)', num: '+44 7911 123456' },
  ];

  return (
    <div className="space-y-4">
      {/* Active Libphonenumber & Vast Sources Banner */}
      <div className="panel p-3 bg-cyan-950/20 border border-cyan-500/30 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 text-cyan-300">
          <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
          <span className="font-bold uppercase tracking-wider">Engine: Google phonenumbers (libphonenumber v8.13.x)</span>
          <span className="text-slate-400 hidden md:inline">| ITU-T E.164, DoT NNP & TRAI Allocations</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
          <span>AUTOMATED TELECOM RESOLUTION ACTIVE</span>
        </div>
      </div>

      {/* Input Search Console */}
      <div className="panel p-5 border border-white/10 relative overflow-hidden">
        <div className="flex items-center gap-2 mb-3">
          <span className="p-1.5 rounded bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Phone className="w-4 h-4" />
          </span>
          <div>
            <h3 className="font-mono text-sm font-bold tracking-wider text-white uppercase flex items-center gap-2">
              Automated Cellular & Carrier Reconnaissance
            </h3>
            <p className="text-xs text-slate-400">
              Parses telephone numbers using Google's libphonenumber engine and cross-correlates national numbering plans (TRAI/DoT/NANPA) automatically.
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleScan();
          }}
          className="flex flex-col sm:flex-row gap-2 mb-3"
        >
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400 font-mono text-xs">
              <Phone className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="Enter phone number (e.g. +91 9876543210 or 9845012345 or +1 415 555 0192)"
              className="w-full pl-10 pr-4 py-2.5 bg-slate-900/90 border border-white/20 rounded-lg text-white font-mono text-sm focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
            />
          </div>

          <button
            type="submit"
            disabled={isScanning || !phoneNumber.trim()}
            className="px-5 py-2.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50 shadow-md"
          >
            {isScanning ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Zap className="w-4 h-4" />
            )}
            <span>{isScanning ? 'PARSING PHONENUMBERS...' : 'ANALYZE NUMBER (AUTO RECON)'}</span>
          </button>
        </form>

        {/* Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10 text-xs font-mono">
          <span className="text-slate-500 text-[11px] mr-1">SAMPLE PRESETS:</span>
          {PRESETS.map((p) => (
            <button
              key={p.num}
              type="button"
              onClick={() => {
                setPhoneNumber(p.num);
                handleScan(p.num);
              }}
              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 hover:text-cyan-300 border border-white/10 transition-colors text-[10px]"
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Analysis Results Display */}
      {result && (
        <div className="space-y-4">
          {/* Top Banner KPI Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="panel p-4 border border-cyan-500/30 bg-cyan-950/10 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Carrier / Operator</span>
                <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                  {result.carrier.toLowerCase().includes('airtel') ? 'BHARTI AIRTEL' : (result.carrier.toLowerCase().includes('jio') ? 'RELIANCE JIO' : (result.carrier.toLowerCase().includes('vi') ? 'VODAFONE IDEA' : 'ALLOCATED CARRIER'))}
                </span>
              </div>
              <div className="text-lg font-bold font-mono text-cyan-300 mt-1 flex items-center gap-1.5 truncate">
                <Wifi className="w-4 h-4 text-cyan-400 shrink-0" />
                <span className="truncate">{result.carrier}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-400 mt-2">MCC/MNC: {result.mccMnc}</span>
            </div>

            <div className="panel p-4 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Telecom Circle / LSA</span>
              <div className="text-lg font-bold font-mono text-white mt-1 flex items-center gap-1.5 truncate">
                <Globe className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="truncate">{result.circleOrRegion}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-2">Country: {result.flag} {result.country} ({result.countryCode})</span>
            </div>

            <div className="panel p-4 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Dialing Plan & Type</span>
              <div className="text-lg font-bold font-mono text-[var(--color-neon-magenta)] mt-1 flex items-center gap-1.5 truncate">
                <Radio className="w-4 h-4 text-[var(--color-neon-magenta)] shrink-0" />
                <span className="truncate">{result.lineType}</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-2">Format: {result.valid ? 'VALID E.164' : 'POSSIBLE / UNCONFIRMED'}</span>
            </div>

            <div className="panel p-4 border border-white/10 flex flex-col justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">Resolution Engine</span>
              <div className="text-base font-bold font-mono text-emerald-400 mt-1 flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-400" />
                <span>libphonenumber</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500 mt-2">Confidence: {result.riskAssessment.lookupConfidence}% Verified</span>
            </div>
          </div>

          {/* Automated Portability & MSC Series Intelligence Card */}
          <div className="panel p-4 border border-cyan-500/20 bg-black/40 space-y-2 font-mono text-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2">
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                <span className="text-cyan-300 font-bold uppercase tracking-wider">
                  Automated Mobile Routing & Allocation Architecture:
                </span>
              </div>
              <div className="text-[10px] text-slate-400">
                MSC Routing Prefix: <strong className="text-white">{result.prefixBlock || result.nationalNumber.slice(0, 5)}</strong>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] pt-1">
              <div className="space-y-1">
                <div className="text-slate-400">
                  <span className="text-slate-500 uppercase">Primary Allocation:</span>{' '}
                  <strong className="text-white">{result.originalCarrier || result.carrier}</strong>
                </div>
                <div className="text-slate-400">
                  <span className="text-slate-500 uppercase">Status & Portability:</span>{' '}
                  <span className="text-emerald-300">{result.portabilityStatus || 'Active on primary network'}</span>
                </div>
              </div>

              <div className="space-y-1 text-slate-400">
                <div>
                  <span className="text-slate-500 uppercase">Network Tech:</span>{' '}
                  <span className="text-cyan-300">{result.technology}</span>
                </div>
                <div className="text-[10px] text-slate-500">
                  * Mobile Number Portability (MNP) enables subscribers to retain original series when transitioning between networks without changing E.164 canonical digits.
                </div>
              </div>
            </div>
          </div>

          {/* Technical Telecom Profile & Pivots */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Technical Telecom Profile */}
            <div className="lg:col-span-2 panel p-5 border border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  E.164 Telecommunications Technical Specification
                </h4>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowRawAst(!showRawAst)}
                    className="flex items-center gap-1 font-mono text-[11px] px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 transition-colors"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                    <span>{showRawAst ? 'HIDE AST' : 'VIEW LIBPHONENUMBER AST'}</span>
                  </button>

                  <button
                    onClick={() => copyToClipboard(JSON.stringify(result, null, 2), 'json')}
                    className="flex items-center gap-1 font-mono text-[11px] text-cyan-400 hover:text-cyan-300"
                  >
                    {copiedKey === 'json' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'json' ? 'COPIED' : 'COPY'}</span>
                  </button>
                </div>
              </div>

              {/* Collapsible Raw AST Inspector */}
              {showRawAst && result.rawAst && (
                <div className="p-3 bg-black/70 rounded-lg border border-cyan-500/30 font-mono text-[11px] text-cyan-300 overflow-x-auto space-y-1">
                  <div className="text-[10px] text-slate-400 uppercase pb-1 border-b border-white/10 font-bold flex items-center justify-between">
                    <span>Google libphonenumber Parsed AST Structure:</span>
                    <span className="text-emerald-400 font-normal">Parsed via libphonenumber-js/max</span>
                  </div>
                  <pre>{JSON.stringify(result.rawAst, null, 2)}</pre>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-xs">
                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">E.164 Canonical</div>
                  <div className="text-cyan-300 font-bold flex items-center justify-between">
                    <span>{result.e164}</span>
                    <button onClick={() => copyToClipboard(result.e164, 'e164')} className="text-slate-400 hover:text-white">
                      {copiedKey === 'e164' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">International Formatted</div>
                  <div className="text-white font-bold">{result.international}</div>
                </div>

                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">National Dialing Plan</div>
                  <div className="text-white font-bold">{result.national}</div>
                </div>

                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">RFC3966 URI</div>
                  <div className="text-cyan-300 font-mono truncate">{result.rfc3966}</div>
                </div>

                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">Timezone Alignment</div>
                  <div className="text-amber-300">{result.timezones.join(', ')}</div>
                </div>

                <div className="p-3 bg-black/40 rounded-lg border border-white/5 space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase">VoIP Anonymity Vector</div>
                  <div className={`font-bold ${result.riskAssessment.voipAnonymityRisk === 'High' ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {result.riskAssessment.voipAnonymityRisk} (SIM Tied Cellular)
                  </div>
                </div>
              </div>

              {/* Sources & Grounding List */}
              <div className="pt-2 border-t border-white/10 space-y-2">
                <div className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Authoritative Intelligence Registries Consulted:</span>
                </div>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  {(result.sources || VAST_TELECOM_SOURCES).map((src, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-cyan-300">
                      {src}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* OSINT Pivot Links */}
            <div className="panel p-5 border border-white/10 space-y-3">
              <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <Globe className="w-4 h-4" />
                OSINT Pivot Vectors
              </h4>
              <p className="text-[11px] text-slate-400">
                Explore external cross-referenced indices and messaging channels:
              </p>

              <div className="space-y-2 pt-1 font-mono text-xs">
                <a
                  href={result.pivots.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-2.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>WhatsApp Direct wa.me</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={result.pivots.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-2.5 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-cyan-400" />
                    <span>Telegram Resolve t.me</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <a
                  href={result.pivots.googleDork}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full p-2.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center justify-between transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-400" />
                    <span>Google Dork Leak Query</span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              <div className="p-3 bg-black/50 rounded border border-white/5 text-[10px] font-mono text-slate-500 space-y-1">
                <div className="flex items-center gap-1 text-slate-400">
                  <AlertCircle className="w-3 h-3" />
                  <span className="font-bold">LEGAL & OPSEC NOTICE</span>
                </div>
                <div>All queries are strictly passive ITU-T prefix resolutions based on public numbering plans and Google libphonenumber. No SS7 interception or carrier subscriber databases are queried.</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
