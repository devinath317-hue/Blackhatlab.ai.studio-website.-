import React, { useState, useEffect } from 'react';
import { MOCK_COURSES } from '../data';
import { Course, Module } from '../types';
import { ChevronRight, TerminalSquare, Database, Globe, PlayCircle, ShieldCheck, X, Shield, BookOpen, RefreshCw, Award, CheckCircle2, Sparkles } from 'lucide-react';
import { User } from 'firebase/auth';
import { collection, onSnapshot, doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { DailyQuizView } from './DailyQuizView';

interface CoursesProps {
  user: User | null;
}

export function Courses({ user }: CoursesProps) {
  const [activeTab, setActiveTab] = useState<'modules' | 'quiz'>('modules');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [courseProgressMap, setCourseProgressMap] = useState<Record<string, any>>({});
  const [completionToast, setCompletionToast] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      setCourseProgressMap({});
      return;
    }
    const unsub = onSnapshot(collection(db, 'users', user.uid, 'courseProgress'), (snapshot) => {
      const progress: Record<string, any> = {};
      snapshot.forEach(d => {
        progress[d.id] = d.data();
      });
      setCourseProgressMap(progress);
    });
    return () => unsub();
  }, [user]);

  const coursesWithProgress = MOCK_COURSES.map(course => {
    const p = courseProgressMap[course.id];
    const completedModuleIds = p ? p.completedModuleIds || [] : [];
    const progress = p ? p.progress : 0;
    
    return {
      ...course,
      progress: user ? progress : 0,
      modules: course.modules.map(mod => ({
        ...mod,
        completed: user ? completedModuleIds.includes(mod.id) : false
      }))
    };
  });

  const handleMarkComplete = async (courseId: string, moduleId: string) => {
    if (!user) return;
    const p = courseProgressMap[courseId] || { completedModuleIds: [], progress: 0 };
    if (p.completedModuleIds.includes(moduleId)) return;
    
    const newCompleted = [...p.completedModuleIds, moduleId];
    const course = MOCK_COURSES.find(c => c.id === courseId);
    const total = course?.modules.length || 1;
    const newProgress = Math.round((newCompleted.length / total) * 100);

    const docRef = doc(db, 'users', user.uid, 'courseProgress', courseId);
    await setDoc(docRef, {
      progress: newProgress,
      completedModuleIds: newCompleted
    }, { merge: true });

    // Update user stats
    const userRef = doc(db, 'users', user.uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      const userData = userSnap.data();
      await setDoc(userRef, {
        xp: (userData.xp || 0) + 150,
        completedModules: (userData.completedModules || 0) + 1,
        level: userData.level || 1,
        activeCertifications: userData.activeCertifications || 0
      }, { merge: true });
    }

    if (newProgress === 100) {
      setCompletionToast(`🎉 CONGRATULATIONS! Course "${course?.title}" successfully cleared! +150 XP Credited.`);
      setTimeout(() => setCompletionToast(null), 6000);
    }
  };

  const handleResetProgress = async (courseId: string) => {
    if (!user) return;
    const docRef = doc(db, 'users', user.uid, 'courseProgress', courseId);
    await setDoc(docRef, {
      progress: 0,
      completedModuleIds: []
    }, { merge: true });
    setCompletionToast(`🔄 Course progress reset. Ready to restart!`);
    setTimeout(() => setCompletionToast(null), 4000);
  };

  if (selectedCourseId) {
    const selectedCourse = coursesWithProgress.find(c => c.id === selectedCourseId)!;
    return (
      <CourseDetail 
        course={selectedCourse} 
        onBack={() => setSelectedCourseId(null)} 
        user={user}
        onMarkComplete={(moduleId) => handleMarkComplete(selectedCourse.id, moduleId)}
        onResetProgress={() => handleResetProgress(selectedCourse.id)}
      />
    );
  }

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-700">
      <header className="mb-4 flex flex-col md:flex-row justify-between items-start md:items-end gap-3">
        <div>
          <h2 className="text-2xl font-bold mb-1 uppercase font-mono">
            <span className="text-[var(--color-neon-cyan)]">Module:</span> Training &amp; Assessment
          </h2>
          <p className="text-sm opacity-70">
            Select a target course or take the 24-hour rotating daily quiz.
          </p>
        </div>

        <div className="flex gap-2 font-mono text-xs">
          <button
            onClick={() => setActiveTab('modules')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${activeTab === 'modules' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white bg-white/5'}`}
          >
            TRAINING MODULES
          </button>
          <button
            onClick={() => setActiveTab('quiz')}
            className={`px-4 py-2 rounded-lg font-bold transition-all flex items-center gap-1.5 ${activeTab === 'quiz' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white bg-white/5'}`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            DAILY ROTATING QUIZ
          </button>
        </div>
      </header>

      {completionToast && (
        <div className="p-4 rounded-xl bg-emerald-950/90 border border-emerald-500 text-emerald-200 font-mono text-xs flex items-center justify-between shadow-[0_0_20px_rgba(16,185,129,0.3)] animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{completionToast}</span>
          </div>
          <button onClick={() => setCompletionToast(null)} className="text-emerald-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {!user && (
        <div className="p-4 border border-emerald-500/50 bg-emerald-500/10 text-emerald-400 font-mono text-xs rounded flex items-center gap-2">
          <Shield className="w-4 h-4 shrink-0" />
          <span>GUEST ACCESS: Progress and course clearing will not be saved without authentication.</span>
        </div>
      )}

      {activeTab === 'modules' ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {coursesWithProgress.map(course => (
            <div 
              key={course.id} 
              onClick={() => setSelectedCourseId(course.id)}
              className="group cursor-pointer panel hover:border-[var(--color-neon-cyan)] p-6 transition-all duration-300 hover:shadow-[0_0_20px_rgba(0,243,255,0.15)] relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-[var(--color-neon-cyan)]/5 rounded-full blur-3xl group-hover:bg-[var(--color-neon-cyan)]/20 transition-colors" />
              
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-lg font-bold mb-1 group-hover:text-[var(--color-neon-cyan)] transition-colors">
                    {course.title}
                  </h3>
                  <span className={`text-[10px] font-mono px-2 py-1 border rounded uppercase ${
                    course.level === 'Advanced' ? 'text-red-400 border-red-500/30 bg-red-500/10' : 
                    course.level === 'Intermediate' ? 'text-orange-400 border-orange-500/30 bg-orange-500/10' : 
                    'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                  }`}>
                    {course.level}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xl font-mono font-bold text-[var(--color-neon-cyan)]">{course.progress}%</span>
                </div>
              </div>

              <p className="opacity-70 text-xs mb-6 leading-relaxed">
                {course.description}
              </p>

              <div className="flex items-center justify-between">
                <div className="flex gap-2">
                  {course.tags.map(tag => (
                    <span key={tag} className="text-[10px] font-mono opacity-60 bg-white/5 px-2 py-1 border border-white/10 rounded">
                      {tag}
                    </span>
                  ))}
                </div>
                <ChevronRight className="w-5 h-5 text-[var(--color-neon-cyan)] opacity-0 group-hover:opacity-100 transition-opacity translate-x-[-10px] group-hover:translate-x-0" />
              </div>

              <div className="absolute bottom-0 left-0 h-1 bg-white/10 w-full">
                <div 
                  className="h-full bg-[var(--color-neon-cyan)] progress-bar-inner" 
                  style={{ width: `${course.progress}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <DailyQuizView user={user} />
      )}
    </div>
  );
}

function CourseDetail({ course, onBack, user, onMarkComplete, onResetProgress }: { course: Course; onBack: () => void; user: User | null; onMarkComplete: (moduleId: string) => void; onResetProgress: () => void }) {
  const [activeModule, setActiveModule] = useState<Module | null>(null);

  if (activeModule) {
    return (
      <div className="p-4 space-y-4 animate-in slide-in-from-right-8 duration-500 h-full flex flex-col">
        <header className="flex items-center justify-between panel p-4 shrink-0">
          <div>
            <h2 className="text-xl font-bold text-[var(--color-neon-cyan)]">{activeModule.title}</h2>
            <p className="text-xs font-mono opacity-70">TYPE: {activeModule.type.toUpperCase()}</p>
          </div>
          <button 
            onClick={() => setActiveModule(null)}
            className="p-2 bg-white/5 hover:bg-red-500/20 text-white hover:text-red-400 rounded transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        <div className="flex-1 panel p-6 overflow-y-auto leading-relaxed space-y-4">
          {activeModule.content?.split('\n').map((line, idx) => {
            if (line.startsWith('# ')) {
              return <h1 key={idx} className="text-2xl md:text-3xl font-black text-[var(--color-neon-cyan)] mb-6 uppercase tracking-wider">{line.replace('# ', '')}</h1>;
            }
            if (line.startsWith('## ')) {
              return <h2 key={idx} className="text-xl md:text-2xl font-bold text-[var(--color-neon-magenta)] mt-8 mb-4 border-b border-[var(--color-neon-magenta)]/30 pb-2">{line.replace('## ', '')}</h2>;
            }
            if (line.startsWith('> ')) {
              return (
                <div key={idx} className="bg-black/60 p-4 rounded-lg font-mono text-emerald-400 my-4 border-l-4 border-emerald-500 shadow-inner overflow-x-auto whitespace-pre">
                  {line.replace('> ', '')}
                </div>
              );
            }
            if (line.startsWith('- ')) {
              return (
                <div key={idx} className="flex items-start gap-2 ml-4 my-2 text-gray-300">
                  <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-neon-magenta)] mt-2 shrink-0"></div>
                  <p>{line.replace('- ', '')}</p>
                </div>
              );
            }
            if (line.startsWith('Concept') || line.startsWith('Operational Log')) {
               const parts = line.split(':');
               const label = parts[0];
               const rest = parts.slice(1).join(':');
               return (
                 <p key={idx} className="text-sm md:text-base text-gray-300 mb-3 border-l-2 border-[var(--color-neon-cyan)]/30 pl-4 py-1">
                   <strong className="text-[var(--color-neon-cyan)] font-mono">{label}:</strong>{rest}
                 </p>
               );
            }
            if (line.trim() === '') return <div key={idx} className="h-2"></div>;
            return <p key={idx} className="text-sm md:text-base text-gray-200 mb-3 font-sans">{line}</p>;
          }) || <div className="text-center opacity-50 py-10 font-mono">No telemetry data found for this module.</div>}
        </div>
        
        <div className="shrink-0 flex justify-end">
          <button 
            onClick={() => {
              onMarkComplete(activeModule.id);
              setActiveModule(null);
            }}
            disabled={!user || activeModule.completed}
            className="px-6 py-3 bg-[var(--color-neon-cyan)] text-black font-black uppercase text-xs tracking-widest shadow-[0_0_15px_rgba(0,243,255,0.3)] hover:shadow-[0_0_25px_rgba(0,243,255,0.5)] transition-all rounded disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {activeModule.completed ? 'COMPLETED' : 'Mark Complete'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 animate-in slide-in-from-right-8 duration-500">
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="text-[var(--color-neon-cyan)] font-mono text-xs hover:opacity-80 flex items-center gap-2 transition-colors uppercase font-bold"
        >
          <ChevronRight className="w-4 h-4 rotate-180" />
          Return to Modules
        </button>

        <button
          onClick={onResetProgress}
          className="px-3 py-1.5 rounded bg-rose-950/40 hover:bg-rose-950 text-rose-300 border border-rose-500/30 text-xs font-mono flex items-center gap-1.5 transition-colors"
          title="Reset course progress and restart course"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Restart Course / Reset Progress</span>
        </button>
      </div>

      <header className="panel p-6">
        <h2 className="text-2xl font-bold mb-2">{course.title}</h2>
        <p className="text-sm opacity-70">Progress: <span className="font-mono text-[var(--color-neon-cyan)]">{course.progress}%</span> | Status: {(user && course.progress === 100) ? 'COMPLETED' : 'IN_PROGRESS'}</p>
      </header>

      <div className="space-y-4">
        <h3 className="text-xs font-mono text-[var(--color-neon-magenta)] mb-4 uppercase">SYLLABUS</h3>
        {course.modules.map((mod, idx) => (
          <div 
            key={mod.id} 
            onClick={() => setActiveModule(mod)}
            className={`p-4 panel flex items-center justify-between cursor-pointer transition-colors group ${
              mod.completed 
                ? 'border-[var(--color-neon-cyan)]/30 opacity-80' 
                : 'border-[var(--color-border-glass)] hover:border-[var(--color-neon-cyan)] hover:bg-white/5'
            }`}
          >
            <div className="flex items-center gap-4">
              <div className="font-mono text-xs opacity-50 w-8 group-hover:text-[var(--color-neon-cyan)] transition-colors">{(idx + 1).toString().padStart(2, '0')}</div>
              {mod.type === 'theory' && <BookOpenIcon />}
              {mod.type === 'installation' && <TerminalSquare className="text-[var(--color-neon-magenta)]" />}
              {mod.type === 'practical' && <PlayCircle className="text-[var(--color-neon-cyan)]" />}
              
              <div>
                <div className={`text-sm font-bold ${mod.completed ? 'text-[var(--color-neon-cyan)]' : 'text-white'}`}>
                  {mod.title}
                </div>
                <div className="text-[10px] opacity-60 mt-1 uppercase">
                  Type: {mod.type} | Est. Time: {mod.durationMinutes}m
                </div>
              </div>
            </div>

            <div>
              {mod.completed ? (
                <ShieldCheck className="text-[var(--color-neon-cyan)] w-5 h-5 neon-text" />
              ) : (
                <button className="px-4 py-2 border border-[var(--color-neon-cyan)]/50 text-[var(--color-neon-cyan)] text-[10px] uppercase font-bold group-hover:bg-[var(--color-neon-cyan)]/10 transition-colors rounded">
                  OPEN
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function BookOpenIcon() {
  return <BookOpen className="text-[var(--color-neon-magenta)] w-5 h-5" />;
}
