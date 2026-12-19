import React, { useState, useEffect } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { Edit3, Check, RotateCcw, Shield, Terminal, Globe, Clock, Sparkles, Eye, Code, FileText, AlertCircle, Save, X } from 'lucide-react';

export interface SiteDirectiveData {
  title: string;
  tag: string;
  subtitle: string;
  content: string;
  author: string;
  updatedAt: number;
}

const STORAGE_KEY = 'blackhat_site_directive_v1';

const DEFAULT_DIRECTIVE: SiteDirectiveData = {
  title: 'BLACKHAT.IO // OPERATIONAL DIRECTIVE & PLATFORM MISSION',
  tag: 'MISSION DIRECTIVE',
  subtitle: 'Elite offensive security research, sovereign cyber defense capabilities, and adversarial threat emulation.',
  content: `### Welcome to BLACKHAT.IO
Our platform is engineered for forward-deployed cybersecurity operators, ethical hackers, and defensive architects.

* **Adversarial Realism**: Hands-on sandbox simulation replicating real-world advanced persistent threats (APTs).
* **Telecommunications OSINT**: Next-generation cellular network and E.164 passive intelligence engine.
* **Continuous Mission Readiness**: Daily operational CTF challenges designed to harden offensive tradecraft.

> **Operational Standard**: All tools, recon nodes, and offensive modules are strictly provided for verified defensive engineering, authorized penetration assessments, and academic security training.`,
  author: 'OPERATOR ROOT // COMMAND DISPATCH',
  updatedAt: Date.now(),
};

const TEMPLATES: { name: string; tag: string; title: string; subtitle: string; content: string }[] = [
  {
    name: 'Offensive Security Manifesto',
    tag: 'MISSION DIRECTIVE',
    title: 'BLACKHAT.IO // OPERATIONAL DIRECTIVE & PLATFORM MISSION',
    subtitle: 'Elite offensive security research, sovereign cyber defense capabilities, and adversarial threat emulation.',
    content: `### Welcome to BLACKHAT.IO
Our platform is engineered for forward-deployed cybersecurity operators, ethical hackers, and defensive architects.

* **Adversarial Realism**: Hands-on sandbox simulation replicating real-world advanced persistent threats (APTs).
* **Telecommunications OSINT**: Next-generation cellular network and E.164 passive intelligence engine.
* **Continuous Mission Readiness**: Daily operational CTF challenges designed to harden offensive tradecraft.

> **Operational Standard**: All tools, recon nodes, and offensive modules are strictly provided for verified defensive engineering, authorized penetration assessments, and academic security training.`,
  },
  {
    name: 'Red Team Operations Advisory',
    tag: 'SECURITY ADVISORY',
    title: 'BLACKHAT.IO // RED TEAM TRADE-CRAFT & RESEARCH SCOPE',
    subtitle: 'Authorized engagement parameters, adversary simulation tactics, and offensive intelligence protocols.',
    content: `### Red Team Tactics & Capabilities
Operators are granted tactical access to simulated network perimeters, kernel exploitation environments, and deep OSINT matrices.

* **Reconnaissance Vector**: Automated Google libphonenumber ITU-T carrier verification and footprint tracing.
* **Privilege Escalation**: Linux namespace escapes, sudo misconfigurations, and container breakout vectors.
* **Incident Preparedness**: Coordinated defensive response against zero-day vulnerabilities.

> **Engagement Rules**: Ensure all simulations remain strictly bounded within assigned ephemeral network ranges.`,
  },
  {
    name: 'Platform Welcome & Executive Briefing',
    tag: 'EXECUTIVE BULLETIN',
    title: 'BLACKHAT.IO // GLOBAL INTELLIGENCE PLATFORM BRIEFING',
    subtitle: 'Welcome to the operational hub. Customize this description directly from the website dashboard.',
    content: `### Global Cyber Operations Desk
Welcome to the unified terminal. This section can be completely rewritten and customized by the operator at any time.

* **Live Telemetry**: Real-time monitoring of planetary threat events, DEFCON status, and global sensor networks.
* **Autonomous Intelligence**: High-precision reconnaissance tools and interactive penetration workflows.
* **Custom Directives**: Modify and broadcast operational objectives instantly across the platform.

Feel free to click **"EDIT DIRECTIVE"** above to update this text with your custom mission statement, company bio, or tactical instructions.`,
  },
];

