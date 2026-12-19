import React, { useState, useEffect } from 'react';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '../firebase';
import { Trophy, Medal, Target, UserCircle } from 'lucide-react';
import { User } from 'firebase/auth';

export function Leaderboard({ user }: { user: User | null }) {
  const [leaders, setLeaders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }
    async function fetchLeaders() {
      try {
        const q = query(collection(db, 'users'), orderBy('xp', 'desc'), limit(10));
        const querySnapshot = await getDocs(q);
        const fetched = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setLeaders(fetched);
      } catch (e) {
        console.error("Error fetching leaderboard:", e);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaders();
  }, []);

  return (
    <div className="p-4 space-y-6 animate-in fade-in duration-700 h-full flex flex-col">
      <header className="mb-2 md:mb-6">
        <h2 className="text-xl md:text-2xl font-bold mb-1 uppercase flex items-center gap-2">
          <Trophy className="text-yellow-400" />
          <span className="text-yellow-400">Global</span> Leaderboard
        </h2>
        <p className="text-xs md:text-sm opacity-70">
          Top operators ranked by total experience points.
        </p>
      </header>

      <div className="panel p-0 flex-1 overflow-hidden flex flex-col">
        <div className="grid grid-cols-12 gap-4 p-4 border-b border-white/10 text-xs font-mono font-bold text-gray-400 uppercase bg-black/40">
          <div className="col-span-2 md:col-span-1 text-center">Rank</div>
          <div className="col-span-6 md:col-span-5">Operator</div>
          <div className="col-span-4 md:col-span-3 text-right">XP Total</div>
          <div className="hidden md:block col-span-3 text-right">Modules Pwned</div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {!user ? (
            <div className="text-center py-10 text-gray-500 font-mono">AUTHENTICATION REQUIRED TO VIEW SECURE COMMS.</div>
          ) : loading ? (
            <div className="text-center py-10 text-gray-500 font-mono animate-pulse">Syncing satellite data...</div>
          ) : leaders.length === 0 ? (
            <div className="text-center py-10 text-gray-500 font-mono">No operators found on the grid.</div>
          ) : (
            leaders.map((user, idx) => (
              <div key={user.id} className="grid grid-cols-12 gap-4 p-4 rounded-lg bg-white/5 border border-white/10 items-center hover:bg-white/10 transition-colors">
                <div className="col-span-2 md:col-span-1 flex justify-center">
                  {idx === 0 ? <Trophy className="text-yellow-400" /> : 
                   idx === 1 ? <Medal className="text-gray-300" /> : 
                   idx === 2 ? <Medal className="text-orange-400" /> : 
                   <span className="font-mono text-gray-500">#{idx + 1}</span>}
                </div>
                <div className="col-span-6 md:col-span-5 flex items-center gap-3">
                  <UserCircle className={`w-8 h-8 ${idx === 0 ? 'text-yellow-400' : 'text-gray-400'}`} />
                  <div>
                    <div className="font-bold font-mono text-sm">
                      {user.name || (user.id ? `OPERATOR-${user.id.slice(0, 5).toUpperCase()}` : 'Anonymous Operative')}
                    </div>
                    <div className="text-[10px] text-[var(--color-neon-cyan)] uppercase">Level {Math.floor((user.xp || 0) / 1000) + 1} Operator</div>
                  </div>
                </div>
                <div className="col-span-4 md:col-span-3 text-right font-mono text-lg font-bold">
                  {user.xp?.toLocaleString() || 0}
                </div>
                <div className="hidden md:flex col-span-3 justify-end items-center gap-2 text-gray-400 font-mono text-sm">
                  <Target className="w-4 h-4 text-[var(--color-neon-magenta)]" />
                  {user.completedModules || 0}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
