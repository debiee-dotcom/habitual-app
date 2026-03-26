import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 text-white overflow-hidden relative font-sans">
      <div className="z-10 antigravity-card stagger-in stagger-in-1 max-w-lg w-full text-center">
        <h1 className="text-7xl font-black mb-4 tracking-tighter">
          HABITUAL
        </h1>
        <p className="text-xl text-secondary mb-12 font-medium tracking-wide">
          Build habits. Conquer quests.<br/>
          <span className="text-accent-electric font-bold tracking-[0.1em] uppercase text-sm">Antigravity Growth Protocol V2.0</span>
        </p>

        <div className="flex flex-col gap-4 w-full">
          <Link href="/login" className="btn btn-primary w-full py-5 text-xl font-bold uppercase tracking-widest stagger-in stagger-in-2">
            Initialize Session
          </Link>
          <Link href="/register" className="btn w-full py-5 text-xl font-bold border border-white/10 hover:bg-white/5 uppercase tracking-widest stagger-in stagger-in-3">
            New Protocol
          </Link>
        </div>
      </div>

      <div className="absolute bottom-8 text-[10px] font-mono text-muted tracking-[0.4em] uppercase">
        Systems Active • Data Encrypted • Habitual OS
      </div>
    </div>
  );
}
