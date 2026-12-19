import React, { useState } from 'react';
import { ExternalLink, Copy, Check, ShieldAlert, X, Compass, Globe } from 'lucide-react';

interface InAppBrowserNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  reason?: string;
}

export function InAppBrowserNoticeModal({ isOpen, onClose, reason }: InAppBrowserNoticeModalProps) {
  const [copied, setCopied] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : 'https://blackhat-lab.ai.studio';

  if (!isOpen) return null;

  const handleCopy = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleOpenBrowser = () => {
    // Attempt standard window.open or intent
    window.open(currentUrl, '_system');
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="panel w-full max-w-md p-5 md:p-6 border border-amber-500/40 bg-slate-950/95 shadow-[0_0_35px_rgba(245,158,11,0.25)] rounded-2xl relative space-y-4">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          title="Dismiss"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header Badge */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-mono text-sm font-bold text-white uppercase tracking-wider">
              Google Sign-In Restriction
            </h3>
            <p className="text-[11px] text-amber-400 font-mono">
              Instagram In-App Browser Detected
            </p>
          </div>
        </div>

        {/* Explanation */}
        <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs text-slate-300 font-sans leading-relaxed space-y-2">
          <p>
            Google strictly blocks OAuth login popups inside embedded webviews (such as the <strong>Instagram, TikTok, and Facebook</strong> in-app browsers) to prevent credential theft (`disallowed_useragent`).
          </p>
          <p className="text-slate-400 text-[11px]">
            To sign in securely with your Google account, open this link in your phone's real browser (Chrome, Safari, or Brave).
          </p>
        </div>

        {/* Instructions */}
        <div className="space-y-2 text-xs font-mono">
          <div className="text-slate-400 text-[11px] uppercase tracking-wider">Quick Solution:</div>
          <div className="p-2.5 rounded-lg bg-black/40 border border-white/10 space-y-1.5">
            <div className="flex items-start gap-2 text-slate-200">
              <span className="font-bold text-cyan-400">1.</span>
              <span>Tap the <strong>three dots (⋮ or •••)</strong> in the top-right corner of Instagram.</span>
            </div>
            <div className="flex items-start gap-2 text-slate-200">
              <span className="font-bold text-cyan-400">2.</span>
              <span>Select <strong>"Open in external browser"</strong> or <strong>"Open in Chrome / Safari"</strong>.</span>
            </div>
          </div>
        </div>

        {/* Copy Link Action */}
        <div className="space-y-2 pt-1">
          <button
            onClick={handleCopy}
            className="w-full py-2.5 px-4 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-black" />
                <span>LINK COPIED TO CLIPBOARD!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-black" />
                <span>COPY LINK TO PASTE IN CHROME</span>
              </>
            )}
          </button>

          <button
            onClick={onClose}
            className="w-full py-2 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white font-mono text-xs transition-colors"
          >
            Continue as Guest (Air-Gapped)
          </button>
        </div>
      </div>
    </div>
  );
}
