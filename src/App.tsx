import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { Courses } from './components/Courses';
import { Forum } from './components/Forum';
import { Lab } from './components/Lab';
import { Leaderboard } from './components/Leaderboard';
import { OsintModule } from './components/OsintModule';
import { FirewallModule } from './components/FirewallModule';
import { FourDSpaceIntro } from './components/FourDSpaceIntro';
import { AiOrbWidget } from './components/AiOrbWidget';
import { AdminPanel } from './components/AdminPanel';
import { auth } from './firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import spaceWallpaper from './assets/images/deep_space_wallpaper_1789753654768.jpg';

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin' || path.startsWith('/admin/')) {
        return 'admin';
      }
      if (path === '/courses' || path.startsWith('/courses/')) return 'courses';
      if (path === '/osint' || path.startsWith('/osint/')) return 'osint';
      if (path === '/lab' || path.startsWith('/lab/')) return 'lab';
      if (path === '/forum' || path.startsWith('/forum/')) return 'forum';
      if (path === '/leaderboard' || path.startsWith('/leaderboard/')) return 'leaderboard';
    }
    return 'dashboard';
  });

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [showIntro, setShowIntro] = useState(() => {
    // Only auto-show intro once per session, and do not interrupt direct navigation to admin
    if (typeof window !== 'undefined' && window.location.pathname.toLowerCase().startsWith('/admin')) {
      return false;
    }
    return !sessionStorage.getItem('blackhat_intro_played');
  });

  const handleIntroComplete = () => {
    sessionStorage.setItem('blackhat_intro_played', 'true');
    setShowIntro(false);
  };

  const handleSetView = (view: string) => {
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      const targetPath = view === 'admin' ? '/admin' : view === 'dashboard' ? '/' : `/${view}/`;
      if (window.location.pathname !== targetPath) {
        window.history.pushState(null, '', targetPath);
      }
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname.toLowerCase();
      if (path === '/admin' || path.startsWith('/admin/')) {
        setCurrentView('admin');
      } else if (path === '/courses' || path.startsWith('/courses/')) {
        setCurrentView('courses');
      } else if (path === '/osint' || path.startsWith('/osint/')) {
        setCurrentView('osint');
      } else if (path === '/lab' || path.startsWith('/lab/')) {
        setCurrentView('lab');
      } else if (path === '/forum' || path.startsWith('/forum/')) {
        setCurrentView('forum');
      } else if (path === '/leaderboard' || path.startsWith('/leaderboard/')) {
        setCurrentView('leaderboard');
      } else {
        setCurrentView('dashboard');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <>
      {/* 4D Space Video Hyperspace Transit */}
      {showIntro && (
        <FourDSpaceIntro onComplete={handleIntroComplete} />
      )}

      <div className="relative w-full h-full min-h-screen universe-bg flex flex-col md:flex-row overflow-hidden text-[#e2e8f0]">
        {/* Deep Space Cosmic Wallpaper - Hardware accelerated */}
        <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none" style={{ transform: 'translate3d(0,0,0)' }}>
          <img
            src={spaceWallpaper}
            alt="Space Cosmos Wallpaper"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#030712]/50 via-transparent to-[#030712]/70" />
        </div>
        <div className="star-field"></div>
        <div className="milky-way-core"></div>
        <div className="milky-way-disk"></div>
        <Sidebar
          currentView={currentView}
          setCurrentView={handleSetView}
          user={user}
          onReplayIntro={() => setShowIntro(true)}
        />
        
        <main className="flex-1 overflow-hidden relative z-10 p-2 md:p-4 pb-16 md:pb-4 max-w-full">
          <div className="h-full overflow-y-auto overflow-x-hidden touch-scroll rounded-xl pb-3 md:pb-4 max-w-full">
            {authLoading ? (
              <div className="w-full h-96 flex items-center justify-center font-mono text-cyan-400 animate-pulse">
                INITIALIZING CYBER TELEMETRY...
              </div>
            ) : (
              <>
                {currentView === 'dashboard' && <Dashboard user={user} onReplayIntro={() => setShowIntro(true)} setCurrentView={handleSetView} />}
                {currentView === 'courses' && <Courses user={user} />}
                {currentView === 'firewall' && <FirewallModule user={user} onBackToDashboard={() => handleSetView('dashboard')} />}
                {currentView === 'osint' && <OsintModule user={user} />}
                {currentView === 'forum' && <Forum user={user} />}
                {currentView === 'lab' && <Lab />}
                {currentView === 'leaderboard' && <Leaderboard user={user} />}
                {currentView === 'admin' && <AdminPanel user={user} onNavigate={handleSetView} />}
              </>
            )}
          </div>
        </main>

        {/* Floating Gemini AI Small Ball on Right Side */}
        <AiOrbWidget />
      </div>
    </>
  );
}
