'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await api.post('/auth/register', { name, email, username, password });
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user.id);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[90vh] p-6">
      <div className="antigravity-card stagger-in stagger-in-1 w-full max-w-[450px]">
        <h1 className="title-heavy text-5xl mb-2 text-center">HABITUAL</h1>
        <p className="text-secondary mb-12 text-center text-lg">Create an account to join the competition.</p>

        {error && (
          <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 rounded-lg text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-5 text-left">
          <div className="stagger-in stagger-in-1">
            <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Full Name</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. Navya Dev"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="stagger-in stagger-in-2">
            <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Email Address</label>
            <input
              type="email"
              className="input-field"
              placeholder="e.g. arjun@habitual.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="stagger-in stagger-in-3">
            <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Username</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. navya_ai"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="stagger-in stagger-in-4">
            <label className="input-label text-sm uppercase tracking-wider mb-2 block font-semibold opacity-70">Password</label>
            <input
              type="password"
              className="input-field"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="btn btn-primary w-full mt-4 h-14 text-lg stagger-in stagger-in-5"
          >
            {loading ? 'Initializing...' : 'Create Account'}
          </button>
        </form>

        <div className="mt-10 text-sm text-muted uppercase tracking-widest flex items-center justify-center gap-2">
          Already have an account?
          <Link href="/login" className="text-accent-electric font-bold hover:underline">
            Log in
          </Link>
        </div>
      </div>
    </div>
  );
}