export function CustomDirectiveCard() {
  const [directive, setDirective] = useState<SiteDirectiveData>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_KEY);
      if (cached) {
        return JSON.parse(cached);
      }
    } catch {
      // fallback
    }
    return DEFAULT_DIRECTIVE;
  });

  const [isEditing, setIsEditing] = useState(false);
  const [previewTab, setPreviewTab] = useState<'edit' | 'preview'>('edit');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form state
  const [formTitle, setFormTitle] = useState(directive.title);
  const [formTag, setFormTag] = useState(directive.tag);
  const [formSubtitle, setFormSubtitle] = useState(directive.subtitle);
  const [formContent, setFormContent] = useState(directive.content);

  // Load from Firestore on mount
  useEffect(() => {
    let isMounted = true;
    async function loadDirective() {
      try {
        const docRef = doc(db, 'siteDirectives', 'primary');
        const snap = await getDoc(docRef);
        if (snap.exists() && isMounted) {
          const remoteData = snap.data() as SiteDirectiveData;
          setDirective(remoteData);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(remoteData));
        }
      } catch (err) {
        console.warn('Firestore directive load notice:', err);
      }
    }
    loadDirective();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleOpenEdit = () => {
    setFormTitle(directive.title);
    setFormTag(directive.tag);
    setFormSubtitle(directive.subtitle);
    setFormContent(directive.content);
    setPreviewTab('edit');
    setIsEditing(true);
  };

  const handleApplyTemplate = (tpl: typeof TEMPLATES[0]) => {
    setFormTitle(tpl.title);
    setFormTag(tpl.tag);
    setFormSubtitle(tpl.subtitle);
    setFormContent(tpl.content);
  };

  const handleInsertSnippet = (snippet: string) => {
    setFormContent((prev) => prev + snippet);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formContent.trim()) return;

    setIsSaving(true);
    const updatedData: SiteDirectiveData = {
      title: formTitle.trim(),
      tag: formTag.trim() || 'MISSION DIRECTIVE',
      subtitle: formSubtitle.trim(),
      content: formContent.trim(),
      author: 'OPERATOR ROOT // VERIFIED EDITOR',
      updatedAt: Date.now(),
    };

    // 1. Instant local persistence
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedData));
    } catch {
      // ignore
    }
    setDirective(updatedData);

    // 2. Cloud Firestore persistence
    try {
      const docRef = doc(db, 'siteDirectives', 'primary');
      await setDoc(docRef, updatedData, { merge: true });
    } catch (err) {
      console.warn('Firestore directive sync notice:', err);
    } finally {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        setIsEditing(false);
      }, 700);
    }
  };

  const handleResetToDefault = async () => {
    if (window.confirm('Reset this description to the factory default template?')) {
      const def = { ...DEFAULT_DIRECTIVE, updatedAt: Date.now() };
      setDirective(def);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(def));
      try {
        const docRef = doc(db, 'siteDirectives', 'primary');
        await setDoc(docRef, def, { merge: true });
      } catch {
        // ignore
      }
      setIsEditing(false);
    }
  };

  // Helper to render markdown-like content cleanly
  const renderFormattedContent = (text: string) => {
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      const trimmed = line.trim();

      if (trimmed.startsWith('### ')) {
        return (
          <h4 key={idx} className="text-sm md:text-base font-bold text-white font-mono mt-3 mb-1.5 flex items-center gap-2">
            <span className="w-1.5 h-3.5 bg-cyan-400 rounded-sm" />
            {trimmed.replace('### ', '')}
          </h4>
        );
      }

      if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
        const itemText = trimmed.slice(2);
        // highlight bold
        return (
          <li key={idx} className="text-slate-300 text-xs md:text-sm leading-relaxed pl-1 list-disc ml-4 my-1">
            {renderInlineMarkdown(itemText)}
          </li>
        );
      }

      if (trimmed.startsWith('> ')) {
        return (
          <div key={idx} className="my-2.5 p-3 rounded-lg bg-cyan-950/30 border-l-2 border-cyan-400 font-mono text-xs text-cyan-200/90 leading-relaxed">
            {trimmed.replace('> ', '')}
          </div>
        );
      }

      if (!trimmed) {
        return <div key={idx} className="h-1.5" />;
      }

      return (
        <p key={idx} className="text-slate-300 text-xs md:text-sm leading-relaxed my-1 font-mono">
          {renderInlineMarkdown(trimmed)}
        </p>
      );
    });
  };

  const renderInlineMarkdown = (str: string) => {
    const parts = str.split(/(\*\*.*?\*\*|`.*?`)/g);
    return parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={pIdx} className="text-white font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      if (part.startsWith('`') && part.endsWith('`')) {
        return (
          <code key={pIdx} className="px-1.5 py-0.5 rounded bg-black/60 border border-cyan-500/30 text-cyan-300 font-mono text-[11px]">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    });
  };

  const formattedDate = new Date(directive.updatedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="panel p-5 md:p-6 border border-cyan-500/30 bg-gradient-to-br from-slate-950/90 via-slate-900/60 to-black/90 relative overflow-hidden space-y-4">
      {/* Subtle Matrix glow background */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10 relative z-10">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold tracking-wider uppercase flex items-center gap-1">
              <Shield className="w-3 h-3 text-cyan-400" />
              {directive.tag}
            </span>
            <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LIVE ON WEBSITE
            </span>
            <span className="text-[10px] font-mono text-slate-500 hidden md:inline">
              // EDITABLE BY OPERATOR
            </span>
          </div>
          <h3 className="text-base md:text-lg font-bold font-mono text-white tracking-wide">
            {directive.title}
          </h3>
          {directive.subtitle && (
            <p className="text-xs text-slate-400 font-mono">
              {directive.subtitle}
            </p>
          )}
        </div>

        {/* Action Button: Edit Directive */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleOpenEdit}
            className="px-3.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 hover:text-cyan-200 font-mono text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>EDIT DESCRIPTION</span>
          </button>
        </div>
      </div>

      {/* Main Formatted Content */}
      <div className="relative z-10 py-1">
        <div className="space-y-1 font-mono">{renderFormattedContent(directive.content)}</div>
      </div>

      {/* Footer Metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-[10px] font-mono text-slate-500 relative z-10">
        <div className="flex items-center gap-2">
          <span className="text-slate-400">DISPATCH AUTHORITY:</span>
          <span className="text-cyan-400 font-semibold">{directive.author}</span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400">
          <Clock className="w-3 h-3 text-slate-500" />
          <span>LAST UPDATED: {formattedDate}</span>
        </div>
      </div>

      {/* Professional Full-Feature Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
          <div className="panel max-w-3xl w-full border border-cyan-500/50 bg-slate-950 relative shadow-2xl flex flex-col max-h-[90vh] overflow-hidden">
            {/* Modal Header */}
            <div className="p-4 md:p-5 border-b border-white/10 flex items-start justify-between gap-3 bg-slate-900/80">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="p-1 rounded bg-cyan-500/20 text-cyan-400">
                    <Edit3 className="w-4 h-4" />
                  </span>
                  <span className="font-mono text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    OPERATOR CONTENT CONSOLE
                  </span>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    SAVES DIRECTLY TO WEBSITE
                  </span>
                </div>
                <h3 className="text-base font-bold font-mono text-white">
                  Edit Website Description & Custom Directive
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5">
                  Write any announcement, mission statement, or bio. Changes reflect immediately on the live platform.
                </p>
              </div>

              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Templates Bar */}
            <div className="px-4 md:px-5 py-2.5 bg-black/40 border-b border-white/10 flex flex-wrap items-center gap-2 text-xs font-mono">
              <span className="text-[11px] text-slate-400 uppercase font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                PRESETS:
              </span>
              {TEMPLATES.map((t, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleApplyTemplate(t)}
                  className="px-2.5 py-1 rounded bg-white/5 hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-500/40 text-slate-300 hover:text-cyan-200 transition-colors text-[11px]"
                >
                  {t.name}
                </button>
              ))}
            </div>

            {/* Modal Body / Scrollable Form */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-4 md:p-5 space-y-4">
              {/* Tabs: Edit Mode vs Live Preview */}
              <div className="flex items-center justify-between pb-2 border-b border-white/10 font-mono text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('edit')}
                    className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                      previewTab === 'edit'
                        ? 'bg-cyan-500 text-black font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Code className="w-3.5 h-3.5" />
                    <span>EDITOR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('preview')}
                    className={`px-3 py-1 rounded-md transition-colors flex items-center gap-1.5 ${
                      previewTab === 'preview'
                        ? 'bg-cyan-500 text-black font-bold'
                        : 'bg-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>LIVE PREVIEW</span>
                  </button>
                </div>

                <span className="text-[10px] text-slate-500">
                  {formContent.length} characters
                </span>
              </div>

              {previewTab === 'edit' ? (
                <div className="space-y-3.5">
                  {/* Title & Tag Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2 space-y-1">
                      <label className="text-[11px] font-mono text-slate-400 uppercase font-bold">
                        Directive Title
                      </label>
                      <input
                        type="text"
                        value={formTitle}
                        onChange={(e) => setFormTitle(e.target.value)}
                        placeholder="e.g. BLACKHAT.IO // THREAT DEFENSE DIRECTIVE"
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-mono text-slate-400 uppercase font-bold">
                        Classification Tag
                      </label>
                      <select
                        value={formTag}
                        onChange={(e) => setFormTag(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400"
                      >
                        <option value="MISSION DIRECTIVE">MISSION DIRECTIVE</option>
                        <option value="SECURITY ADVISORY">SECURITY ADVISORY</option>
                        <option value="EXECUTIVE BULLETIN">EXECUTIVE BULLETIN</option>
                        <option value="OPERATIONAL PROTOCOL">OPERATIONAL PROTOCOL</option>
                        <option value="PLATFORM ANNOUNCEMENT">PLATFORM ANNOUNCEMENT</option>
                        <option value="COMMUNITY NOTICE">COMMUNITY NOTICE</option>
                      </select>
                    </div>
                  </div>

                  {/* Subtitle / Mission Scope */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-slate-400 uppercase font-bold">
                      Subtitle / Brief Description Line
                    </label>
                    <input
                      type="text"
                      value={formSubtitle}
                      onChange={(e) => setFormSubtitle(e.target.value)}
                      placeholder="e.g. Elite offensive security research and sovereign cyber defense."
                      className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400"
                    />
                  </div>

                  {/* Formatting quick helpers */}
                  <div className="flex flex-wrap items-center gap-1.5 p-2 bg-black/40 rounded-lg border border-white/10 text-xs font-mono">
                    <span className="text-[10px] text-slate-500 uppercase mr-1">FORMAT TOOLS:</span>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n### Subheading Title\n')}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px]"
                    >
                      + Heading
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet(' **bold text** ')}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px]"
                    >
                      + Bold
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n* Bullet point item')}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px]"
                    >
                      + Bullet List
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet('\n> Important highlight block quote\n')}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px]"
                    >
                      + Quote Block
                    </button>
                    <button
                      type="button"
                      onClick={() => handleInsertSnippet(' `command_or_variable` ')}
                      className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-[10px]"
                    >
                      + Code Tag
                    </button>
                  </div>

                  {/* Content Body Textarea */}
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-slate-400 uppercase font-bold flex items-center justify-between">
                      <span>Description & Body Content</span>
                      <span className="text-[10px] text-slate-500 font-normal">Supports Markdown (###, *, &gt;, `code`, **bold**)</span>
                    </label>
                    <textarea
                      rows={9}
                      value={formContent}
                      onChange={(e) => setFormContent(e.target.value)}
                      placeholder="Write your platform description, mission statement, contact instructions, or operator bulletin here..."
                      className="w-full p-3 rounded-lg bg-slate-900 border border-white/20 text-white font-mono text-xs leading-relaxed focus:outline-none focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 resize-y"
                      required
                    />
                  </div>
                </div>
              ) : (
                /* Live Preview View */
                <div className="p-4 rounded-lg bg-black/60 border border-cyan-500/30 space-y-3">
                  <div className="space-y-1 pb-3 border-b border-white/10">
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-[10px] font-mono font-bold uppercase">
                      {formTag || 'DIRECTIVE'}
                    </span>
                    <h4 className="text-base font-bold font-mono text-white mt-1">
                      {formTitle || 'Untitled Directive'}
                    </h4>
                    {formSubtitle && (
                      <p className="text-xs font-mono text-slate-400">{formSubtitle}</p>
                    )}
                  </div>
                  <div className="py-2">
                    {renderFormattedContent(formContent || '*No content entered yet.*')}
                  </div>
                </div>
              )}

              {/* Modal Footer / Save Actions */}
              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleResetToDefault}
                  className="text-xs font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>RESET TO FACTORY DEFAULT</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white font-mono text-xs font-bold transition-colors"
                  >
                    CANCEL
                  </button>
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-5 py-2 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-black font-mono text-xs font-bold flex items-center gap-1.5 transition-all shadow-md disabled:opacity-50"
                  >
                    {saveSuccess ? (
                      <>
                        <Check className="w-4 h-4 text-black" />
                        <span>SAVED TO WEBSITE!</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        <span>{isSaving ? 'SYNCHRONIZING...' : 'SAVE TO WEBSITE'}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
