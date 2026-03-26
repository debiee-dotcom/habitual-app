'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Plus, LogOut, Sparkles, ChevronLeft, Target, Hexagon } from 'lucide-react';
import api from '@/lib/api';

export default function SoloDashboard() {
  const [soloHabits, setSoloHabits] = useState<any[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  
  const [habitName, setHabitName] = useState('');
  const [habitGoal, setHabitGoal] = useState('');
  const [habitFrequency, setHabitFrequency] = useState('Daily');
  const [habitTime, setHabitTime] = useState('');

  const router = useRouter();

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      router.push('/login');
      return;
    }
    fetchSoloHabits(userId);
  }, []);

  const fetchSoloHabits = async (userId: string) => {
    try {
      const res = await api.get(`/parties/user/${userId}`);
      setSoloHabits(res.data.filter((p: any) => p.maxMembers === 1));
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateSolo = async (e: React.FormEvent) => {
    e.preventDefault();
    const userId = localStorage.getItem('userId');
    try {
      await api.post('/parties', { 
        name: `Solo: ${habitName}`, 
        userId,
        maxMembers: 1,
        habitName,
        habitGoal,
        habitFrequency,
        habitTime
      });
      setIsCreateOpen(false);
      resetCreateForm();
      fetchSoloHabits(userId!);
    } catch (err) {
      alert('Failed to create solo habit');
    }
  };

  const resetCreateForm = () => {
    setHabitName('');
    setHabitGoal('');
    setHabitFrequency('Daily');
    setHabitTime('');
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 relative z-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-20 animate-float-in">
        <div className="flex items-center gap-6 stagger-in stagger-in-1">
          <Link href="/dashboard" className="btn hover:bg-white/5 border border-white/10 px-4">
            <ChevronLeft size={24} className="text-secondary" />
          </Link>
          <div>
            <h2 className="text-6xl font-black tracking-tighter mb-2">
              NEURAL_LINK
            </h2>
            <p className="text-secondary font-medium tracking-wide">Private Uplink • Secure Single Node</p>
          </div>
        </div>
        <div className="stagger-in stagger-in-2">
          <button onClick={() => setIsCreateOpen(true)} className="btn btn-primary group px-8 h-16 text-lg">
            <Plus size={24} className="group-hover:rotate-90 transition-transform" /> New Synapse
          </button>
        </div>
      </div>

      {soloHabits.length === 0 ? (
        <div className="text-center py-32 antigravity-card border-dashed border-white/10 flex flex-col items-center stagger-in stagger-in-3">
          <div className="w-20 h-20 bg-accent-electric/10 text-accent-electric rounded-full flex items-center justify-center mb-8 animate-pulse-glow">
            <Target size={40} />
          </div>
          <h3 className="text-3xl font-bold mb-4">NO SOLO UPLINKS</h3>
          <p className="text-muted tracking-widest uppercase text-sm">Initialize a private habit protocol to begin single-node tracking.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {soloHabits.map((p, idx) => (
            <Link href={`/group/${p._id}`} key={p._id} className={`block group stagger-in stagger-in-${(idx % 4) + 1}`}>
              <div className="antigravity-card h-72 flex flex-col justify-between relative overflow-hidden group-hover:-translate-y-2">
                <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-20 transition-opacity">
                  <Hexagon size={120} className="text-white fill-current" />
                </div>
                
                <div className="relative z-10">
                  <h3 className="text-4xl font-black tracking-tighter mb-4 group-hover:text-accent-electric transition-colors uppercase">{p.habitName}</h3>
                  <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 text-secondary text-[10px] font-bold tracking-widest uppercase border border-white/10 rounded-md">
                    {p.habitFrequency} <span className="text-muted">•</span> {p.habitGoal || 'DYNAMIC'}
                  </div>
                </div>
                
                <div className="mt-auto pt-6 border-t border-white/5 relative z-10 flex justify-between items-center text-[10px] font-bold tracking-[0.3em] uppercase italic text-muted">
                   <span>Neural Stream V2.0</span>
                   <ChevronLeft size={14} className="rotate-180 text-accent-electric" />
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
            <h3 className="text-4xl font-black mb-8 tracking-tighter">SYNAPSE_INIT</h3>
            <form onSubmit={handleCreateSolo} className="space-y-6">
              <div className="grid grid-cols-2 gap-8">
                <div className="col-span-2">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Objective Identity</label>
                  <input type="text" placeholder="e.g. Daily Meditation" className="input-field" value={habitName} onChange={e=>setHabitName(e.target.value)} required />
                </div>
                <div className="col-span-1">
                  <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Daily Goal</label>
                  <input type="text" placeholder="e.g. 20 Mins" className="input-field" value={habitGoal} onChange={e=>setHabitGoal(e.target.value)} />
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
              </div>

              <div className="flex gap-4 pt-8">
                <button type="button" onClick={()=>{setIsCreateOpen(false); resetCreateForm();}} className="btn flex-1 border border-white/10 hover:bg-white/5">Abort</button>
                <button type="submit" className="btn btn-primary flex-1">Engage Link</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
