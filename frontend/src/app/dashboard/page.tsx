'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, LogOut, Users, Sparkles, UserPlus, User, Hexagon } from 'lucide-react';
import api from '@/lib/api';

export default function Dashboard() {
  const [parties, setParties] = useState<any[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isJoinOpen, setIsJoinOpen] = useState(false);
  
  const [newGroupName, setNewGroupName] = useState('');
  const [maxLimit, setMaxLimit] = useState<number>(10);
  const [habitName, setHabitName] = useState('');
  const [habitGoal, setHabitGoal] = useState('');
  const [habitFrequency, setHabitFrequency] = useState('Daily');
  const [habitTime, setHabitTime] = useState('');

  const [joinCode, setJoinCode] = useState('');
  const router = useRouter();

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      router.push('/login');
      return;
    }
    fetchParties(userId);
  }, []);

  const fetchParties = async (userId: string) => {
    try {
      const res = await api.get(`/parties/user/${userId}`);
      setParties(res.data.filter((p: any) => p.maxMembers > 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem('userId');
    try {
      await api.post('/parties', { 
        name: newGroupName, 
        userId,
        maxMembers: maxLimit,
        habitName,
        habitGoal,
        habitFrequency,
        habitTime
      });
      setIsCreateOpen(false);
      resetCreateForm();
      fetchParties(userId!);
    } catch (err) {
      alert('Failed to create party');
    }
  };

  const resetCreateForm = () => {
    setNewGroupName('');
    setMaxLimit(10);
    setHabitName('');
    setHabitGoal('');
    setHabitFrequency('Daily');
    setHabitTime('');
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem('userId');
    try {
      await api.post('/parties/join', { joinCode, userId });
      setIsJoinOpen(false);
      setJoinCode('');
      fetchParties(userId!);
    } catch (err: any) {
      alert(err.response?.data?.error || 'Invalid code or failed to join');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    router.push('/');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-20 animate-float-in">
        <div className="stagger-in stagger-in-1">
          <h2 className="text-6xl font-black tracking-tighter mb-2">
            OPERATIONS
          </h2>
          <p className="text-secondary font-medium tracking-wide">Command Center • Active Link Sustained</p>
        </div>
        <div className="flex flex-wrap gap-4 stagger-in stagger-in-2">
          <Link href="/solo" className="btn hover:bg-white/5 border border-white/10 group">
            <User size={18} className="group-hover:text-accent-electric transition-colors" /> Solo Mode
          </Link>
          <button onClick={() => setIsJoinOpen(true)} className="btn hover:bg-white/5 border border-white/10 group">
            <UserPlus size={18} className="group-hover:text-accent-electric transition-colors" /> Join Squad
          </button>
          <button onClick={() => setIsCreateOpen(true)} className="btn btn-primary group px-8">
            <Plus size={20} className="group-hover:rotate-90 transition-transform" /> New Protocol
          </button>
          <button onClick={handleLogout} className="btn border border-red-500/20 text-red-500 hover:bg-red-500/5 px-4">
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {parties.length === 0 ? (
        <div className="text-center py-32 antigravity-card border-dashed border-white/10 flex flex-col items-center stagger-in stagger-in-3">
          <div className="w-20 h-20 bg-accent-electric/10 text-accent-electric rounded-full flex items-center justify-center mb-8 animate-pulse-glow">
            <Sparkles size={40} />
          </div>
          <h3 className="text-3xl font-bold mb-4">NO ACTIVE SQUADS</h3>
          <p className="text-muted tracking-widest uppercase text-sm">Initialize a new protocol or join an existing uplink to begin.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {parties.map((p, idx) => (
            <Link href={`/group/${p._id}`} key={p._id} className={`block group stagger-in stagger-in-${(idx % 4) + 1}`}>
              <div className="antigravity-card h-72 flex flex-col justify-between relative overflow-hidden group-hover:-translate-y-2">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-20 transition-opacity">
                  <Hexagon size={120} className="text-white fill-current" />
                </div>
                
                <div className="relative z-10">
                  <h3 className="text-4xl font-black tracking-tighter mb-4 group-hover:text-accent-electric transition-colors">{p.name}</h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 text-secondary text-[10px] font-bold tracking-widest uppercase border border-white/10 rounded-md">
                    {p.habitName}
                  </div>
                </div>
                
                <div className="flex items-center justify-between border-t border-white/5 pt-6 relative z-10">
                  <div className="flex items-center gap-3 text-secondary font-medium text-sm">
                    <Users size={16} /> <span className="text-white">{p.members?.length || 1}</span> / {p.maxMembers}
                  </div>
                  <div className="text-[10px] font-mono font-bold tracking-[0.3em] text-muted">
                    ID <span className="text-accent-electric">{p.joinCode}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-in fade-in duration-300">
          <div className="glass-panel p-10 rounded-lg w-full max-w-xl shadow-2xl relative max-h-[95vh] overflow-y-auto">
            <h3 className="text-4xl font-black mb-8 tracking-tighter">PROTOCOL_CONFIG</h3>
            <form onSubmit={handleCreateGroup} className="space-y-6">
              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Squad Identity</label>
                  <input type="text" placeholder="e.g. Elite Coders" className="input-field" value={newGroupName} onChange={e=>setNewGroupName(e.target.value)} required />
                </div>
                <div className="col-span-1">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Max Capacity</label>
                  <input type="number" min="2" max="50" className="input-field" value={maxLimit} onChange={e=>setMaxLimit(parseInt(e.target.value))} required />
                </div>
                <div className="col-span-1">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Frequency</label>
                  <select className="input-field appearance-none cursor-pointer" value={habitFrequency} onChange={e=>setHabitFrequency(e.target.value)}>
                    <option>Daily</option>
                    <option>Weekdays</option>
                    <option>Weekends</option>
                    <option>Weekly</option>
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Objective Parameter (Habit)</label>
                  <input type="text" placeholder="e.g. 500 Pushups" className="input-field" value={habitName} onChange={e=>setHabitName(e.target.value)} required />
                </div>
              </div>

              <div className="flex gap-4 pt-8">
                <button type="button" onClick={()=>{setIsCreateOpen(false); resetCreateForm();}} className="btn flex-1 border border-white/10 hover:bg-white/5">Cancel</button>
                <button type="submit" className="btn btn-primary flex-1">Launch Protocol</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Modal */}
      {isJoinOpen && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-xl flex items-center justify-center z-50 p-4 animate-in zoom-in-95 duration-300">
          <div className="glass-panel p-10 rounded-lg w-full max-w-sm shadow-2xl relative">
            <h3 className="text-3xl font-black text-center mb-8 tracking-tighter">ESTABLISH_LINK</h3>
            <form onSubmit={handleJoinGroup} className="space-y-6">
              <div>
                <label className="input-label text-sm uppercase tracking-wider mb-4 block font-semibold opacity-70 text-center">Authentication Code</label>
                <input type="text" placeholder="XXXXXX" className="w-full p-4 bg-white/5 border border-white/10 rounded-md focus:border-accent-electric outline-none text-accent-electric uppercase font-mono tracking-[0.5em] text-center font-black text-3xl transition-all" value={joinCode} onChange={e=>setJoinCode(e.target.value.toUpperCase())} maxLength={6} required />
              </div>
              <div className="flex flex-col gap-4 pt-4">
                <button type="submit" className="btn btn-primary w-full h-14 text-lg">Initialize Uplink</button>
                <button type="button" onClick={()=>setIsJoinOpen(false)} className="text-muted font-bold tracking-widest uppercase text-xs hover:text-white transition-colors">Abort Mission</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
