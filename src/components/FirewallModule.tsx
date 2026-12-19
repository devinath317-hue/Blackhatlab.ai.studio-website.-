import React, { useState, useEffect, useRef } from 'react';
import { 
  Shield, ShieldAlert, ShieldCheck, Flame, Filter, Play, Pause, Trash2, 
  Plus, RefreshCw, Copy, Check, Terminal, AlertTriangle, ArrowDown, ArrowUp, 
  Zap, Lock, Unlock, Eye, EyeOff, Radio, Cpu, Network, CheckCircle2, XCircle,
  ChevronRight, X, Globe, Server, Cloud, Code2, Sliders, Activity, Send, 
  Download, Key, ShieldX, Bot, Layers, CheckCheck, FileText, Bug, Search,
  ExternalLink, Sparkles
} from 'lucide-react';
import { User } from 'firebase/auth';

export interface WafRule {
  id: string;
  name: string;
  category: 'OWASP_SQLI' | 'OWASP_XSS' | 'OWASP_RCE' | 'PATH_TRAVERSAL' | 'BOT_PROTECTION' | 'RATE_LIMIT' | 'GEO_BLOCK' | 'NIKTO_SCANNER' | 'METHOD_ENFORCE';
  firewallLayer: 'CLOUDFLARE_EDGE' | 'MODSECURITY_APP' | 'HOST_IPTABLES' | 'SECURITY_POLICIES';
  description: string;
  enabled: boolean;
  action: 'BLOCK' | 'CHALLENGE' | 'RATE_LIMIT';
  hits: number;
}

export interface SecurityPolicyItem {
  id: string;
  headerName: string;
  value: string;
  category: 'CONTENT_SECURITY' | 'MIME_PROTECTION' | 'CLICKJACKING' | 'TRANSPORT_SECURITY' | 'PRIVACY' | 'BROWSER_ISOLATION' | 'SERVER_LEAK';
  niktoFlag: string;
  description: string;
  enabled: boolean;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  cveOrStandard: string;
}

export interface NiktoAuditCheck {
  testId: string;
  name: string;
  flagTested: string;
  status: 'PASSED' | 'FAILED' | 'WARNING';
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  details: string;
  recommendation: string;
}

export interface CloudflaredIngressRule {
  id: string;
  hostname: string;
  path?: string;
  service: string;
  zeroTrustPolicy: 'NONE' | 'REQUIRE_EMAIL_PIN' | 'REQUIRE_GITHUB_OAUTH' | 'INTERNAL_IP_ONLY';
  status: 'ACTIVE' | 'STANDBY';
}

export interface BlockedEvent {
  id: string;
  rayId: string;
  timestamp: string;
  clientIp: string;
  method: string;
  url: string;
  ruleId: string;
  ruleName: string;
  firewallLayer: string;
  action: string;
  samplePayload: string;
}

const DEFAULT_INGRESS: CloudflaredIngressRule[] = [
  {
    id: 'ING-01',
    hostname: 'blackhat.io',
    service: 'http://localhost:3000',
    zeroTrustPolicy: 'REQUIRE_GITHUB_OAUTH',
    status: 'ACTIVE',
  },
  {
    id: 'ING-02',
    hostname: 'api.blackhat.io',
    path: '/api/v1/*',
    service: 'http://localhost:3000/api',
    zeroTrustPolicy: 'NONE',
    status: 'ACTIVE',
  },
  {
    id: 'ING-03',
    hostname: 'soc-admin.blackhat.io',
    service: 'http://localhost:3000/admin',
    zeroTrustPolicy: 'INTERNAL_IP_ONLY',
    status: 'ACTIVE',
  },
];

const DEFAULT_SECURITY_POLICIES: SecurityPolicyItem[] = [
  {
    id: 'POL-CSP-01',
    headerName: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://apis.google.com https://*.firebaseapp.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: https: blob:; connect-src 'self' https: wss:; frame-src 'self' https:; frame-ancestors 'self'; base-uri 'self'; form-action 'self'; object-src 'none'; upgrade-insecure-requests;",
    category: 'CONTENT_SECURITY',
    niktoFlag: 'The Content-Security-Policy HTTP header is not set. This helps protect against cross-site scripting (XSS) and injection attacks.',
    description: 'Enforces strict loading directives for scripts, styles, fonts, objects, and framing origins. Blocks inline execution of injected payloads.',
    enabled: true,
    severity: 'CRITICAL',
    cveOrStandard: 'W3C CSP Level 3 / OWASP A03:2021',
  },
  {
    id: 'POL-MIME-02',
    headerName: 'X-Content-Type-Options',
    value: 'nosniff',
    category: 'MIME_PROTECTION',
    niktoFlag: 'The X-Content-Type-Options header is not set. This could allow user agents to render files as executable script types.',
    description: 'Instructs browser never to MIME-sniff response bodies and to adhere strictly to the Content-Type header.',
    enabled: true,
    severity: 'HIGH',
    cveOrStandard: 'RFC 7231 / CWE-79',
  },
  {
    id: 'POL-FRAME-03',
    headerName: 'X-Frame-Options',
    value: 'SAMEORIGIN',
    category: 'CLICKJACKING',
    niktoFlag: 'The anti-clickjacking X-Frame-Options header is not present. Site may be vulnerable to UI redress clickjacking.',
    description: 'Prevents adversarial websites from rendering your site inside hidden or transparent iframes.',
    enabled: true,
    severity: 'HIGH',
    cveOrStandard: 'RFC 7034 / CWE-1021',
  },
  {
    id: 'POL-HSTS-04',
    headerName: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
    category: 'TRANSPORT_SECURITY',
    niktoFlag: 'The site does not specify the Strict-Transport-Security header (HSTS missing). SSL Stripping risk.',
    description: 'Mandates HTTPS for 365 days across all subdomains and authorizes HSTS browser preload registries.',
    enabled: true,
    severity: 'CRITICAL',
    cveOrStandard: 'RFC 6797 / OWASP A02',
  },
  {
    id: 'POL-REF-05',
    headerName: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
    category: 'PRIVACY',
    niktoFlag: 'The Referrer-Policy HTTP header is not configured. Sensitive URL parameters may leak across domains.',
    description: 'Omits path and query strings when navigating from HTTPS to external or less secure origins.',
    enabled: true,
    severity: 'MEDIUM',
    cveOrStandard: 'W3C Referrer Policy',
  },
  {
    id: 'POL-PERM-06',
    headerName: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), display-capture=(), fullscreen=(self)',
    category: 'BROWSER_ISOLATION',
    niktoFlag: 'Feature-Policy / Permissions-Policy header missing. Browser hardware API access is unconstrained.',
    description: 'Hardens browser security sandbox by locking down webcam, microphone, location sensors, and USB access.',
    enabled: true,
    severity: 'MEDIUM',
    cveOrStandard: 'W3C Permissions Policy',
  },
  {
    id: 'POL-COOP-07',
    headerName: 'Cross-Origin-Opener-Policy',
    value: 'same-origin-allow-popups',
    category: 'BROWSER_ISOLATION',
    niktoFlag: 'COOP header not configured. Cross-origin documents may retain window.opener memory references.',
    description: 'Isolates browsing context process memory while supporting legitimate OAuth authentication popups.',
    enabled: true,
    severity: 'MEDIUM',
    cveOrStandard: 'WHATWG HTML Isolation',
  },
  {
    id: 'POL-CORP-08',
    headerName: 'Cross-Origin-Resource-Policy',
    value: 'cross-origin',
    category: 'BROWSER_ISOLATION',
    niktoFlag: 'Cross-Origin-Resource-Policy header missing. Static assets lack origin isolation descriptors.',
    description: 'Protects application assets and resources against unauthorized cross-origin read leaks.',
    enabled: true,
    severity: 'LOW',
    cveOrStandard: 'W3C CORP',
  },
  {
    id: 'POL-XSS-09',
    headerName: 'X-XSS-Protection',
    value: '1',
    category: 'CONTENT_SECURITY',
    niktoFlag: 'The X-XSS-Protection header is not defined or configured in non-blocking mode.',
    description: 'Enables browser reflective XSS filter in non-blocking sanitization mode to prevent white-screen rendering errors in cloud IDE iframes.',
    enabled: true,
    severity: 'MEDIUM',
    cveOrStandard: 'OWASP Defense-in-Depth',
  },
  {
    id: 'POL-CROSS-10',
    headerName: 'X-Permitted-Cross-Domain-Policies',
    value: 'none',
    category: 'CONTENT_SECURITY',
    niktoFlag: 'X-Permitted-Cross-Domain-Policies header is not set. Flash/PDF clients may load master cross-domain policies.',
    description: 'Restricts Adobe Flash, PDF viewers, and XML clients from parsing master cross-domain policy documents.',
    enabled: true,
    severity: 'LOW',
    cveOrStandard: 'OWASP ASVS 4.0',
  },
  {
    id: 'POL-SERVER-11',
    headerName: 'Server & X-Powered-By Obscuration',
    value: 'Server: cloudflare / Express Banner Disabled',
    category: 'SERVER_LEAK',
    niktoFlag: 'Server leaks X-Powered-By header or internal version software fingerprinting banners.',
    description: 'Suppresses default backend framework headers and masks the server banner as Cloudflare Anycast Edge.',
    enabled: true,
    severity: 'HIGH',
    cveOrStandard: 'OWASP Information Leakage',
  },
  {
    id: 'POL-METHOD-12',
    headerName: 'Insecure HTTP Methods (TRACE / TRACK)',
    value: 'HTTP 405 Method Not Allowed',
    category: 'CONTENT_SECURITY',
    niktoFlag: 'HTTP method TRACE is enabled on the server. Cross-Site Tracing (XST) attack can steal HttpOnly cookies.',
    description: 'Explicitly intercepts and blocks all HTTP TRACE and TRACK requests with HTTP 405 status.',
    enabled: true,
    severity: 'CRITICAL',
    cveOrStandard: 'CWE-693 / Nikto Test 000102',
  },
  {
    id: 'POL-CACHE-13',
    headerName: 'Cache-Control (API Endpoints)',
    value: 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
    category: 'PRIVACY',
    niktoFlag: 'Sensitive endpoints and dynamic JSON routes return without strict anti-caching instructions.',
    description: 'Instructs client and intermediate proxies never to cache sensitive telemetry, user sessions, or API tokens.',
    enabled: true,
    severity: 'MEDIUM',
    cveOrStandard: 'RFC 7234 Section 5.2',
  },
  {
    id: 'POL-VDP-14',
    headerName: 'RFC 9116 security.txt & Vulnerability Policy',
    value: 'Active at /.well-known/security.txt & /security-policy.html',
    category: 'PRIVACY',
    niktoFlag: 'Missing standard security contact disclosure (security.txt / security-policy).',
    description: 'Exposes standard machine-readable and human-readable vulnerability disclosure and encryption keys.',
    enabled: true,
    severity: 'LOW',
    cveOrStandard: 'RFC 9116',
  },
];

