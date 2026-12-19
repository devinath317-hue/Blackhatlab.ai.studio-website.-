import React, { useState, useEffect } from 'react';
import { MOCK_FORUM_POSTS } from '../data';
import { ForumPost } from '../types';
import { MessageSquare, Eye, Clock, Pin, X } from 'lucide-react';
import { User } from 'firebase/auth';
import { collection, onSnapshot, query, orderBy, setDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

interface ForumProps {
  user: User | null;
}

export function Forum({ user }: ForumProps) {
  const [posts, setPosts] = useState<ForumPost[]>(MOCK_FORUM_POSTS);
  const [isComposing, setIsComposing] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'forumPosts'), orderBy('timestamp', 'desc'));
    const unsub = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        const fetchedPosts: ForumPost[] = [];
        snapshot.forEach(docSnap => {
          fetchedPosts.push({ id: docSnap.id, ...docSnap.data() } as ForumPost);
        });
        setPosts(fetchedPosts);
      } else {
        setPosts(MOCK_FORUM_POSTS);
      }
    });
    return () => unsub();
  }, []);

  const formatTime = (ts: string | number) => {
    if (typeof ts === 'string') return ts;
    const diff = Date.now() - ts;
    const hours = Math.floor(diff / 3600000);
    if (hours < 1) return 'Just now';
    if (hours < 24) return `${hours} hours ago`;
    return `${Math.floor(hours / 24)} days ago`;
  };

  const handlePostSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !newTitle.trim() || !newContent.trim()) return;

    const tagsArray = newTags.split(',').map(t => t.trim().toUpperCase()).filter(t => t).slice(0, 3);
    if (tagsArray.length === 0) tagsArray.push('GENERAL');

    const postId = `post_${Date.now()}`;
    const newPost = {
      authorId: user.uid,
      authorName: user.displayName || `OPERATOR-${user.uid.slice(0, 5).toUpperCase()}`,
      title: newTitle.trim(),
      content: newContent.trim(),
      tags: tagsArray,
      replies: 0,
      views: 0,
      timestamp: Date.now(),
      isPinned: false
    };

    try {
      await setDoc(doc(db, 'forumPosts', postId), newPost);
      setIsComposing(false);
      setNewTitle('');
      setNewContent('');
      setNewTags('');
    } catch (err) {
      console.error("Failed to post:", err);
    }
  };

  return (
    <div className="p-4 space-y-4 animate-in fade-in duration-700 h-full flex flex-col relative">
      <header className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h2 className="text-xl md:text-2xl font-bold mb-1 uppercase">
            <span className="text-[var(--color-neon-cyan)]">Module:</span> Community Forum <span className="text-[var(--color-neon-magenta)] text-xs ml-2 uppercase">• LIVE</span>
          </h2>
          <p className="text-xs md:text-sm opacity-70">
            Connect, share intel, and collaborate. Logged in as: {user ? user.email : 'GUEST_ACCESS'}
          </p>
        </div>
        <button 
          onClick={() => setIsComposing(true)}
          disabled={!user}
          className="w-full md:w-auto bg-[var(--color-neon-magenta)]/10 text-[var(--color-neon-magenta)] border border-[var(--color-neon-magenta)]/50 px-6 py-3 md:py-2 font-mono text-xs uppercase font-bold hover:bg-[var(--color-neon-magenta)]/30 hover:shadow-[0_0_15px_rgba(255,0,229,0.4)] transition-all rounded disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {user ? '+ NEW TRANSMISSION' : 'LOGIN TO POST'}
        </button>
      </header>

      {isComposing && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handlePostSubmit} className="panel p-6 w-full max-w-2xl bg-[#0a0a0f] border-[var(--color-neon-magenta)]/50 shadow-[0_0_30px_rgba(255,0,229,0.15)] animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-[var(--color-neon-magenta)] uppercase font-mono">Compose Transmission</h3>
              <button type="button" onClick={() => setIsComposing(false)} className="opacity-50 hover:opacity-100 hover:text-red-400 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase font-mono mb-1 opacity-70 text-[var(--color-neon-cyan)]">Subject Line</label>
                <input 
                  type="text" 
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
                  maxLength={200}
                  required
                  className="w-full bg-black/50 border border-white/10 rounded p-3 text-sm focus:border-[var(--color-neon-cyan)] outline-none transition-colors font-mono"
                  placeholder="Enter transmission subject..."
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono mb-1 opacity-70 text-[var(--color-neon-cyan)]">Message Body</label>
                <textarea 
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  maxLength={5000}
                  required
                  rows={6}
                  className="w-full bg-black/50 border border-white/10 rounded p-3 text-sm focus:border-[var(--color-neon-cyan)] outline-none transition-colors font-mono resize-none"
                  placeholder="Enter secure message content..."
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase font-mono mb-1 opacity-70 text-[var(--color-neon-cyan)]">Tags (Comma separated, max 3)</label>
                <input 
                  type="text" 
                  value={newTags}
                  onChange={e => setNewTags(e.target.value)}
                  className="w-full bg-black/50 border border-white/10 rounded p-3 text-sm focus:border-[var(--color-neon-cyan)] outline-none transition-colors font-mono uppercase"
                  placeholder="EXPLOIT, NETWORK, HELP"
                />
              </div>
            </div>
            <div className="mt-8 flex justify-end">
              <button type="submit" className="bg-[var(--color-neon-magenta)] text-black px-8 py-3 rounded font-black font-mono uppercase text-xs hover:shadow-[0_0_20px_rgba(255,0,229,0.5)] transition-all">
                Broadcast
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="flex-1 panel overflow-hidden flex flex-col relative z-10">
        {/* Desktop Header */}
        <div className="hidden md:grid grid-cols-12 gap-4 p-4 border-b border-white/5 bg-white/5 font-mono text-[10px] opacity-60 tracking-wider uppercase font-bold">
          <div className="col-span-7">Topic</div>
          <div className="col-span-2 text-center">Tags</div>
          <div className="col-span-1 text-center">Replies</div>
          <div className="col-span-2 text-right">Latest Activity</div>
        </div>

        <div className="overflow-y-auto flex-1">
          {!user ? (
            <div className="text-center py-10 text-gray-500 font-mono">AUTHENTICATION REQUIRED TO VIEW SECURE COMMS.</div>
          ) : posts.map(post => (
            <div 
              key={post.id} 
              className={`flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-4 p-4 border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer border-l-2 ${post.isPinned ? 'border-l-[var(--color-neon-magenta)]' : 'border-l-transparent hover:border-l-white/20'}`}
            >
              <div className="col-span-7 flex gap-3 md:gap-4 items-start md:items-center">
                <div className="pt-1 shrink-0">
                  {post.isPinned ? (
                    <Pin className="w-4 h-4 text-[var(--color-neon-magenta)]" />
                  ) : (
                    <MessageSquare className="w-4 h-4 opacity-50 group-hover:text-[var(--color-neon-cyan)] transition-colors group-hover:opacity-100" />
                  )}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-sm mb-1 group-hover:text-[var(--color-neon-cyan)] transition-all leading-tight">
                    {post.title}
                  </h4>
                  <div className="text-[10px] font-mono opacity-50 flex items-center justify-between md:justify-start gap-4">
                    <span>By: {post.authorName || (post as any).author}</span>
                    <span className="md:hidden flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {formatTime(post.timestamp)}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="col-span-2 flex flex-wrap gap-1 justify-start md:justify-center items-center pl-7 md:pl-0">
                {post.tags.map(tag => (
                  <span key={tag} className="text-[9px] font-mono px-1.5 py-0.5 bg-white/5 border border-white/10 rounded uppercase">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="hidden md:flex col-span-1 items-center justify-center gap-1 font-mono text-xs opacity-70">
                <span className="text-[var(--color-neon-cyan)]">{post.replies}</span>
              </div>

              <div className="hidden md:flex col-span-2 text-right flex-col items-end justify-center font-mono text-[10px] opacity-60">
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatTime(post.timestamp)}
                </div>
                <div className="flex items-center gap-1 mt-1 opacity-50">
                  <Eye className="w-3 h-3" />
                  {post.views}
                </div>
              </div>

              {/* Mobile Stats Row */}
              <div className="flex md:hidden items-center justify-between pl-7 mt-2 font-mono text-[10px] opacity-60">
                <span className="text-[var(--color-neon-cyan)] font-bold">{post.replies} replies</span>
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.views}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
