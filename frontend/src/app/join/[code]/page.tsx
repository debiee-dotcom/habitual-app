'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Loader2, AlertCircle, ChevronRight } from 'lucide-react';
import api from '@/lib/api';

export default function JoinPartyLink() {
  const { code } = useParams() as { code: string };
  const router = useRouter();
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');
  const [partyData, setPartyData] = useState<any>(null);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      // If not logged in, redirect to login with a return path
      router.push(`/login?redirect=/join/${code}`);
      return;
    }

    autoJoin(userId);
  }, [code]);

  const autoJoin = async (userId: string) => {
    try {
      const res = await api.post('/parties/join', { joinCode: code, userId });
      setPartyData(res.data);
      setStatus('success');
      // Briefly show success then redirect
      setTimeout(() => {
        router.push(`/party/${res.data._id}`);
      }, 1500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to join party');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#0d0f1a] flex flex-col items-center justify-center p-6 text-center font-sans relative overflow-hidden">
      {/* Background Grid & Glows */}
      <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'linear-gradient(var(--neon-magenta) 1px, transparent 1px), linear-gradient(90deg, var(--neon-magenta) 1px, transparent 1px)', backgroundSize: '70px 70px' }}></div>
      <div className="absolute top-[-10%] right-[-10%] w-[600px] h-[600px] bg-magenta-500/5 rounded-full blur-[120px]"></div>
      
      <div className="max-w-md w-full bg-[#141828]/80 backdrop-blur-2xl p-12 rounded-[2.5rem] border border-magenta-500/30 shadow-[0_0_60px_rgba(255,0,255,0.15)] relative overflow-hidden z-10">
        {status === 'loading' && (
          <div className="flex flex-col items-center gap-6 py-4">
            <div className="relative">
              <Loader2 size={64} className="text-magenta-500 animate-spin absolute inset-0 opacity-20" />
              <div className="w-16 h-16 border-2 border-magenta-500/30 border-t-magenta-500 rounded-full animate-spin"></div>
            </div>
            <h2 className="text-3xl font-black font-heading italic tracking-tighter text-white uppercase">HANDSHAKE_INIT</h2>
            <p className="text-[10px] font-mono font-black tracking-[0.4em] text-magenta-500/40 uppercase">Synchronizing Neural Channels...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="flex flex-col items-center gap-6 py-4 animate-in fade-in zoom-in duration-500">
            <div className="w-20 h-20 bg-magenta-500/10 text-magenta-400 rounded-full flex items-center justify-center mb-2 border border-magenta-500/30 shadow-[0_0_20px_rgba(255,0,255,0.2)]">
              <ChevronRight size={40} className="translate-x-1" />
            </div>
            <div>
              <h2 className="text-3xl font-black font-heading italic tracking-tighter text-white uppercase">UPLINK_ESTABLISHED</h2>
              <p className="text-[10px] font-mono font-black tracking-[0.4em] text-magenta-500/60 uppercase mt-4">
                AGENT ADDED TO <span className="text-magenta-400 font-black">"{partyData?.name}"</span>
              </p>
            </div>
            <div className="h-1 w-full bg-magenta-500/10 rounded-full overflow-hidden mt-6">
              <div className="h-full bg-magenta-500 animate-[progress_1.5s_ease-in-out]"></div>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-6 py-4">
            <div className="w-20 h-20 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-2 border border-red-500/30 shadow-[0_0_20px_rgba(239,68,68,0.2)]">
              <AlertCircle size={40} />
            </div>
            <h2 className="text-3xl font-black font-heading italic tracking-tighter text-white uppercase">UPLINK_FAILURE</h2>
            <p className="text-[10px] font-mono font-black tracking-[0.3em] text-red-500/60 uppercase mb-6 px-4">{error}</p>
            <Link href="/dashboard" className="w-full py-5 bg-magenta-500 text-white font-black italic tracking-widest uppercase rounded-2xl shadow-[0_0_30px_rgba(255,0,255,0.3)] hover:shadow-[0_0_45px_rgba(255,0,255,0.5)] transition-all">
              Return_to_Hub
            </Link>
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
