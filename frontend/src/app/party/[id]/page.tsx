'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Camera, CheckCircle, Trophy, ListTodo, Plus, ChevronLeft, Snowflake, Bot, Zap, Menu, Share2, Crown, Medal, Award, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import api from '@/lib/api';
import { socket } from '@/lib/socket';

export default function PartyDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'feed' | 'leaderboard' | 'quests'>('feed');
  const [party, setParty] = useState<any>(null);
  const [quests, setQuests] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [feed, setFeed] = useState<any[]>([]);
  
  const [userId, setUserId] = useState<string | null>(null);
  const [userStats, setUserStats] = useState({ activeStreak: 0, freezePasses: 1 });

  const [isCreateQuestOpen, setIsCreateQuestOpen] = useState(false);
  const [newQuestTitle, setNewQuestTitle] = useState('');

  const [uploadTask, setUploadTask] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [showFreezeAnimation, setShowFreezeAnimation] = useState(false);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (!uid) {
      router.push('/login');
      return;
    }
    setUserId(uid);
    fetchData(uid);

    socket.connect();
    socket.emit('join_group', id);

    socket.on('new_task', (task) => setQuests(prev => [...prev, task]));
    socket.on('new_submission', (sub) => {
      setFeed(prev => [sub, ...prev]);
      fetchLeaderboard();
    });
    socket.on('user_stats_updated', (stats) => setUserStats(stats));

    return () => {
      socket.off('new_task');
      socket.off('new_submission');
      socket.off('user_stats_updated');
      socket.disconnect();
    };
  }, [id]);

  const fetchData = async (uid: string) => {
    try {
      const gRes = await api.get(`/parties/${id}`);
      setParty(gRes.data);

      const me = gRes.data.members?.find((m:any) => m._id === uid);
      if (me) {
        setUserStats({ activeStreak: me.activeStreak || 0, freezePasses: me.freezePasses || 1 });
      }

      // We'll mock tasks API since we switched party terminology
      try {
        const tRes = await api.get(`/tasks/${id}`);
        setQuests(tRes.data);
      } catch (e) { console.warn('Tasks API fallback'); setQuests([]); }
      
      fetchLeaderboard();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get(`/submissions/leaderboard/${id}`);
      setLeaderboard(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateQuest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/tasks', { title: newQuestTitle, groupId: id });
      setIsCreateQuestOpen(false);
      setNewQuestTitle('');
    } catch (err) {
      alert('Failed to create Side Quest');
    }
  };

  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    if (!party) return;
    const shareUrl = `${window.location.origin}/join/${party.joinCode}`;
    const shareData = {
      title: `Join my Party on Habitual!`,
      text: `Join "${party.name}" to build habits with me. Use invite code: ${party.joinCode}`,
      url: shareUrl,
    };
    
    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log('Error sharing', err);
        copyFallback(shareUrl);
      }
    } else {
      copyFallback(shareUrl);
    }
  };

  const copyFallback = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || (!uploadTask && !party?.habitName)) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('userId', userId!);
    formData.append('partyId', id);

    if (uploadTask) {
      formData.append('isSideQuest', 'true');
      formData.append('taskId', uploadTask._id);
    } else {
      formData.append('isSideQuest', 'false');
    }

    try {
      const res = await api.post('/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      
      // Check if freeze animation is needed
      if (res.data.submission.aiFeedback.includes('Streak preserved')) {
        setShowFreezeAnimation(true);
        setTimeout(() => setShowFreezeAnimation(false), 3000);
      }
      
      alert(res.data.submission.aiFeedback);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Upload failed');
    } finally {
      setUploading(false);
      setUploadTask(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  if (!party) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0d0f1a] text-white font-sans pb-24 relative overflow-hidden">
      {/* Dynamic Backgrounds */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(var(--neon-cyan) 1px, transparent 1px), linear-gradient(90deg, var(--neon-cyan) 1px, transparent 1px)', backgroundSize: '60px 60px' }}></div>
      <div className="absolute top-0 right-[-10%] w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] z-0"></div>
      <div className="absolute bottom-[20%] left-[-10%] w-[500px] h-[500px] bg-magenta-500/5 rounded-full blur-[120px] z-0"></div>

      {showFreezeAnimation && (
        <motion.div 
          initial={{ opacity: 0, scale: 0.5, y: 50 }} 
          animate={{ opacity: 1, scale: 1, y: 0 }} 
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none bg-cyan-900/30 backdrop-blur-md"
        >
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ ease: "linear", duration: 4, repeat: Infinity }}
            className="flex items-center justify-center flex-col"
          >
            <Snowflake size={150} className="text-cyan-300 drop-shadow-[0_0_30px_rgba(0,243,255,0.8)]" />
            <h1 className="text-5xl font-black font-heading italic text-cyan-100 mt-8 tracking-[0.5em] drop-shadow-[0_0_10px_rgba(0,243,255,0.5)]">CRYOGENIC_LOCK</h1>
          </motion.div>
        </motion.div>
      )}

      {/* Top App Bar */}
      <nav className="relative z-10 sticky top-0 bg-[#0d0f1a]/80 backdrop-blur-xl border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="p-2 border border-white/10 hover:bg-white/5 rounded-lg transition-colors">
            <ChevronLeft size={20} className="text-cyan-400" />
          </Link>
          <h1 className="text-2xl font-black font-heading italic tracking-tighter truncate uppercase text-white">{party.name}</h1>
        </div>
        <div className="flex gap-6 items-center bg-black/40 px-6 py-2 rounded-xl border border-white/5 shadow-inner">
          <div className="flex items-center gap-2 font-black italic tracking-widest text-[#ccff00]">
            <Zap size={18} /> {userStats.activeStreak}
          </div>
          <div className="w-px h-6 bg-white/10"></div>
          <div className="flex items-center gap-2 font-black italic tracking-widest text-cyan-400">
            <Snowflake size={18} /> {userStats.freezePasses}
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 pt-10 relative z-10">
        
        {/* Main Habit Card */}
        <div className="bg-[#141828]/80 backdrop-blur-2xl border-2 border-cyan-500/30 p-10 rounded-[3rem] shadow-[0_0_40px_rgba(0,243,255,0.1)] text-white mb-10 relative overflow-hidden group">
          <div className="absolute -top-10 -right-10 p-12 opacity-5 text-cyan-400 group-hover:scale-125 transition-transform duration-[4s]"><Zap size={200} /></div>
          
          <div className="relative z-10 flex flex-col items-start gap-8 h-full">
            <div className="w-full flex justify-between items-start">
              <div>
                <span className="bg-cyan-500/10 border border-cyan-500/30 px-4 py-1.5 rounded-md text-[10px] font-black tracking-[0.3em] uppercase text-cyan-400">CORE_PARAMETER</span>
                <h2 className="text-5xl font-black font-heading italic mt-6 tracking-tighter text-white">{party.habitName}</h2>
                <div className="flex gap-4 mt-3">
                  <p className="text-cyan-500/60 font-mono text-sm tracking-widest uppercase">{party.habitFrequency}</p>
                  <span className="text-white/10">•</span>
                  <p className="text-magenta-400 font-mono text-sm tracking-widest uppercase">{party.habitGoal || 'UNLIMITED'}</p>
                </div>
              </div>
              {party.maxMembers > 1 && (
                <div className="flex flex-col items-end gap-3">
                  <button onClick={handleShare} className="p-4 bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/30 rounded-2xl transition-all flex items-center gap-3 group/invite">
                    {copied ? <Check size={20} className="text-[#ccff00]" /> : <Share2 size={24} className="text-cyan-400 group-hover/invite:rotate-12 transition-transform" />}
                    <span className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">{copied ? 'LINK_SECURED' : 'SHARE_UPLINK'}</span>
                  </button>
                  <div className="text-[10px] font-mono font-bold tracking-[0.4em] text-white/20 uppercase">
                    HASH: <span className="text-cyan-400/50">{party.joinCode}</span>
                  </div>
                </div>
              )}
            </div>
            
            <button 
              onClick={() => { setUploadTask(null); fileInputRef.current?.click(); }}
              className="mt-6 px-10 py-5 bg-cyan-500 text-[#0d0f1a] font-black italic tracking-[0.2em] text-xl rounded-2xl shadow-[0_0_30px_rgba(0,243,255,0.4)] hover:shadow-[0_0_50px_rgba(0,243,255,0.6)] hover:-translate-y-1 transition-all flex items-center gap-4 uppercase"
            >
               <Camera size={24} /> UPLOAD_PROOF
            </button>
          </div>
        </div>

        {/* Custom Hidden Input for Submissions */}
        <input type="file" accept="image/*" capture="environment" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
        {uploading && (
          <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center backdrop-blur-xl">
            <div className="bg-[#141828] border border-cyan-500/30 p-12 rounded-[3rem] flex flex-col items-center gap-6 shadow-[0_0_60px_rgba(0,243,255,0.2)]">
              <div className="w-16 h-16 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
              <p className="font-black font-heading italic text-xl text-cyan-400 tracking-tighter animate-pulse">ANALYZING_DATA_STREAM...</p>
            </div>
          </div>
        )}

        {/* Tab Switcher */}
        <div className="flex bg-black/40 border border-white/5 rounded-2xl p-2 mb-10 shadow-inner">
          <button onClick={() => setActiveTab('feed')} className={`flex-1 py-4 px-2 font-black font-heading italic tracking-tighter uppercase text-sm rounded-xl flex items-center justify-center gap-3 transition-all ${activeTab === 'feed' ? 'bg-cyan-500 text-[#0d0f1a]' : 'text-white/40 hover:text-white'}`}>
            <ListTodo size={18} /> DATA_FEED
          </button>
          <button onClick={() => setActiveTab('quests')} className={`flex-1 py-4 px-2 font-black font-heading italic tracking-tighter uppercase text-sm rounded-xl flex items-center justify-center gap-3 transition-all ${activeTab === 'quests' ? 'bg-magenta-500 text-white shadow-[0_0_15px_rgba(255,0,255,0.3)]' : 'text-white/40 hover:text-white'}`}>
            <CheckCircle size={18} /> MISSIONS
          </button>
          <button onClick={() => setActiveTab('leaderboard')} className={`flex-1 py-4 px-2 font-black font-heading italic tracking-tighter uppercase text-sm rounded-xl flex items-center justify-center gap-3 transition-all ${activeTab === 'leaderboard' ? 'bg-[#ccff00] text-[#0d0f1a]' : 'text-white/40 hover:text-white'}`}>
            <Trophy size={18} /> RANKINGS
          </button>
        </div>

        {/* Content Area */}
        <div className="min-h-[50vh]">
          <AnimatePresence mode="wait">
            
            {/* FEED TAB */}
            {activeTab === 'feed' && (
              <motion.div key="feed" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-8">
                {feed.length === 0 ? (
                  <div className="py-24 text-center bg-[#141828]/40 border-2 border-dashed border-white/5 rounded-[3rem]">
                    <p className="text-white/20 font-mono tracking-[0.5em] uppercase text-xs italic">Awaiting_Data_Stream...</p>
                  </div>
                ) : (
                  feed.map((sub, idx) => {
                    const member = party.members?.find((m:any) => m._id === sub.userId);
                    const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';
                    const isPassed = sub.aiVerified;

                    return (
                      <motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} key={idx} className="bg-[#141828]/60 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-sm flex flex-col gap-6 group hover:border-cyan-500/20 transition-all">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                             <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-cyan-500 to-magenta-500 flex items-center justify-center text-white font-black italic text-lg shadow-[0_0_10px_rgba(0,243,255,0.3)]">{member?.username?.substring(0,2).toUpperCase()}</div>
                             <div>
                                <p className="font-black font-heading italic tracking-tighter text-white uppercase text-xl group-hover:text-cyan-400 transition-colors">{member?.username || 'AGENT_NULL'}</p>
                                <p className="text-[10px] font-mono font-bold tracking-[0.2em] text-white/20 uppercase">ACCESS_LEVEL: ALPHA</p>
                             </div>
                          </div>
                          <span className="font-mono text-[10px] text-cyan-500/40 tracking-widest uppercase italic">{new Date(sub.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second: '2-digit'})}</span>
                        </div>
                        
                        {sub.imageUrl && (
                           <div className="relative group/img overflow-hidden rounded-2xl border border-white/10">
                             <img src={`${apiBase}${sub.imageUrl}`} alt="Proof" className="w-full h-80 object-cover grayscale-[30%] brightness-90 group-hover/img:grayscale-0 group-hover/img:brightness-100 transition-all duration-700" />
                             <div className="absolute inset-0 bg-gradient-to-t from-[#0d0f1a] via-transparent to-transparent opacity-60"></div>
                             <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md border border-white/10 px-3 py-1 rounded text-[10px] font-mono tracking-widest text-cyan-400">DATA_RECOVERED</div>
                           </div>
                        )}

                        <div className={`p-6 rounded-2xl flex gap-4 ${isPassed ? 'bg-cyan-500/5 border border-cyan-500/20 shadow-[inset_0_0_20px_rgba(0,243,255,0.05)]' : 'bg-red-500/5 border border-red-500/20 shadow-[inset_0_0_20px_rgba(239,68,68,0.05)]'}`}>
                          <div className={`mt-1 ${isPassed ? 'text-cyan-400' : 'text-red-500'} drop-shadow-[0_0_5px_currentColor]`}>
                            <Bot size={24} />
                          </div>
                          <div>
                            <p className={`text-base font-black font-heading italic mb-2 tracking-tighter uppercase ${isPassed ? 'text-cyan-400' : 'text-red-500'}`}>
                              {isPassed ? 'AI_PROTOCOL_PASSED' : 'AI_PROTOCOL_REJECTED'}
                            </p>
                            <p className="text-sm text-cyan-100/60 font-medium leading-relaxed italic tracking-wide">{sub.aiFeedback || `Confidence: ${sub.aiScore}%`}</p>
                          </div>
                        </div>

                        {isPassed && (
                          <div className="flex justify-end items-center gap-4">
                             <div className="h-px bg-white/5 flex-1"></div>
                             <span className="bg-[#ccff00]/10 border border-[#ccff00]/30 text-[#ccff00] font-black italic tracking-[0.2em] px-5 py-2 rounded-xl text-xs flex items-center gap-2 uppercase shadow-[0_0_15px_rgba(204,255,0,0.1)]">+ {sub.pointsAwarded || 10}_EXP</span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })
                )}
              </motion.div>
            )}

            {/* MISSIONS TAB */}
            {activeTab === 'quests' && (
              <motion.div key="quests" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="font-black font-heading italic tracking-tighter text-3xl uppercase text-magenta-400 drop-shadow-[0_0_10px_rgba(255,0,255,0.3)]">SIDE_MISSIONS</h3>
                  <button onClick={() => setIsCreateQuestOpen(true)} className="px-5 py-3 bg-transparent border border-magenta-500/40 text-magenta-400 rounded-xl text-xs font-black italic tracking-widest hover:bg-magenta-500/10 transition-all flex items-center gap-2 uppercase"><Plus size={18} /> NEW_MISSION</button>
                </div>

                {quests.length === 0 ? (
                  <div className="py-24 text-center bg-[#141828]/40 border border-dashed border-magenta-500/10 rounded-[3rem]">
                    <p className="text-magenta-500/20 font-mono tracking-[0.5em] uppercase text-xs italic">No_Objective_Found</p>
                  </div>
                ) : (
                  quests.map(q => (
                    <div key={q._id} className="bg-[#141828]/80 backdrop-blur-xl border border-white/10 p-8 rounded-[2.5rem] shadow-sm flex items-center justify-between group hover:border-magenta-500/40 hover:shadow-[0_0_20px_rgba(255,0,255,0.05)] transition-all">
                      <div>
                        <h4 className="font-black font-heading italic tracking-tighter text-2xl text-white uppercase group-hover:text-magenta-400 transition-colors">{q.title}</h4>
                        <div className="flex items-center gap-3 mt-3">
                           <p className="text-xs text-magenta-500/60 font-mono font-bold tracking-[0.2em] uppercase flex items-center gap-2"><Trophy size={16} /> REWARD: {q.pointsFirst || 5} EXP</p>
                           <span className="text-white/10 text-xs">•</span>
                           <p className="text-[10px] font-mono text-white/20 tracking-widest uppercase">ENCRYPTED_DATA</p>
                        </div>
                      </div>
                      <button onClick={() => { setUploadTask(q); fileInputRef.current?.click(); }} className="h-16 w-16 bg-magenta-500/10 border border-magenta-500/30 text-magenta-400 rounded-2xl flex items-center justify-center hover:bg-magenta-500 hover:text-white transition-all shadow-[0_0_15px_rgba(255,0,255,0.1)] hover:shadow-[0_0_25px_rgba(255,0,255,0.4)]">
                        <Camera size={28} />
                      </button>
                    </div>
                  ))
                )}
              </motion.div>
            )}

            {/* RANKINGS TAB */}
            {activeTab === 'leaderboard' && (
              <motion.div key="leaderboard" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-6">
                <div className="flex items-center justify-between mb-8">
                   <h3 className="font-black font-heading italic tracking-tighter text-3xl uppercase text-[#ccff00] drop-shadow-[0_0_10px_rgba(204,255,0,0.3)]">GLOBAL_RANKS</h3>
                   <div className="text-[10px] font-mono text-[#ccff00]/40 tracking-[0.4em] uppercase">Status: Live_Stream</div>
                </div>
                
                <div className="bg-[#141828]/80 backdrop-blur-2xl border border-white/10 rounded-[3rem] overflow-hidden shadow-2xl p-4">
                  {leaderboard.length === 0 ? (
                    <div className="p-24 text-center text-white/20 font-mono tracking-widest uppercase text-xs italic italic">No_Session_Highscores</div>
                  ) : (
                    <ul className="space-y-4">
                      {leaderboard.map((u, idx) => {
                        const member = party.members?.find((m:any) => m._id === u._id);
                        return (
                          <motion.li layout key={u._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className={`flex items-center justify-between p-6 rounded-3xl transition-all ${idx === 0 ? 'bg-[#ccff00]/10 border border-[#ccff00]/40 shadow-[0_0_30px_rgba(204,255,0,0.1)]' : idx === 1 ? 'bg-cyan-500/10 border border-cyan-500/30' : idx === 2 ? 'bg-magenta-500/10 border border-magenta-500/30' : 'bg-white/5 border border-transparent'} group`}>
                            <div className="flex items-center gap-6">
                              <span className={`flex items-center justify-center font-black italic w-14 h-14 rounded-2xl text-2xl shadow-inner ${idx === 0 ? 'bg-[#ccff00] text-[#0d0f1a] rotate-1 shadow-[0_0_15px_rgba(204,255,0,0.5)]' : idx === 1 ? 'bg-cyan-500 text-[#0d0f1a]' : idx === 2 ? 'bg-magenta-500 text-white' : 'bg-white/10 text-white/30'}`}>
                                {idx === 0 ? <Crown size={28} /> : idx === 1 ? <Medal size={28} /> : idx === 2 ? <Award size={28} /> : `${idx + 1}`}
                              </span>
                              <div>
                                <span className={`font-black font-heading italic tracking-tighter text-2xl uppercase ${idx === 0 ? 'text-[#ccff00]' : idx === 1 ? 'text-cyan-400' : idx === 2 ? 'text-magenta-400' : 'text-white'}`}>
                                  {member?.username || 'GHOST_USER'}
                                </span>
                                <div className="text-[9px] font-mono text-white/20 tracking-[0.3em] uppercase mt-1">
                                  UID: {u._id.substring(0,8)}...
                                </div>
                              </div>
                            </div>
                            <div className="flex flex-col items-end">
                               <span className={`font-black italic text-2xl tracking-tighter ${idx === 0 ? 'text-[#ccff00]' : idx === 1 ? 'text-cyan-400' : 'text-white'}`}>
                                 {u.totalPoints} <span className="text-[10px] font-mono tracking-widest text-white/30 uppercase font-bold">EXP</span>
                               </span>
                               {idx === 0 && <span className="text-[8px] font-black tracking-widest text-[#ccff00]/60 uppercase mt-1 italic animate-pulse">Dominating_Zone</span>}
                            </div>
                          </motion.li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Create Quest Modal Styling */}
        {isCreateQuestOpen && (
          <div className="fixed inset-0 bg-[#06080f]/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
            <div className="bg-[#141828] border border-magenta-500/30 p-12 rounded-[3rem] w-full max-w-md shadow-[0_0_60px_rgba(255,0,255,0.15)] relative">
              <h3 className="text-3xl font-black font-heading italic mb-8 tracking-tighter text-magenta-400 text-center uppercase">ASSIGN_OBJECTIVE</h3>
              <form onSubmit={handleCreateQuest} className="space-y-8">
                <div>
                  <label className="block text-[10px] font-black text-magenta-500 uppercase tracking-[0.3em] mb-3 font-mono">Mission Brief</label>
                  <input type="text" placeholder="NET_WATER_2L" className="w-full p-5 bg-[#0d0f1a] border border-magenta-500/30 rounded-xl focus:outline-none focus:border-magenta-500 text-magenta-100 placeholder:text-magenta-500/20 font-mono tracking-widest uppercase italic" value={newQuestTitle} onChange={e=>setNewQuestTitle(e.target.value)} required />
                </div>
                <div className="flex flex-col gap-4 pt-4">
                  <button type="submit" className="w-full p-5 bg-magenta-500 text-white font-black italic tracking-widest uppercase rounded-2xl shadow-[0_0_25px_rgba(255,0,255,0.3)] hover:shadow-[0_0_35px_rgba(255,0,255,0.5)] transition-all">DECODE_QUEST</button>
                  <button type="button" onClick={()=>setIsCreateQuestOpen(false)} className="w-full p-4 text-white/20 font-bold uppercase tracking-widest text-xs hover:text-white transition-colors">ABORT_PROTOCOL</button>
                </div>
              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
