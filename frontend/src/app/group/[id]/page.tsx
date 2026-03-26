'use client';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Camera, CheckCircle, Trophy, ListTodo, Plus, ChevronLeft, MessageSquare, Ship, Target, User, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import api from '@/lib/api';
import { socket } from '@/lib/socket';

export default function GroupDetails() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  
  const [activeTab, setActiveTab] = useState<'chat' | 'ships' | 'tasks'>('ships');
  const [group, setGroup] = useState<any>(null);
  const [tasks, setTasks] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [feed, setFeed] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  const [isVerifying, setIsVerifying] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [betModalOpen, setBetModalOpen] = useState(false);
  const [finishLine, setFinishLine] = useState(250);
  const [raceWinner, setRaceWinner] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadTask, setUploadTask] = useState<any>(null);

  useEffect(() => {
    const uid = localStorage.getItem('userId');
    if (!uid) {
      router.push('/login');
      return;
    }
    setUserId(uid);
    fetchData();

    socket.connect();
    socket.emit('join_group', id);

    socket.on('new_task', (task) => {
      setTasks(prev => [...prev, task]);
    });

    socket.on('new_submission', (sub) => {
      setFeed(prev => [sub, ...prev]);
      fetchLeaderboard();
    });

    return () => {
      socket.off('new_task');
      socket.off('new_submission');
      socket.disconnect();
    };
  }, [id]);

  const fetchData = async () => {
    try {
      const gRes = await api.get(`/parties/${id}`);
      const tRes = await api.get(`/tasks/${id}`);
      setGroup(gRes.data);
      setTasks(tRes.data);
      fetchLeaderboard();
    } catch (err) {
      console.error(err);
    }
  };

  const fetchLeaderboard = async () => {
    try {
      const res = await api.get(`/submissions/leaderboard/${id}`);
      const data = res.data;
      setLeaderboard(data);
      
      // Check for winner
      const winner = data.find((u: any) => u.totalPoints >= finishLine);
      if (winner && !raceWinner) {
        const member = group?.members.find((m: any) => m._id === winner._id);
        setRaceWinner(member?.username || 'Someone');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !uploadTask) return;

    setUploading(true);
    setIsVerifying(true);
    const formData = new FormData();
    formData.append('proof', file);
    formData.append('userId', userId!);
    formData.append('taskId', uploadTask._id);
    formData.append('partyId', id);

    try {
      await api.post('/submissions', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      // Simulate verification delay from UI source
      setTimeout(() => {
        setIsVerifying(false);
        setUploadTask(null);
        fetchLeaderboard();
      }, 1500);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Upload failed');
      setIsVerifying(false);
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const [betTarget, setBetTarget] = useState('');
  const [betAmount, setBetAmount] = useState('50');

  const handlePlaceBet = () => {
    if (!betTarget) return alert('Select a racer first');
    alert(`Bet placed on ${betTarget} for ${betAmount} Credits!`);
    setBetModalOpen(false);
  };

  const handleNextSeason = () => {
    // Reset points and increase finish line for next season
    setLeaderboard(prev => prev.map(u => ({ ...u, totalPoints: 0 })));
    setFinishLine(prev => prev + 100);
    setRaceWinner(null);
  };

  if (!group) return <div className="p-20 text-center animate-pulse text-muted tracking-widest uppercase">Initializing Uplink...</div>;

  const colors = ['#ff4081', '#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ef4444'];
  const maxPoints = finishLine;

  const renderChat = () => (
    <div className="flex flex-col h-[85vh] stagger-in">
      <div className="p-8 border-b border-white/5 bg-white/2 flex justify-between items-center">
        <h2 className="text-2xl font-bold flex items-center gap-3">
          <MessageSquare size={24} className="text-accent-electric" /> Squad Feed
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto p-8 space-y-6">
        {feed.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-muted">
            <p className="tracking-widest uppercase text-sm">No activity recorded for this cycle.</p>
          </div>
        ) : (
          feed.map((sub, idx) => {
            const member = group.members.find((m: any) => m._id === sub.userId);
            const task = tasks.find(t => t._id === sub.taskId);
            const apiBase = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
            const isMe = sub.userId === userId;

            return (
              <div key={idx} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className={`${isMe ? 'bg-accent-electric/10 border-accent-electric/20 rounded-l-2xl rounded-tr-2xl' : 'bg-white/5 border-white/10 rounded-r-2xl rounded-tl-2xl'} border p-6 max-w-[70%]`}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">
                      {member?.username?.[0] || 'A'}
                    </div>
                    <span className="text-sm font-bold text-accent-electric">{member?.username || 'Unknown Agent'}</span>
                  </div>
                  <p className="text-lg mb-4">Completed <span className="text-white font-bold">{task?.title || 'Mission'}</span></p>
                  {sub.imageUrl && (
                    <img src={`${apiBase}${sub.imageUrl}`} alt="Proof" className="w-full h-48 object-cover rounded-lg border border-white/10 mb-4 shadow-xl" />
                  )}
                  <div className="flex justify-between items-center text-[10px] text-muted uppercase tracking-widest">
                    <span>+{sub.pointsAwarded} PTS</span>
                    <span>{new Date(sub.timestamp).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );

  const renderShips = () => (
    <div className="relative h-[85vh] w-full overflow-hidden bg-bg-deep-alt rounded-2xl border border-white/5">
      {/* Finish Line */}
      <div className="absolute top-[80px] left-0 right-0 h-1 bg-[repeating-linear-gradient(90deg,#fff,#fff_10px,#000_10px,#000_20px)] z-10 shadow-xl opacity-50"></div>
      <div className="absolute top-[100px] w-full text-center z-10">
        <h2 className="text-sm tracking-[0.4em] uppercase text-muted font-bold">🏁 Goal: {finishLine} Pts</h2>
      </div>

      <div className="flex h-full p-24 pt-40 gap-8">
        {group.members.map((member: any, idx: number) => {
          const stats = leaderboard.find(l => l._id === member._id);
          const points = stats?.totalPoints || 0;
          const progressPercent = Math.min((points / maxPoints) * 100, 100);
          const color = colors[idx % colors.length];

          return (
            <div key={member._id} className="flex-1 relative border-l border-white/5">
              {/* Ship User Tag */}
              <div className="absolute bottom-12 left-0 right-0 text-center z-20">
                <span className="inline-block px-4 py-1 rounded-full bg-black/80 border text-[10px] font-bold tracking-widest uppercase transition-all hover:scale-110 cursor-pointer" style={{ borderColor: color, boxShadow: `0 0 10px ${color}40` }} onClick={() => setSelectedUser({ ...member, points, color })}>
                  {member.username} ({points})
                </span>
              </div>

              {/* The Ship SVG */}
              <motion.div
                layout
                initial={false}
                animate={{ bottom: `calc(15% + ${progressPercent * 0.6}%)` }}
                transition={{ type: 'spring', stiffness: 50, damping: 15 }}
                className="absolute left-1/2 -translate-x-1/2 w-28 h-28 cursor-pointer z-20"
                onClick={() => setSelectedUser({ ...member, points, color })}
              >
                <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-2xl animate-float">
                  <path d="M 10 90 Q 50 130 90 90" fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
                  <path d="M 35 90 L 20 20 C 40 5, 60 5, 80 20 L 65 90 C 50 100, 50 100, 35 90 Z" fill="#2a1b15" />
                  <path d="M 40 85 L 30 25 C 45 15, 55 15, 70 25 L 60 85 C 50 92, 50 92, 40 85 Z" fill="#4a3e36" />
                  <path d="M 10 45 Q 50 10 90 45 Q 50 35 10 45 Z" fill="#fff" opacity="0.9" />
                  <path d="M 30 43 Q 50 25 70 43 Q 50 37 30 43 Z" fill={color} opacity="0.8" />
                  <circle cx="50" cy="40" r="4" fill="#1a0f0a" />
                  <path d="M 50 40 L 35 65 L 65 65 Z" fill={color} />
                </svg>
              </motion.div>

              {/* Wake Foam */}
              <motion.div 
                animate={{ height: `calc(15% + ${progressPercent * 0.6}%)` }}
                className="absolute bottom-0 left-1/2 -translate-x-1/2 w-1.5 bg-gradient-to-t from-transparent via-white/5 to-white/10 rounded-full"
              />
            </div>
          );
        })}
      </div>
    </div>
  );

  const renderTasks = () => (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 stagger-in h-[85vh]">
      <div className="lg:col-span-2 flex flex-col gap-8">
        <div className="antigravity-card flex-1 flex flex-col p-10">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-bold">Active Missions</h2>
            <button className="btn hover:bg-white/5 border border-white/10 text-sm">
              <Plus size={16} /> New Logic
            </button>
          </div>

          <div className="space-y-4 overflow-y-auto flex-1 pr-2">
            {tasks.map(task => (
              <div key={task._id} className="p-6 bg-white/2 border border-white/5 rounded-lg flex justify-between items-center hover:bg-white/5 transition-colors group">
                <div>
                  <h3 className="text-xl font-bold mb-1 tracking-tight">{task.title}</h3>
                  <p className="text-xs text-muted font-bold tracking-[0.2em] uppercase">Reward: <span className="text-accent-electric">{task.pointsFirst} PTS</span></p>
                </div>
                <button 
                  onClick={() => setUploadTask(task)}
                  className="btn btn-primary h-12 px-6 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Camera size={18} /> Submit Proof
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-8">
        <div className="antigravity-card p-10 flex flex-col justify-between h-full bg-accent-violet/5 border-accent-violet/20">
          <div>
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-3">
              <Target size={24} className="text-accent-violet" /> Prize Pool
            </h2>
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="p-6 bg-black/40 rounded-lg border border-white/5 text-center">
                <div className="text-3xl font-black text-warning">500</div>
                <div className="text-[10px] text-muted tracking-widest uppercase">Total Val</div>
              </div>
              <div className="p-6 bg-black/40 rounded-lg border border-white/5 text-center">
                <div className="text-3xl font-black text-success">1st</div>
                <div className="text-[10px] text-muted tracking-widest uppercase">Wins 60%</div>
              </div>
            </div>
          </div>
          
          <div className="p-8 bg-black/40 rounded-lg border border-white/5 text-center">
            <Zap size={32} className="mx-auto mb-4 text-warning animate-pulse" />
            <h3 className="font-bold mb-4">Side Betting</h3>
            <p className="text-sm text-muted mb-6">Wager on your teammates to finish first and multiply your growth.</p>
            <button onClick={() => setBetModalOpen(true)} className="btn btn-primary w-full shadow-lg shadow-white/5">
              Open Terminal
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 relative min-h-screen">
      <div className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 animate-float-in">
        <div className="stagger-in stagger-in-1">
          <Link href="/dashboard" className="text-muted hover:text-white flex items-center gap-2 text-xs font-bold uppercase tracking-widest mb-4 transition-colors">
            <ChevronLeft size={14} /> Back to Command
          </Link>
          <h1 className="text-5xl font-black tracking-tighter">{group.name}</h1>
          <div className="mt-4 flex items-center gap-4">
             <span className="px-3 py-1 bg-white/5 border border-white/10 rounded-md text-[10px] font-bold tracking-[0.3em] text-accent-electric uppercase">LINK_CODE: {group.joinCode}</span>
             <span className="text-[10px] text-muted font-bold tracking-widest uppercase">{group.members.length} Agents Assigned</span>
          </div>
        </div>

        <div className="flex bg-white/5 p-1 rounded-lg border border-white/10 stagger-in stagger-in-2">
          <button onClick={() => setActiveTab('ships')} className={`px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${activeTab === 'ships' ? 'bg-white text-black shadow-lg scale-105' : 'text-muted hover:text-white'}`}>
            <Ship size={14} /> The Race
          </button>
          <button onClick={() => setActiveTab('tasks')} className={`px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${activeTab === 'tasks' ? 'bg-white text-black shadow-lg scale-105' : 'text-muted hover:text-white'}`}>
            <ListTodo size={14} /> Missions
          </button>
          <button onClick={() => setActiveTab('chat')} className={`px-6 py-3 text-xs font-bold uppercase tracking-widest rounded-md transition-all flex items-center gap-2 ${activeTab === 'chat' ? 'bg-white text-black shadow-lg scale-105' : 'text-muted hover:text-white'}`}>
            <MessageSquare size={14} /> Feed
          </button>
        </div>
      </div>

      <div className="mt-4">
        <AnimatePresence mode="wait">
          {activeTab === 'ships' && (
            <motion.div key="ships" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.05 }}>
              {renderShips()}
            </motion.div>
          )}
          {activeTab === 'tasks' && (
            <motion.div key="tasks" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}>
              {renderTasks()}
            </motion.div>
          )}
          {activeTab === 'chat' && (
            <motion.div key="chat" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
              {renderChat()}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Betting Modal */}
      {betModalOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-6 animate-in zoom-in-95 duration-300" onClick={() => setBetModalOpen(false)}>
           <div className="glass-panel p-10 rounded-lg w-full max-w-md shadow-2xl relative" onClick={e => e.stopPropagation()}>
              <h3 className="text-3xl font-black mb-2 tracking-tighter text-warning">PLACE_WAGER</h3>
              <p className="text-muted mb-8 text-sm uppercase tracking-widest font-bold">Incentivize Peer Growth Through Allocation</p>

              <div className="space-y-6">
                <div>
                   <label className="input-label text-[10px] uppercase tracking-[0.2em] mb-2 block font-bold opacity-70">Target Node</label>
                   <select className="input-field" value={betTarget} onChange={e => setBetTarget(e.target.value)}>
                      <option value="">-- Select Member --</option>
                      {group.members.map((m: any) => (
                        <option key={m._id} value={m.username}>{m.username}</option>
                      ))}
                   </select>
                </div>

                <div>
                   <label className="input-label text-[10px] uppercase tracking-[0.2em] mb-2 block font-bold opacity-70">Allocation (Credits)</label>
                   <input type="range" min="10" max="250" step="10" className="w-full h-1 bg-white/10 rounded-lg appearance-none cursor-pointer accent-warning" value={betAmount} onChange={e => setBetAmount(e.target.value)} />
                   <div className="text-center mt-4 text-4xl font-black text-warning font-mono">{betAmount}</div>
                </div>

                <div className="flex gap-4 pt-4">
                   <button className="btn flex-1 border border-white/10 hover:bg-white/5" onClick={() => setBetModalOpen(false)}>Abort</button>
                   <button className="btn btn-primary flex-[2] bg-warning text-black border-none" onClick={handlePlaceBet}>Confirm Bet</button>
                </div>
              </div>
           </div>
        </div>
      )}

      {/* Proof Upload Modal */}
      {uploadTask && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl flex items-center justify-center z-50 p-6 animate-in fade-in duration-300">
          <div className="glass-panel p-12 rounded-lg w-full max-w-md text-center shadow-2xl border-accent-electric/20 border">
            <h3 className="text-3xl font-black mb-2 tracking-tighter">SUBMIT_PROOF</h3>
            <p className="text-accent-electric mb-10 font-bold uppercase tracking-widest text-sm">{uploadTask.title}</p>
            
            <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleFileChange} />
            
            <button 
              onClick={() => fileInputRef.current?.click()} 
              disabled={isVerifying}
              className="w-full py-20 border-2 border-dashed border-white/10 bg-white/2 text-muted hover:bg-white/5 hover:text-white hover:border-accent-electric transition-all rounded-2xl mb-8 font-bold flex flex-col items-center gap-6 group disabled:opacity-50"
            >
              <Camera size={64} className="group-hover:scale-110 transition-transform text-accent-electric/50" />
              <div className="flex flex-col gap-1">
                <span className="text-white text-lg">{isVerifying ? 'PROCESS_UPLINK...' : 'Deploy Proof Document'}</span>
                <span className="text-[10px] uppercase tracking-widest opacity-50">Standard AI Verification applies</span>
              </div>
            </button>
            <button onClick={() => setUploadTask(null)} className="text-xs font-bold uppercase tracking-widest text-muted hover:text-white transition-colors" disabled={isVerifying}>Cancel Mission</button>
          </div>
        </div>
      )}

      {/* User Profile Modal */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-6 animate-in zoom-in-95 duration-300" onClick={() => setSelectedUser(null)}>
          <div className="glass-panel p-12 rounded-lg w-full max-w-md shadow-2xl relative" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-6 mb-10">
              <div className="w-20 h-20 rounded-full flex items-center justify-center text-4xl font-black shadow-2xl" style={{ backgroundColor: selectedUser.color, color: 'white', boxShadow: `0 0 40px ${selectedUser.color}40` }}>
                {selectedUser.username[0]}
              </div>
              <div>
                <h2 className="text-4xl font-black tracking-tighter">{selectedUser.username}</h2>
                <div className="text-xs font-bold uppercase tracking-[0.2em] text-muted mt-1">Verified Growth Agent</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6 mb-10">
              <div className="bg-black/40 p-6 rounded-lg border border-white/5 text-center">
                <div className="text-4xl font-black text-white">{selectedUser.points}</div>
                <div className="text-[10px] text-muted tracking-widest uppercase mt-1">Total Power</div>
              </div>
              <div className="bg-black/40 p-6 rounded-lg border border-white/5 text-center">
                <div className="text-4xl font-black text-accent-electric">12</div>
                <div className="text-[10px] text-muted tracking-widest uppercase mt-1">Day Streak</div>
              </div>
            </div>

            <div className="bg-white/5 p-4 rounded-lg border border-dashed border-white/10 text-center mb-10 text-[10px] uppercase tracking-widest text-muted font-bold">
               ℹ️ Streaks increase upon consecutive task wins.
            </div>

            <button className="btn btn-primary w-full h-14" onClick={() => setSelectedUser(null)}>Close Data</button>
          </div>
        </div>
      )}

      {/* Race Winner Modal */}
      {raceWinner && (
        <div className="fixed inset-0 bg-black/95 backdrop-blur-2xl flex items-center justify-center z-[100] p-6 animate-in zoom-in-50 duration-500">
          <div className="glass-panel p-16 rounded-lg w-full max-w-xl text-center shadow-[0_0_150px_rgba(245,158,11,0.3)] border-2 border-warning/30 relative overflow-hidden bg-gradient-to-br from-bg-deep to-bg-deep-alt">
             <div className="absolute top-0 left-0 w-full h-1.5 bg-warning shadow-[0_0_20px_#f59e0b]"></div>
             <div className="text-9xl mb-10 animate-float">🏆</div>
             <h1 className="text-7xl font-black tracking-tighter text-warning mb-6">VICTORY</h1>
             <p className="text-2xl font-bold mb-14 leading-relaxed">
               Agent <span className="text-white text-3xl font-black tracking-tighter">{raceWinner}</span> has reached the finish line and claimed the title of Pro Player!
             </p>
             <button className="btn btn-primary h-20 px-16 text-2xl font-black bg-warning text-black border-none shadow-[0_0_30px_rgba(245,158,11,0.4)] hover:shadow-[0_0_50px_rgba(245,158,11,0.6)] transition-all" onClick={handleNextSeason}>
               Commence Next Season
             </button>
          </div>
        </div>
      )}
    </div>
  );
}
