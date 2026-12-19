import React, { useState } from 'react';
import { LayoutDashboard, BookOpen, MessageSquare, Settings, Terminal, LogOut, Shield, Trophy, Fingerprint, Orbit, Mail, Sliders } from 'lucide-react';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import { signOut, signInWithPopup, GoogleAuthProvider, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { InAppBrowserNoticeModal } from './auth/InAppBrowserNoticeModal';

interface SidebarProps {
  currentView: string;
  setCurrentView: (view: string) => void;
  user: User | null;
  onReplayIntro?: () => void;
}

export function Sidebar({ currentView, setCurrentView, user, onReplayIntro }: SidebarProps) {
  const [showInAppBrowserModal, setShowInAppBrowserModal] = useState(false);
  const [inAppBrowserReason, setInAppBrowserReason] = useState('');

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { id: 'courses', label: 'Modules', icon: BookOpen, path: '/courses/' },
    { id: 'osint', label: 'OSINT', icon: Fingerprint, path: '/osint/' },
    { id: 'lab', label: 'Lab', icon: Terminal, path: '/lab/' },
    { id: 'forum', label: 'Community', icon: MessageSquare, path: '/forum/' },
    { id: 'leaderboard', label: 'Rankings', icon: Trophy, path: '/leaderboard/' },
  ];

  const handleLogout = () => {
    signOut(auth);
  };

  const isInAppBrowser = () => {
    if (typeof window === 'undefined') return false;
    const ua = navigator.userAgent || navigator.vendor || (window as any).opera || '';
    return /Instagram|FBAN|FBAV|ByteDance|TikTok|Snapchat|Line|MicroMessenger/i.test(ua);
  };

  const handleLogin = async () => {
    // If inside Instagram or other embedded webview, warn immediately
    if (isInAppBrowser()) {
      setShowInAppBrowserModal(true);
      return;
    }

    try {
      const provider = new GoogleAuthProvider();
      // Forces the account chooser so users can select an existing Gmail or add another account
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      
      const userDocRef = doc(db, 'users', result.user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (!userDoc.exists()) {
        try {
          await setDoc(userDocRef, {
            email: result.user.email,
            level: 1,
            xp: 0,
            completedModules: 0,
            activeCertifications: 0,
            createdAt: serverTimestamp()
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `users/${result.user.uid}`);
        }
      }
    } catch (err: any) {
      console.error(err);
      // If error is disallowed_useragent or popup blocked/closed
      if (err?.code === 'auth/disallowed-useragent' || err?.code === 'auth/popup-blocked' || isInAppBrowser()) {
        setShowInAppBrowserModal(true);
      }
    }
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <div className="hidden md:flex w-64 h-full panel flex-col z-20 m-4 mr-0 shrink-0">
        <div className="p-4 border-b border-[var(--color-border-glass)] flex items-center gap-3">
          <div className="w-10 h-10 border-2 border-[var(--color-neon-cyan)] rotate-45 flex items-center justify-center shadow-[0_0_15px_rgba(0,243,255,0.3)] shrink-0">
            <span className="-rotate-45 font-bold text-xs neon-text">BH</span>
          </div>
          <div>
            <h1 className="text-[14px] font-extrabold tracking-tighter neon-text uppercase leading-tight">
              blackhat.io
            </h1>
            <p className="text-[8px] opacity-60 font-mono tracking-widest mt-1">OFFENSIVE SECURITY</p>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <a
                key={item.id}
                href={item.path}
                onClick={(e) => {
                  if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                    e.preventDefault();
                    setCurrentView(item.id);
                  }
                }}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-md transition-all duration-300 font-mono text-sm ${
                  isActive
                    ? 'bg-[var(--color-neon-cyan)]/15 text-[var(--color-neon-cyan)] border border-[var(--color-neon-cyan)]/50 shadow-[inset_0_0_12px_rgba(0,243,255,0.15)]'
                    : 'text-gray-400 hover:text-[var(--color-neon-cyan)] hover:bg-[var(--color-neon-cyan)]/5 border border-transparent'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span className="uppercase text-xs font-bold">{item.label}</span>
                </div>
                <span className="text-[10px] text-cyan-400/30 font-mono hidden xl:inline">
                  {item.path}
                </span>
              </a>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[var(--color-border-glass)] space-y-2">
          {/* Real Website Firewall & Multi-Tier WAF Gateway / Author Control Room */}
          <button
            onClick={() => setCurrentView('firewall')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border transition-all font-mono text-xs uppercase font-bold ${
              currentView === 'firewall'
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                : 'text-gray-300 hover:text-emerald-300 bg-emerald-950/20 hover:bg-emerald-950/40 border-emerald-500/30'
            }`}
            title="Open Author Security Control Room (WAF Rules, Traffic Telemetry, Rate Limits)"
          >
            <div className="flex items-center gap-2.5">
              <Shield className="w-4 h-4 text-emerald-400" />
              <span>WAF Control Room</span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-mono border border-emerald-500/40">
              AUTHOR
            </span>
          </button>



          {onReplayIntro && (
            <button
              onClick={onReplayIntro}
              className="w-full flex items-center gap-3 px-3 py-2 text-cyan-300 hover:text-cyan-200 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-all font-mono text-xs uppercase font-bold shadow-sm group"
              title="Launch 6s 4D Space Hyperspace Warp Sequence"
            >
              <Orbit className="w-4 h-4 text-cyan-400 group-hover:rotate-180 transition-transform duration-700" />
              <span>4D Space Warp</span>
            </button>
          )}

          <button 
            onClick={() => {
              setCurrentView('dashboard');
              setTimeout(() => {
                document.getElementById('institutional-about')?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-rose-300 transition-colors font-sans text-xs uppercase font-bold"
          >
            <Mail className="w-4 h-4 text-rose-400" />
            <span>About & Contact</span>
          </button>

          <button className="w-full flex items-center gap-3 px-4 py-2.5 text-gray-400 hover:text-[var(--color-neon-cyan)] transition-colors font-mono text-xs uppercase font-bold">
            <Settings className="w-4 h-4" />
            Settings
          </button>
          
          {user ? (
            <button 
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 text-[var(--color-neon-magenta)] hover:opacity-80 transition-colors font-mono text-xs uppercase font-bold"
            >
              <LogOut className="w-4 h-4" />
              Disconnect
            </button>
          ) : (
            <button 
              onClick={handleLogin}
              className="w-full flex items-center gap-3 px-4 py-3 text-emerald-400 hover:bg-emerald-500/10 border border-emerald-500/30 transition-colors font-mono text-xs uppercase font-bold rounded"
            >
              <Shield className="w-4 h-4" />
              Authenticate
            </button>
          )}
        </div>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-16 border-t border-white/10 z-50 flex items-center justify-around px-1 pb-safe bg-slate-950/95 backdrop-blur-xl">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <a
              key={item.id}
              href={item.path}
              onClick={(e) => {
                if (!e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault();
                  setCurrentView(item.id);
                }
              }}
              className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors ${
                isActive ? 'text-[var(--color-neon-cyan)]' : 'text-gray-500 hover:text-gray-300'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter">{item.label}</span>
            </a>
          );
        })}

        {user ? (
          <button
            onClick={handleLogout}
            className="flex flex-col items-center justify-center w-full h-full gap-1 transition-colors text-[var(--color-neon-magenta)] hover:opacity-80"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-tighter">Exit</span>
          </button>
        ) : (
          <button
            onClick={handleLogin}
            className="flex flex-col items-center justify-center w-full h-full gap-1 transition-colors text-emerald-400 hover:opacity-80"
          >
            <Shield className="w-5 h-5" />
            <span className="text-[9px] uppercase font-bold tracking-tighter">Login</span>
          </button>
        )}
      </div>

      {/* In-App Browser (Instagram / TikTok / Facebook) Warning Modal */}
      <InAppBrowserNoticeModal
        isOpen={showInAppBrowserModal}
        onClose={() => setShowInAppBrowserModal(false)}
        reason={inAppBrowserReason}
      />
    </>
  );
}