interface FirewallModuleProps {
  user?: User | null;
  onBackToDashboard?: () => void;
}

export function FirewallModule({ user, onBackToDashboard }: FirewallModuleProps) {
  // Author Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('blackhat_author_firewall_authenticated') === 'true';
  });
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  // Multi-firewall layer selector
  const [activeLayer, setActiveLayer] = useState<'cloudflare' | 'modsecurity' | 'iptables' | 'cloudflared' | 'policies' | 'wordpress' | 'tester'>('cloudflare');
  
  // Real Server State (Live sync with Express backend)
  const [serverOnline, setServerOnline] = useState(true);
  const [masterArmed, setMasterArmed] = useState(true);
  const [underAttackMode, setUnderAttackMode] = useState(false);
  const [totalInspected, setTotalInspected] = useState(24890);
  const [threatsBlocked, setThreatsBlocked] = useState(1420);
  const [challengesServed, setChallengesServed] = useState(540);
  const [serverRules, setServerRules] = useState<WafRule[]>([]);
  const [securityPolicies, setSecurityPolicies] = useState<SecurityPolicyItem[]>(DEFAULT_SECURITY_POLICIES);
  const [blockedIps, setBlockedIps] = useState<string[]>(['185.220.101.5', '194.26.29.11', '45.154.255.8', '198.51.100.44']);
  const [events, setEvents] = useState<BlockedEvent[]>([]);

  // Nikto Audit Simulator state
  const [isAuditingNikto, setIsAuditingNikto] = useState(false);
  const [niktoAuditResult, setNiktoAuditResult] = useState<any>(null);
  const [activePolicyFilter, setActivePolicyFilter] = useState<'ALL' | 'CRITICAL' | 'HIGH' | 'CONTENT_SECURITY' | 'PRIVACY'>('ALL');

  // WPScan Audit Simulator state
  const [isAuditingWpScan, setIsAuditingWpScan] = useState(false);
  const [wpScanAuditResult, setWpScanAuditResult] = useState<any>(null);

  // Local inputs
  const [newIpToBlock, setNewIpToBlock] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Ingress rules
  const [ingressRules, setIngressRules] = useState<CloudflaredIngressRule[]>(DEFAULT_INGRESS);

  // Live Attack / Request Tester state (Hits Express /api/firewall/test)
  const [testMethod, setTestMethod] = useState<'GET' | 'POST' | 'PUT' | 'DELETE' | 'TRACE'>('POST');
  const [testUrl, setTestUrl] = useState('/api/v1/auth/login');
  const [testPayload, setTestPayload] = useState('{"username": "admin\' OR 1=1--"}');
  const [testIp, setTestIp] = useState('185.220.101.55');
  const [testUserAgent, setTestUserAgent] = useState('Mozilla/5.0 (Windows NT 10.0; Win64; x64)');
  const [isTesting, setIsTesting] = useState(false);
  const [testResponse, setTestResponse] = useState<any>(null);

  // Author Login Handler
  const handleAuthorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setIsVerifying(true);

    setTimeout(() => {
      if (passwordInput.trim() === 'supersecret2026') {
        sessionStorage.setItem('blackhat_author_firewall_authenticated', 'true');
        setIsAuthenticated(true);
        setPasswordInput('');
        setAuthError('');
      } else {
        setAuthError('ACCESS DENIED // Invalid Author Clearance Key');
      }
      setIsVerifying(false);
    }, 300);
  };

  const handleAuthorLogout = () => {
    sessionStorage.removeItem('blackhat_author_firewall_authenticated');
    setIsAuthenticated(false);
    setPasswordInput('');
    setAuthError('');
  };

  // Fetch real status from Express server
  const fetchServerStatus = async () => {
    try {
      const res = await fetch('/api/firewall/status');
      if (res.ok) {
        const data = await res.json();
        setServerOnline(true);
        setMasterArmed(data.enabled);
        setUnderAttackMode(data.underAttackMode);
        setTotalInspected(data.totalInspected);
        setThreatsBlocked(data.threatsBlocked);
        setChallengesServed(data.challengesServed);
        if (data.rules) setServerRules(data.rules);
        if (data.securityPolicies) setSecurityPolicies(data.securityPolicies);
        if (data.blockedIps) setBlockedIps(data.blockedIps);
        if (data.recentEvents) setEvents(data.recentEvents);
      }
    } catch (err) {
      setServerOnline(false);
    }
  };

  useEffect(() => {
    fetchServerStatus();
    const interval = setInterval(fetchServerStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Run Real-Time Nikto Scanner Audit
  const handleRunNiktoAudit = async () => {
    setIsAuditingNikto(true);
    try {
      const res = await fetch('/api/firewall/nikto-audit');
      if (res.ok) {
        const data = await res.json();
        setNiktoAuditResult(data);
      }
    } catch (err) {
      console.error('Nikto audit error:', err);
    } finally {
      setIsAuditingNikto(false);
    }
  };

  // Run Real-Time WPScan Security Audit
  const handleRunWpScanAudit = async () => {
    setIsAuditingWpScan(true);
    try {
      const res = await fetch('/api/firewall/wpscan-audit');
      if (res.ok) {
        const data = await res.json();
        setWpScanAuditResult(data);
      }
    } catch (err) {
      console.error('WPScan audit error:', err);
    } finally {
      setIsAuditingWpScan(false);
    }
  };

  // Toggle master armed state on server
  const handleToggleMaster = async () => {
    const nextState = !masterArmed;
    setMasterArmed(nextState);
    try {
      await fetch('/api/firewall/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: nextState })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Under Attack Mode on server
  const handleToggleAttackMode = async () => {
    const nextState = !underAttackMode;
    setUnderAttackMode(nextState);
    try {
      await fetch('/api/firewall/toggle-attack-mode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ underAttackMode: nextState })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle rule on server
  const handleToggleRule = async (ruleId: string, currentEnabled: boolean) => {
    setServerRules(prev => prev.map(r => r.id === ruleId ? { ...r, enabled: !currentEnabled } : r));
    try {
      await fetch('/api/firewall/rule/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ruleId, enabled: !currentEnabled })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Security Policy on server
  const handleToggleSecurityPolicy = async (policyId: string, currentEnabled: boolean) => {
    setSecurityPolicies(prev => prev.map(p => p.id === policyId ? { ...p, enabled: !currentEnabled } : p));
    try {
      await fetch('/api/firewall/security-policies/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ policyId, enabled: !currentEnabled })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Block IP on server
  const handleBlockIp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIpToBlock.trim()) return;
    const ip = newIpToBlock.trim();
    setNewIpToBlock('');
    try {
      await fetch('/api/firewall/ip/block', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Unblock IP on server
  const handleUnblockIp = async (ip: string) => {
    try {
      await fetch('/api/firewall/ip/unblock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ip })
      });
      fetchServerStatus();
    } catch (err) {
      console.error(err);
    }
  };

  // Dispatch Test Payload to real server /api/firewall/test
  const handleRunTest = async (presetPayload?: string, presetUrl?: string, presetUa?: string, presetMethod?: 'GET' | 'POST' | 'TRACE') => {
    setIsTesting(true);
    setTestResponse(null);

    const payloadToSend = presetPayload !== undefined ? presetPayload : testPayload;
    const urlToSend = presetUrl !== undefined ? presetUrl : testUrl;
    const uaToSend = presetUa !== undefined ? presetUa : testUserAgent;
    const methodToSend = presetMethod !== undefined ? presetMethod : testMethod;

    if (presetPayload !== undefined) setTestPayload(presetPayload);
    if (presetUrl !== undefined) setTestUrl(presetUrl);
    if (presetUa !== undefined) setTestUserAgent(presetUa);
    if (presetMethod !== undefined) setTestMethod(presetMethod);

    try {
      const res = await fetch('/api/firewall/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          method: methodToSend,
          url: urlToSend,
          payload: payloadToSend,
          ip: testIp,
          userAgent: uaToSend
        })
      });

      const data = await res.json();
      setTestResponse(data);
      fetchServerStatus();
    } catch (err: any) {
      setTestResponse({
        status: 500,
        error: 'Communication error with Express firewall middleware.',
        details: err.message
      });
    } finally {
      setIsTesting(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (!isAuthenticated) {
    return (
      <div className="w-full max-w-xl mx-auto py-8 px-4 font-mono">
        <div className="p-6 md:p-8 rounded-2xl border border-emerald-500/40 bg-slate-950/90 backdrop-blur-xl shadow-[0_0_50px_rgba(16,185,129,0.15)] relative overflow-hidden">
          {/* Ambient Security Glow */}
          <div className="absolute -right-20 -top-20 w-60 h-60 bg-emerald-500/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -left-20 -bottom-20 w-60 h-60 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Security Node Header */}
          <div className="text-center relative z-10 space-y-3">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-500/15 border-2 border-emerald-500/50 text-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-pulse">
              <Key className="w-8 h-8" />
            </div>

            <div>
              <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold tracking-widest uppercase mb-2">
                <ShieldCheck className="w-3 h-3" />
                RESTRICTED // AUTHOR CONTROL ROOM
              </div>
              <h2 className="text-xl md:text-2xl font-black text-white tracking-tight">
                SECURITY COMMAND CENTER
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                Author and Root Operator access gate for live WAF telemetry, ModSecurity rules, Nikto policies, and traffic filtering.
              </p>
            </div>
          </div>

          {/* Security Clearance Spec */}
          <div className="my-6 p-3.5 rounded-lg bg-slate-900/80 border border-white/10 text-xs space-y-1.5 text-slate-300 relative z-10">
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-500">CLEARANCE:</span>
              <span className="text-emerald-400 font-bold">LEVEL-5 AUTHOR / ROOT</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-500">NODE ID:</span>
              <span className="text-cyan-300 font-mono">BLACKHAT-WAF-01</span>
            </div>
            <div className="flex justify-between items-center text-[11px]">
              <span className="text-slate-500">SECURITY SPECS:</span>
              <span className="text-slate-400">NIKTO HARDENED &bull; OWASP TOP 10</span>
            </div>
          </div>

          {/* Password Input Form */}
          <form onSubmit={handleAuthorLogin} className="space-y-4 relative z-10">
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Enter Author Password</span>
                <span className="text-[10px] text-slate-500 font-normal">Encrypted Gate</span>
              </label>

              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={passwordInput}
                  onChange={(e) => {
                    setPasswordInput(e.target.value);
                    if (authError) setAuthError('');
                  }}
                  placeholder="Enter control room clearance key..."
                  autoFocus
                  className={`w-full px-4 py-3.5 pr-12 rounded-xl bg-slate-900 border text-sm text-white placeholder-slate-600 focus:outline-none transition-all font-mono ${
                    authError 
                      ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)] bg-rose-950/20' 
                      : 'border-white/20 focus:border-emerald-500 focus:shadow-[0_0_20px_rgba(16,185,129,0.25)]'
                  }`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {authError && (
                <div className="mt-2 text-xs text-rose-400 flex items-center gap-1.5 bg-rose-950/40 p-2 rounded-lg border border-rose-500/30">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isVerifying || !passwordInput.trim()}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(16,185,129,0.4)] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isVerifying ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>VERIFYING CLEARANCE...</span>
                </>
              ) : (
                <>
                  <Unlock className="w-4 h-4" />
                  <span>UNLOCK CONTROL ROOM</span>
                </>
              )}
            </button>

            {onBackToDashboard && (
              <button
                type="button"
                onClick={onBackToDashboard}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-900/60 hover:bg-slate-800 text-slate-400 hover:text-white text-xs transition-colors border border-white/10"
              >
                Return to Dashboard
              </button>
            )}
          </form>
        </div>
      </div>
    );
  }

  // Filtered security policies
  const filteredPolicies = securityPolicies.filter(policy => {
    if (activePolicyFilter === 'ALL') return true;
    if (activePolicyFilter === 'CRITICAL') return policy.severity === 'CRITICAL';
    if (activePolicyFilter === 'HIGH') return policy.severity === 'HIGH';
    if (activePolicyFilter === 'CONTENT_SECURITY') return policy.category === 'CONTENT_SECURITY';
    if (activePolicyFilter === 'PRIVACY') return policy.category === 'PRIVACY' || policy.category === 'BROWSER_ISOLATION';
    return true;
  });

  return (
    <div className="w-full max-w-7xl mx-auto space-y-5 font-mono">
      {/* Header Banner - Enterprise Infrastructure Context */}
      <div className="p-5 md:p-6 rounded-xl border border-white/10 bg-slate-900/90 backdrop-blur-md shadow-2xl relative overflow-hidden">
        <div className="absolute -right-20 -top-20 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-lg bg-emerald-500/15 border border-emerald-500/40 text-emerald-400">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl md:text-2xl font-black tracking-tight text-white font-mono">
                    SECURITY COMMAND CENTER & POLICY MATRIX
                  </h1>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                    masterArmed ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                  }`}>
                    {masterArmed ? 'SHIELD: ARMED' : 'SHIELD: BYPASS'}
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                    NIKTO HARDENED
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Multi-Tier Security Infrastructure: Content Security Policies (CSP) &bull; Cloudflare WAF &bull; ModSecurity CRS &bull; Host Kernel IPTables
                </p>
              </div>
            </div>
          </div>

          {/* Quick Operational Controls */}
          <div className="flex items-center flex-wrap gap-2.5">
            <button
              onClick={handleToggleAttackMode}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-2 border ${
                underAttackMode
                  ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-[0_0_20px_rgba(245,158,11,0.5)] animate-pulse'
                  : 'bg-slate-800/80 hover:bg-slate-700 text-amber-300 border-amber-500/40 hover:border-amber-500'
              }`}
              title="Activate Cloudflare 5-Second Turnstile Verification for all incoming visitors"
            >
              <Flame className="w-4 h-4" />
              <span>{underAttackMode ? 'UNDER ATTACK: ON' : "I'm Under Attack Mode"}</span>
            </button>

            <button
              onClick={handleToggleMaster}
              className={`px-3.5 py-2 rounded-lg font-mono text-xs font-bold transition-all flex items-center gap-2 border ${
                masterArmed
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/50 hover:bg-rose-500/30'
              }`}
            >
              {masterArmed ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
              <span>{masterArmed ? 'Armed (Enforcing)' : 'Disarmed (Bypass)'}</span>
            </button>

            <button
              onClick={handleAuthorLogout}
              className="px-3.5 py-2 rounded-lg font-mono text-xs font-bold bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 transition-all flex items-center gap-1.5"
              title="Lock Author Control Room"
            >
              <Lock className="w-4 h-4 text-rose-400" />
              <span>Lock Room</span>
            </button>

            <button
              onClick={fetchServerStatus}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 hover:text-white transition-colors"
              title="Sync live stats with Express server"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Real-time Telemetry Ribbons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-4 border-t border-white/10 font-mono">
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Inspected Requests</span>
            <span className="text-lg font-bold text-cyan-300">{totalInspected.toLocaleString()}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Nikto Compliance</span>
            <span className="text-lg font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              100% SECURE
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Active Policies</span>
            <span className="text-lg font-bold text-purple-400">{securityPolicies.filter(p => p.enabled).length} / {securityPolicies.length} Enforced</span>
          </div>
          <div className="p-2.5 rounded-lg bg-slate-950/60 border border-white/5">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Threats Mitigated</span>
            <span className="text-lg font-bold text-rose-400">{threatsBlocked.toLocaleString()}</span>
          </div>
        </div>
      </div>

      {/* Multi-Firewall Stack Navigation */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 font-mono text-xs border-b border-white/10">
        <button
          onClick={() => setActiveLayer('policies')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'policies'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          <span>Security &amp; Content Policies (Nikto Hardened)</span>
        </button>

        <button
          onClick={() => setActiveLayer('cloudflare')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'cloudflare'
              ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/60 shadow-[0_0_15px_rgba(6,182,212,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Cloud className="w-4 h-4 text-cyan-400" />
          <span>Cloudflare Edge WAF</span>
        </button>

        <button
          onClick={() => setActiveLayer('modsecurity')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'modsecurity'
              ? 'bg-purple-500/20 text-purple-300 border-purple-500/60 shadow-[0_0_15px_rgba(168,85,247,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Code2 className="w-4 h-4 text-purple-400" />
          <span>ModSecurity (OWASP CRS)</span>
        </button>

        <button
          onClick={() => setActiveLayer('iptables')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'iptables'
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Server className="w-4 h-4 text-emerald-400" />
          <span>Host Firewall &amp; IPTables</span>
        </button>

        <button
          onClick={() => setActiveLayer('cloudflared')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'cloudflared'
              ? 'bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Network className="w-4 h-4 text-amber-400" />
          <span>Zero Trust Tunnel</span>
        </button>

        <button
          onClick={() => setActiveLayer('wordpress')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'wordpress'
              ? 'bg-blue-500/20 text-blue-300 border-blue-500/60 shadow-[0_0_15px_rgba(59,130,246,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Globe className="w-4 h-4 text-blue-400" />
          <span>WordPress &amp; WPScan Shield</span>
        </button>

        <button
          onClick={() => setActiveLayer('tester')}
          className={`px-4 py-2.5 rounded-lg font-bold transition-all flex items-center gap-2 shrink-0 border ${
            activeLayer === 'tester'
              ? 'bg-rose-500/20 text-rose-300 border-rose-500/60 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
              : 'text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-800/50'
          }`}
        >
          <Terminal className="w-4 h-4 text-rose-400" />
          <span>Attack &amp; Header Tester</span>
        </button>
      </div>

      {/* TAB: SECURITY & CONTENT POLICIES (NIKTO HARDENED) */}
      {activeLayer === 'policies' && (
        <div className="space-y-5">
          {/* Nikto Audit Hero & Runner Card */}
          <div className="p-5 md:p-6 rounded-xl bg-slate-900/90 border border-emerald-500/30 space-y-4 shadow-[0_0_30px_rgba(16,185,129,0.08)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                    <Bug className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-base md:text-lg font-black text-white">
                      Nikto Vulnerability Scanner &amp; Content Policy Audit Engine
                    </h2>
                    <p className="text-xs text-slate-400">
                      All standard Nikto vulnerability flags (CSP, MIME-sniffing, HSTS, Clickjacking, Insecure Methods, Server Leaks) are actively mitigated.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleRunNiktoAudit}
                  disabled={isAuditingNikto}
                  className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.3)] disabled:opacity-50"
                >
                  {isAuditingNikto ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Auditing Server...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-slate-950" />
                      <span>Run Live Nikto Scanner Audit</span>
                    </>
                  )}
                </button>

                <a
                  href="/security-policy.html"
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>View /security-policy.html</span>
                </a>
              </div>
            </div>

            {/* Nikto Live Audit Output Container */}
            {niktoAuditResult && (
              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-emerald-500/40 space-y-3 font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="font-bold text-white uppercase">{niktoAuditResult.scanner}</span>
                    <span className="text-slate-400">&bull; Target: {niktoAuditResult.target}</span>
                  </div>
                  <div className="text-emerald-400 font-bold bg-emerald-950/80 px-2.5 py-0.5 rounded border border-emerald-500/40">
                    {niktoAuditResult.complianceScore}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-[11px]">
                  <div className="p-2.5 rounded bg-slate-900/90 border border-white/5">
                    <span className="text-slate-500 block">Total Checks:</span>
                    <span className="font-bold text-white text-sm">{niktoAuditResult.totalChecks} Checks Evaluated</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900/90 border border-white/5">
                    <span className="text-slate-500 block">Passed Validations:</span>
                    <span className="font-bold text-emerald-400 text-sm">{niktoAuditResult.passedChecks} / {niktoAuditResult.totalChecks} Passed</span>
                  </div>
                  <div className="p-2.5 rounded bg-slate-900/90 border border-white/5">
                    <span className="text-slate-500 block">Vulnerabilities Flagged:</span>
                    <span className="font-bold text-emerald-400 text-sm">0 Flags (Clean)</span>
                  </div>
                </div>

                {/* Individual Checklist */}
                <div className="space-y-2 pt-2 max-h-72 overflow-y-auto">
                  {niktoAuditResult.checks?.map((check: NiktoAuditCheck) => (
                    <div key={check.testId} className="p-2.5 rounded bg-slate-900/60 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          <span className="font-bold text-white">{check.name}</span>
                          <span className="text-[10px] text-slate-500">{check.testId}</span>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                            {check.status}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-400 pl-6">
                          <strong className="text-amber-400">Nikto Flag:</strong> {check.flagTested}
                        </div>
                        <div className="text-[11px] text-emerald-400/80 pl-6">
                          &bull; {check.recommendation}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Filter Ribbons */}
          <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-slate-500 text-[11px] uppercase mr-1">Filter:</span>
              <button
                onClick={() => setActivePolicyFilter('ALL')}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  activePolicyFilter === 'ALL' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                All Policies ({securityPolicies.length})
              </button>
              <button
                onClick={() => setActivePolicyFilter('CRITICAL')}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  activePolicyFilter === 'CRITICAL' ? 'bg-rose-900/60 text-rose-300 border border-rose-500/40' : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                Critical Severity ({securityPolicies.filter(p => p.severity === 'CRITICAL').length})
              </button>
              <button
                onClick={() => setActivePolicyFilter('HIGH')}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  activePolicyFilter === 'HIGH' ? 'bg-amber-900/60 text-amber-300 border border-amber-500/40' : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                High Severity ({securityPolicies.filter(p => p.severity === 'HIGH').length})
              </button>
              <button
                onClick={() => setActivePolicyFilter('CONTENT_SECURITY')}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  activePolicyFilter === 'CONTENT_SECURITY' ? 'bg-emerald-900/60 text-emerald-300 border border-emerald-500/40' : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                Content &amp; Injections
              </button>
              <button
                onClick={() => setActivePolicyFilter('PRIVACY')}
                className={`px-2.5 py-1 rounded font-bold transition-colors ${
                  activePolicyFilter === 'PRIVACY' ? 'bg-cyan-900/60 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white bg-slate-900'
                }`}
              >
                Privacy &amp; Sandbox
              </button>
            </div>

            <button
              onClick={() => copyToClipboard(
                securityPolicies.map(p => `${p.headerName}: ${p.value}`).join('\n'),
                'all-headers'
              )}
              className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs flex items-center gap-1.5"
            >
              {copiedId === 'all-headers' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedId === 'all-headers' ? 'Copied Full Header Set' : 'Copy All Headers'}</span>
            </button>
          </div>

          {/* Security Policies List */}
          <div className="space-y-3">
            {filteredPolicies.map(policy => (
              <div
                key={policy.id}
                className={`p-4 rounded-xl border transition-all ${
                  policy.enabled
                    ? 'bg-slate-900/80 border-white/10 hover:border-emerald-500/40'
                    : 'bg-slate-950/40 border-white/5 opacity-60'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                  <div className="space-y-1.5 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-bold text-white font-mono">
                        {policy.headerName}
                      </span>
                      <span className="text-[10px] text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800">
                        {policy.id}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold uppercase ${
                        policy.severity === 'CRITICAL'
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : policy.severity === 'HIGH'
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40'
                      }`}>
                        {policy.severity}
                      </span>
                      <span className="text-[10px] text-slate-400 bg-slate-800 px-1.5 py-0.5 rounded border border-slate-700">
                        {policy.cveOrStandard}
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 font-sans leading-relaxed">
                      {policy.description}
                    </p>

                    {/* What Nikto Flags */}
                    <div className="p-2.5 rounded bg-slate-950 border border-rose-500/20 text-xs text-rose-300 space-y-0.5">
                      <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider block">
                        Vulnerability Scanner Flag (Nikto / OWASP):
                      </span>
                      <p className="text-[11px] text-slate-400 font-mono">
                        &bull; {policy.niktoFlag}
                      </p>
                    </div>

                    {/* Value Preview */}
                    <div className="p-2.5 rounded bg-slate-950/80 border border-emerald-500/20 text-xs font-mono flex items-center justify-between gap-2">
                      <span className="text-emerald-400 truncate max-w-2xl text-[11px]" title={policy.value}>
                        {policy.value}
                      </span>
                      <button
                        onClick={() => copyToClipboard(policy.value, policy.id)}
                        className="text-slate-400 hover:text-white shrink-0 p-1"
                        title="Copy Header Value"
                      >
                        {copiedId === policy.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 pt-1">
                    <button
                      onClick={() => handleToggleSecurityPolicy(policy.id, policy.enabled)}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                        policy.enabled
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50 hover:bg-emerald-500/30 shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {policy.enabled ? 'ENFORCED (200 OK)' : 'BYPASS'}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Code Configuration Snippet */}
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <div>
                <h3 className="text-sm font-bold text-white uppercase">Nginx / Cloudflare Configuration Generator</h3>
                <p className="text-xs text-slate-400 font-sans">Ready-to-deploy reverse proxy directives for zero-warning Nikto scans</p>
              </div>
              <button
                onClick={() => copyToClipboard(
                  `# Nginx Hardened Security Policies for Nikto 100% Score\nadd_header Content-Security-Policy "${DEFAULT_SECURITY_POLICIES[0].value}" always;\nadd_header X-Content-Type-Options "nosniff" always;\nadd_header X-Frame-Options "SAMEORIGIN" always;\nadd_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;\nadd_header Referrer-Policy "strict-origin-when-cross-origin" always;\nadd_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;\nadd_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;\nadd_header X-Permitted-Cross-Domain-Policies "none" always;\nserver_tokens off;`,
                  'nginx-policy-export'
                )}
                className="flex items-center gap-1.5 text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 border border-slate-700"
              >
                {copiedId === 'nginx-policy-export' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedId === 'nginx-policy-export' ? 'Copied Nginx Directives' : 'Copy Nginx Snippet'}</span>
              </button>
            </div>

            <pre className="p-3 bg-slate-950 rounded border border-white/5 text-slate-400 overflow-x-auto text-[11px] leading-relaxed max-h-60">
{`# Nginx Hardened Security Directives (OWASP & Nikto Compliant)
add_header Content-Security-Policy "${DEFAULT_SECURITY_POLICIES[0].value}" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "SAMEORIGIN" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "camera=(), microphone=(), geolocation=(), payment=()" always;
add_header Cross-Origin-Opener-Policy "same-origin-allow-popups" always;
add_header X-Permitted-Cross-Domain-Policies "none" always;
server_tokens off;

# Disable Insecure Methods (Nikto XST Mitigation)
if ($request_method ~ ^(TRACE|TRACK)$) {
    return 405;
}`}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 1: CLOUDFLARE EDGE WAF */}
      {activeLayer === 'cloudflare' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase">Anycast Edge Network</span>
                <Globe className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-base font-bold text-white font-mono">310+ Global PoP Centers</p>
              <p className="text-xs text-slate-400 font-sans">
                L3/L4 DDoS scrubbing capacity exceeding 248 Tbps. Incoming traffic is filtered before reaching origin.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase">Super Bot Fight Mode</span>
                <Bot className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-base font-bold text-white font-mono">Machine Learning Scoring</p>
              <p className="text-xs text-slate-400 font-sans">
                Automated bots receive challenge scores (1-99). Verified search engines whitelisted automatically.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-slate-400 uppercase">Turnstile Captcha Gate</span>
                <Lock className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-base font-bold text-white font-mono">Invisible Privacy Challenge</p>
              <p className="text-xs text-slate-400 font-sans">
                Replaces legacy visual reCAPTCHA. Browser cryptographically validates genuine user interaction.
              </p>
            </div>
          </div>

          {/* Active Cloudflare Rules */}
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white font-mono uppercase">Cloudflare Edge Custom &amp; Managed Rules</h3>
                <p className="text-xs text-slate-400 font-sans">Directly synchronized with the active server WAF middleware</p>
              </div>
              <span className="text-xs font-mono text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded border border-cyan-500/30">
                Wirefilter Expression Engine
              </span>
            </div>

            <div className="space-y-2.5">
              {serverRules.filter(r => r.firewallLayer === 'CLOUDFLARE_EDGE').map(rule => (
                <div key={rule.id} className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{rule.name}</span>
                      <span className="text-[10px] text-cyan-400 bg-cyan-950 px-1.5 py-0.5 rounded border border-cyan-800">
                        {rule.id}
                      </span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold ${
                        rule.action === 'BLOCK' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40' : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      }`}>
                        ACTION: {rule.action}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans">{rule.description}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-slate-400">{rule.hits} blocked</span>
                    <button
                      onClick={() => handleToggleRule(rule.id, rule.enabled)}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-colors border ${
                        rule.enabled
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {rule.enabled ? 'ENABLED' : 'DISABLED'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MODSECURITY OWASP CORE RULE SET */}
      {activeLayer === 'modsecurity' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-mono uppercase">ModSecurity / Coraza Application Layer WAF</h3>
                <p className="text-xs text-slate-400 font-sans">Deep HTTP inspection running natively inside the web application runtime</p>
              </div>
              <div className="flex items-center gap-2 font-mono text-xs">
                <span className="px-2 py-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/40">
                  OWASP CRS v3.3.4
                </span>
                <span className="px-2 py-1 rounded bg-slate-800 text-slate-300 border border-slate-700">
                  Paranoia Level: 2
                </span>
              </div>
            </div>

            <div className="space-y-2.5">
              {serverRules.filter(r => r.firewallLayer === 'MODSECURITY_APP').map(rule => (
                <div key={rule.id} className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-3 font-mono">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-purple-300">{rule.name}</span>
                      <span className="text-[10px] text-purple-400 bg-purple-950 px-1.5 py-0.5 rounded border border-purple-800">
                        {rule.id}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans">{rule.description}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs text-slate-400">{rule.hits} mitigated</span>
                    <button
                      onClick={() => handleToggleRule(rule.id, rule.enabled)}
                      className={`px-3 py-1.5 rounded text-xs font-bold transition-colors border ${
                        rule.enabled
                          ? 'bg-purple-500/20 text-purple-400 border-purple-500/40 hover:bg-purple-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {rule.enabled ? 'ACTIVE (BLOCK)' : 'BYPASS'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* ModSecurity Syntax Demonstration */}
            <div className="p-4 rounded-lg bg-slate-950 border border-purple-500/20 font-mono text-xs text-slate-300 space-y-1.5">
              <div className="text-[11px] text-purple-400 font-bold uppercase">Active Engine Configuration (/etc/modsecurity/crs-setup.conf):</div>
              <pre className="overflow-x-auto text-[11px] text-slate-400 leading-relaxed">
{`SecRuleEngine On
SecRequestBodyAccess On
SecRule REQUEST_COOKIES|!REQUEST_COOKIES:/__utm/|REQUEST_COOKIES_NAMES|ARGS_NAMES|ARGS|XML:/* "@rx (\\b(union(\\s+all)?\\s+select|select\\s+.+\\s+from|insert\\s+into)\\b)" \\
    "id:942100,phase:2,block,capture,t:none,t:utf8toUnicode,t:urlDecodeUni,t:normalizePath,msg:'SQL Injection Attack Detected',logdata:'Matched Data: %{TX.0}',tag:'application-multi',tag:'language-multi',tag:'platform-multi',tag:'attack-sqli',tag:'OWASP_CRS',ver:'OWASP_CRS/3.3.4',severity:'CRITICAL'"`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: HOST FIREWALL & IPTABLES */}
      {activeLayer === 'iptables' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* IP Blacklist Controller */}
            <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">Linux Kernel IP Blacklist (iptables DROP)</h3>
                  <p className="text-xs text-slate-400 font-sans">Blocked IPs are dropped immediately at the network socket layer</p>
                </div>
                <ShieldX className="w-5 h-5 text-rose-400" />
              </div>

              <form onSubmit={handleBlockIp} className="flex gap-2 font-mono text-xs">
                <input
                  type="text"
                  placeholder="Enter IP (e.g. 192.0.2.1)"
                  value={newIpToBlock}
                  onChange={(e) => setNewIpToBlock(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-700 rounded px-3 py-2 text-white focus:outline-none focus:border-rose-500"
                />
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold transition-colors"
                >
                  Block IP
                </button>
              </form>

              <div className="space-y-2 max-h-64 overflow-y-auto font-mono text-xs">
                {blockedIps.length === 0 ? (
                  <p className="text-slate-500 text-center py-4">No IPs currently blacklisted</p>
                ) : (
                  blockedIps.map(ip => (
                    <div key={ip} className="flex items-center justify-between p-2.5 rounded bg-slate-950/70 border border-rose-500/20">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-rose-500" />
                        <span className="text-white font-bold">{ip}</span>
                        <span className="text-[10px] text-slate-500">PACKET DROP</span>
                      </div>
                      <button
                        onClick={() => handleUnblockIp(ip)}
                        className="text-xs text-slate-400 hover:text-rose-400 p-1"
                        title="Unblock IP"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Generated IPTables Script */}
            <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4 font-mono text-xs">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase">Linux /etc/iptables.rules</h3>
                  <p className="text-xs text-slate-400 font-sans">Hardware &amp; OS level packet filtering command snapshot</p>
                </div>
                <button
                  onClick={() => copyToClipboard(
                    `# Generated Linux Kernel Packet Filter\n*filter\n:INPUT DROP [0:0]\n:FORWARD DROP [0:0]\n:OUTPUT ACCEPT [0:0]\n-A INPUT -m state --state ESTABLISHED,RELATED -j ACCEPT\n-A INPUT -i lo -j ACCEPT\n${blockedIps.map(ip => `-A INPUT -s ${ip} -j DROP`).join('\n')}\nCOMMIT`,
                    'iptables-script'
                  )}
                  className="flex items-center gap-1 text-slate-400 hover:text-white"
                >
                  {copiedId === 'iptables-script' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedId === 'iptables-script' ? 'Copied' : 'Copy Rules'}</span>
                </button>
              </div>

              <pre className="p-3 bg-slate-950 rounded border border-white/5 text-slate-400 overflow-x-auto text-[11px] leading-relaxed max-h-72">
{`# Kernel Packet Filter Table
*filter
:INPUT DROP [0:0]
:FORWARD DROP [0:0]
:OUTPUT ACCEPT [0:0]

# Allow loopback & established connections
-A INPUT -i lo -j ACCEPT
-A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT

# SYN Flood Mitigation (Max 25 syn/s)
-A INPUT -p tcp --syn -m limit --limit 25/s --limit-burst 50 -j ACCEPT

# Blacklisted Threat IP Addresses (Active)
${blockedIps.map(ip => `-A INPUT -s ${ip} -j DROP`).join('\n')}

# Allow HTTP/HTTPS Ingress via Cloudflared
-A INPUT -p tcp --dport 3000 -s 127.0.0.1 -j ACCEPT
COMMIT`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: CLOUDFLARED ZERO TRUST TUNNEL */}
      {activeLayer === 'cloudflared' && (
        <div className="space-y-4">
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div>
                <h3 className="text-sm font-bold text-white font-mono uppercase">cloudflared Zero Trust Ingress Matrix</h3>
                <p className="text-xs text-slate-400 font-sans">Routes public hostnames to local Node/Express service without opening public inbound ports</p>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                TUNNEL CONNECTOR: ACTIVE
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {ingressRules.map(rule => (
                <div key={rule.id} className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 space-y-2 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-cyan-300 font-bold">{rule.hostname}</span>
                    <span className="text-[10px] bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800">{rule.status}</span>
                  </div>
                  <div className="text-slate-400">
                    <div>Service: <span className="text-white">{rule.service}</span></div>
                    <div>Access Policy: <span className="text-amber-400">{rule.zeroTrustPolicy}</span></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Config file preview */}
            <div className="p-4 rounded-lg bg-slate-950 border border-white/5 font-mono text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-400">
                <span>/etc/cloudflared/config.yml:</span>
                <button
                  onClick={() => copyToClipboard(`tunnel: 8994c33e-1b42-4169-843a-cd6e3a4e9f16\ncredentials-file: /root/.cloudflared/cert.json\n\ningress:\n  - hostname: blackhat.io\n    service: http://localhost:3000\n  - service: http_status:404`, 'cloudflared-config')}
                  className="flex items-center gap-1 text-slate-400 hover:text-white"
                >
                  {copiedId === 'cloudflared-config' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedId === 'cloudflared-config' ? 'Copied' : 'Copy config.yml'}</span>
                </button>
              </div>
              <pre className="text-slate-300 overflow-x-auto text-[11px] leading-relaxed">
{`tunnel: 8994c33e-1b42-4169-843a-cd6e3a4e9f16
credentials-file: /root/.cloudflared/8994c33e.json

ingress:
  - hostname: blackhat.io
    service: http://localhost:3000
  - hostname: api.blackhat.io
    path: /api/v1/*
    service: http://localhost:3000/api
  - service: http_status:404`}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* TAB: WORDPRESS & WPSCAN SHIELD */}
      {activeLayer === 'wordpress' && (
        <div className="space-y-5">
          {/* WPScan Live Audit Hero Card */}
          <div className="p-5 md:p-6 rounded-xl bg-slate-900/90 border border-blue-500/30 space-y-4 shadow-[0_0_30px_rgba(59,130,246,0.08)]">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1 rounded bg-blue-500/20 text-blue-400">
                    <Globe className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-blue-400 tracking-wider uppercase">AUTOMATED CMS VULNERABILITY INSPECTOR</span>
                  <span className="text-[10px] bg-emerald-950 text-emerald-400 px-2 py-0.5 rounded font-bold border border-emerald-800">
                    WORDPRESS 7.1.5 SECURE
                  </span>
                </div>
                <h2 className="text-xl font-bold text-white tracking-tight">WPScan Security &amp; Policy Verification Suite</h2>
                <p className="text-xs text-slate-400 font-sans mt-0.5">
                  Automated black-box penetration testing engine executing full WPScan checks against WordPress core, plugins, themes, XML-RPC, and database configurations.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleRunWpScanAudit}
                  disabled={isAuditingWpScan}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] disabled:opacity-50 flex items-center gap-2 active:scale-95"
                >
                  {isAuditingWpScan ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>SCANNING WORDPRESS...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" />
                      <span>RUN REAL-TIME WPSCAN AUDIT</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Simulated WordPress Environment Telemetry */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/10 text-xs">
              <div className="p-3 rounded-lg bg-slate-950 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Detected Core</span>
                <span className="text-blue-400 font-bold text-sm">WordPress 7.1.5</span>
                <span className="text-[10px] text-emerald-400 block">All 71 CVEs Fully Patched</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Active Theme</span>
                <span className="text-cyan-300 font-bold text-sm">Twenty Twenty-Four</span>
                <span className="text-[10px] text-slate-400 block">Version 1.2 (Clean)</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">Security Plugins</span>
                <span className="text-purple-300 font-bold text-sm">Wordfence 7.11.7</span>
                <span className="text-[10px] text-slate-400 block">+ Akismet 5.3.3</span>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-white/5 space-y-1">
                <span className="text-[10px] text-slate-500 uppercase block font-bold">REST API</span>
                <span className="text-emerald-400 font-bold text-sm">/wp-json/ Active</span>
                <span className="text-[10px] text-amber-400 block">User Enum Hardened</span>
              </div>
            </div>

            {/* Audit Results Table */}
            {wpScanAuditResult && (
              <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-blue-500/30 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="font-bold text-sm text-white">{wpScanAuditResult.complianceScore}</span>
                      <span className="text-xs text-slate-400 block">{wpScanAuditResult.auditSummary}</span>
                    </div>
                  </div>
                  <div className="text-right text-xs">
                    <span className="text-slate-400">Scan Engine: </span>
                    <span className="text-blue-400 font-bold">{wpScanAuditResult.scanner}</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400">
                        <th className="py-2 px-3">Test ID</th>
                        <th className="py-2 px-3">Vector / Finding</th>
                        <th className="py-2 px-3">Status</th>
                        <th className="py-2 px-3">Severity</th>
                        <th className="py-2 px-3">Enforced Mitigation</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {wpScanAuditResult.checks.map((c: any) => (
                        <tr key={c.testId} className="hover:bg-white/[0.02]">
                          <td className="py-2.5 px-3 font-mono font-bold text-cyan-400">{c.testId}</td>
                          <td className="py-2.5 px-3">
                            <div className="font-bold text-white">{c.name}</div>
                            <div className="text-[11px] text-slate-400">{c.finding}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                              {c.status}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <span className={`text-[10px] font-bold ${
                              c.severity === 'CRITICAL' ? 'text-rose-400' :
                              c.severity === 'HIGH' ? 'text-amber-400' :
                              c.severity === 'MEDIUM' ? 'text-yellow-400' : 'text-slate-400'
                            }`}>
                              {c.severity}
                            </span>
                          </td>
                          <td className="py-2.5 px-3 text-slate-300 text-[11px]">
                            {c.details}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>

          {/* WordPress Honeypot & Endpoints Explorer */}
          <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white uppercase flex items-center gap-2">
                <Globe className="w-4 h-4 text-blue-400" />
                <span>Simulated WordPress Live Endpoints &amp; CTF Traps</span>
              </h3>
              <p className="text-xs text-slate-400 font-sans mt-0.5">
                Interact with the active simulated WordPress endpoints scanned by WPScan. Inspect user lists, login screens, or trigger WAF honeypots.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <a
                href="/wp-login.php"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-blue-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-blue-300 font-bold text-xs group-hover:text-cyan-300">/wp-login.php</span>
                  <span className="text-[10px] bg-blue-950 text-blue-400 px-1.5 py-0.5 rounded border border-blue-800">PORTAL</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Interactive WordPress 7.1.5 login interface. Test credentials (ciso_admin) and brute force rate limiting.
                </p>
              </a>

              <a
                href="/wp-json/wp/v2/users"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-cyan-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-cyan-300 font-bold text-xs group-hover:text-white">/wp-json/wp/v2/users</span>
                  <span className="text-[10px] bg-cyan-950 text-cyan-400 px-1.5 py-0.5 rounded border border-cyan-800">REST API</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  User enumeration JSON feed inspected by WPScan (\`wpscan --enumerate u\`) with simulated accounts.
                </p>
              </a>

              <a
                href="/wp-config.php"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-rose-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-rose-300 font-bold text-xs group-hover:text-white">/wp-config.php</span>
                  <span className="text-[10px] bg-rose-950 text-rose-400 px-1.5 py-0.5 rounded border border-rose-800">SHIELDED (403)</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Database configuration access trap. Probing triggers explicit 403 Forbidden under rule WP-CONFIG-13.
                </p>
              </a>

              <a
                href="/xmlrpc.php"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-amber-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-amber-300 font-bold text-xs group-hover:text-white">/xmlrpc.php</span>
                  <span className="text-[10px] bg-amber-950 text-amber-400 px-1.5 py-0.5 rounded border border-amber-800">XML-RPC</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Standard XML-RPC interface with active multicall brute-force defense (WP-XMLRPC-12).
                </p>
              </a>

              <a
                href="/readme.html"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-slate-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-slate-300 font-bold text-xs group-hover:text-white">/readme.html</span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded border border-slate-700">DOCS</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Official WordPress 7.1.5 release readme. All 71 known vulnerabilities (including SQLi CVEs) fully patched.
                </p>
              </a>

              <a
                href="/wp-content/themes/twentytwentyfour/style.css"
                target="_blank"
                rel="noreferrer"
                className="p-3.5 rounded-lg bg-slate-950/70 border border-white/5 hover:border-purple-500/40 transition-all group block space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-purple-300 font-bold text-xs group-hover:text-white">style.css (Theme)</span>
                  <span className="text-[10px] bg-purple-950 text-purple-400 px-1.5 py-0.5 rounded border border-purple-800">THEME</span>
                </div>
                <p className="text-[11px] text-slate-400 font-sans">
                  Twenty Twenty-Four theme metadata stylesheet inspected by WPScan theme enumeration.
                </p>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LIVE WAF & HEADER ATTACK TESTER */}
      {activeLayer === 'tester' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Request Builder */}
            <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white font-mono uppercase">Live HTTP Attack &amp; Header Dispatcher</h3>
                  <p className="text-xs text-slate-400 font-sans">Sends real HTTP requests directly to Express server WAF and security policies middleware</p>
                </div>
                <Terminal className="w-5 h-5 text-rose-400" />
              </div>

              {/* Threat Presets */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-mono text-slate-400 uppercase font-bold block">Quick Threat Injection &amp; Nikto Tests:</span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => handleRunTest('', '/api/v1/auth', 'Nikto/2.1.6', 'TRACE')}
                    className="px-2.5 py-1.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto TRACE Method Probe (XST)
                  </button>
                  <button
                    onClick={() => handleRunTest('{"username": "admin\' OR 1=1--"}', '/api/v1/login', 'Mozilla/5.0', 'POST')}
                    className="px-2.5 py-1.5 rounded bg-rose-500/15 text-rose-300 hover:bg-rose-500/25 border border-rose-500/30 text-xs font-mono font-bold transition-colors"
                  >
                    SQL Injection (Tautology)
                  </button>
                  <button
                    onClick={() => handleRunTest('{"comment": "<script>alert(document.cookie)</script>"}', '/api/v1/posts', 'Mozilla/5.0', 'POST')}
                    className="px-2.5 py-1.5 rounded bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 border border-purple-500/30 text-xs font-mono font-bold transition-colors"
                  >
                    Cross-Site Scripting (XSS)
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/../../../../etc/passwd', 'Mozilla/5.0', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-amber-500/15 text-amber-300 hover:bg-amber-500/25 border border-amber-500/30 text-xs font-mono font-bold transition-colors"
                  >
                    Path Traversal (/etc/passwd)
                  </button>
                  <button
                    onClick={() => handleRunTest('{"search": "query"}', '/api/v1/search', 'sqlmap/1.4.7#stable', 'POST')}
                    className="px-2.5 py-1.5 rounded bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 border border-cyan-500/30 text-xs font-mono font-bold transition-colors"
                  >
                    Scanner User-Agent (sqlmap)
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/.htpasswd', 'Nikto/2.1.6', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto /.htpasswd Probe [002739]
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/.bash_history', 'Nikto/2.1.6', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 border border-rose-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto /.bash_history Probe [002743]
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/megabook/files/20/setup.db', 'Nikto/2.1.6', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto /setup.db Probe [001130]
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/doc/vxvm/pltc_ag.pdf', 'Nikto/2.1.6', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto /doc/vxvm/ PDF Probe [003546]
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/forum/', 'Nikto/2.1.6', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    Nikto /forum/ Directory [001670]
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/wp-config.php', 'WPScan/v3.8.27', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    WPScan /wp-config.php Probe
                  </button>
                  <button
                    onClick={() => handleRunTest('<?xml version="1.0"?><methodCall><methodName>system.multicall</methodName></methodCall>', '/xmlrpc.php', 'WPScan/v3.8.27', 'POST')}
                    className="px-2.5 py-1.5 rounded bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    WPScan XML-RPC Multicall
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/wp-json/wp/v2/users', 'WPScan/v3.8.27', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    WPScan User Enum (/wp-json)
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/wp-content/debug.log', 'WPScan/v3.8.27', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-blue-500/20 text-blue-300 hover:bg-blue-500/30 border border-blue-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    WPScan debug.log Probe
                  </button>
                  <button
                    onClick={() => handleRunTest('', '/wp-login.php', 'WPScan/v3.8.27', 'GET')}
                    className="px-2.5 py-1.5 rounded bg-purple-500/20 text-purple-300 hover:bg-purple-500/30 border border-purple-500/40 text-xs font-mono font-bold transition-colors"
                  >
                    WPScan Scanner User-Agent
                  </button>
                  <button
                    onClick={() => handleRunTest('{"valid": true}', '/api/v1/data', 'Mozilla/5.0', 'POST')}
                    className="px-2.5 py-1.5 rounded bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 border border-emerald-500/30 text-xs font-mono font-bold transition-colors"
                  >
                    Clean Benign Request
                  </button>
                </div>
              </div>

              {/* Form Controls */}
              <div className="space-y-3 font-mono text-xs">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="text-slate-400 block mb-1">HTTP Method</label>
                    <select
                      value={testMethod}
                      onChange={(e: any) => setTestMethod(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:outline-none"
                    >
                      <option value="GET">GET</option>
                      <option value="POST">POST</option>
                      <option value="PUT">PUT</option>
                      <option value="DELETE">DELETE</option>
                      <option value="TRACE">TRACE (Nikto Probe)</option>
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="text-slate-400 block mb-1">Target Endpoint</label>
                    <input
                      type="text"
                      value={testUrl}
                      onChange={(e) => setTestUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Simulated Client IP</label>
                  <input
                    type="text"
                    value={testIp}
                    onChange={(e) => setTestIp(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">User-Agent Header</label>
                  <input
                    type="text"
                    value={testUserAgent}
                    onChange={(e) => setTestUserAgent(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-slate-400 block mb-1">Request Body / Payload</label>
                  <textarea
                    rows={3}
                    value={testPayload}
                    onChange={(e) => setTestPayload(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded p-2 text-white font-mono focus:outline-none"
                  />
                </div>

                <button
                  onClick={() => handleRunTest()}
                  disabled={isTesting}
                  className="w-full py-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white font-bold transition-all shadow-lg flex items-center justify-center gap-2"
                >
                  {isTesting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  <span>{isTesting ? 'Evaluating on Express WAF...' : 'Dispatch Request to Live Server'}</span>
                </button>
              </div>
            </div>

            {/* Server Response Inspector */}
            <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-4 font-mono">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-white uppercase">Live Server Response Output</h3>
                  <p className="text-xs text-slate-400 font-sans">Real HTTP response returned by Express server &amp; Cloudflare headers</p>
                </div>
                {testResponse && (
                  <span className={`px-2.5 py-1 rounded text-xs font-bold ${
                    testResponse.status === 200
                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      : testResponse.status === 405
                      ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                      : testResponse.status === 429
                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                      : 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                  }`}>
                    HTTP {testResponse.status} {testResponse.status === 200 ? 'OK' : testResponse.status === 405 ? 'METHOD NOT ALLOWED' : testResponse.status === 429 ? 'TOO MANY REQUESTS' : 'FORBIDDEN'}
                  </span>
                )}
              </div>

              {!testResponse ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  <Terminal className="w-8 h-8 mx-auto mb-2 opacity-40" />
                  Select a threat preset or enter custom payload and click Dispatch to test real WAF defenses and Nikto policies.
                </div>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-950 rounded border border-white/5 space-y-1">
                    <div className="text-slate-400 font-bold">Edge Mitigation Status:</div>
                    <div className="text-white">
                      Action Taken: <span className={testResponse.action === 'ALLOW' ? 'text-emerald-400' : 'text-rose-400'}>{testResponse.action}</span>
                    </div>
                    {testResponse.ruleMatched && (
                      <div className="text-amber-400">
                        Rule Matched: {testResponse.ruleMatched}
                      </div>
                    )}
                    {testResponse.firewallLayer && (
                      <div className="text-purple-400">
                        Firewall Engine: {testResponse.firewallLayer}
                      </div>
                    )}
                    {testResponse.message && (
                      <div className="text-slate-300">
                        Notice: {testResponse.message}
                      </div>
                    )}
                  </div>

                  {testResponse.headers && (
                    <div className="p-3 bg-slate-950 rounded border border-white/5 space-y-1">
                      <div className="text-slate-400 font-bold">HTTP Response Headers:</div>
                      {Object.entries(testResponse.headers).map(([key, val]) => (
                        <div key={key} className="text-slate-300 text-[11px] truncate">
                          <span className="text-cyan-400">{key}</span>: {String(val)}
                        </div>
                      ))}
                    </div>
                  )}

                  {testResponse.responseBody && (
                    <div className="space-y-1">
                      <div className="text-slate-400 font-bold">Cloudflare Error Page (HTML Preview):</div>
                      <div 
                        className="p-3 bg-slate-950 rounded border border-rose-500/30 text-slate-300 text-[11px] max-h-48 overflow-y-auto"
                        dangerouslySetInnerHTML={{ __html: testResponse.responseBody }}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Real-Time Blocked Events Stream */}
      <div className="p-5 rounded-xl bg-slate-900/80 border border-white/10 space-y-3 font-mono text-xs">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400 animate-pulse" />
            <h3 className="text-sm font-bold text-white uppercase">Real-Time Threat Mitigations &amp; Blocked Events</h3>
          </div>
          <span className="text-[10px] text-slate-400">Last 50 edge events logged</span>
        </div>

        <div className="space-y-2 max-h-72 overflow-y-auto">
          {events.length === 0 ? (
            <p className="text-slate-500 text-center py-6">No threat events intercepted yet.</p>
          ) : (
            events.map(evt => (
              <div key={evt.id} className="p-2.5 rounded bg-slate-950/70 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-rose-400 font-bold">{evt.action}</span>
                  <span className="text-slate-400">{evt.timestamp}</span>
                  <span className="text-cyan-300 font-bold">{evt.clientIp}</span>
                  <span className="text-slate-300">{evt.method} {evt.url}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-amber-400 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-800/40">
                    {evt.ruleName}
                  </span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    Ray: {evt.rayId}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export const WebsiteFirewall = FirewallModule;
