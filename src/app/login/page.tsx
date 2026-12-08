'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Crown, Lock, Mail, User, ArrowLeft } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body = mode === 'login' ? { email, password } : { name, email, password };
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Autentikasi gagal.');
        return;
      }
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Terjadi kesalahan jaringan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0E0B09] text-[#F7F3EB] flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-luxury rounded-3xl p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link href="/" className="text-xs text-[#E5DEC9]/70 hover:text-[#D4AF37] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Beranda
          </Link>
          <Crown className="w-6 h-6 text-[#D4AF37]" />
        </div>

        <div className="text-center">
          <h1 className="font-serif text-3xl font-semibold gold-gradient-text">
            {mode === 'login' ? 'Masuk ke Shine Moment' : 'Daftar Akun Baru'}
          </h1>
          <p className="text-xs text-[#E5DEC9]/70 mt-1">
            {mode === 'login'
              ? 'Kelola undangan digital dan virtual photobooth Anda'
              : 'Buat akun pelanggan untuk mulai mengelola acara Anda'}
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/40 text-red-200 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div className="relative">
              <User className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Nama Lengkap"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/40 border border-[#D4AF37]/30 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          )}
          <div className="relative">
            <Mail className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-3.5" />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/40 border border-[#D4AF37]/30 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-3.5" />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-black/40 border border-[#D4AF37]/30 text-sm focus:outline-none focus:border-[#D4AF37]"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#AA8220] text-[#0E0B09] font-semibold text-sm hover:opacity-90 transition"
          >
            {loading ? 'Memproses...' : mode === 'login' ? 'Masuk' : 'Daftar Sekarang'}
          </button>
        </form>

        <div className="text-center text-xs text-[#E5DEC9]/75">
          {mode === 'login' ? (
            <>
              Belum punya akun?{' '}
              <button onClick={() => setMode('register')} className="text-[#D4AF37] font-semibold">
                Daftar di sini
              </button>
            </>
          ) : (
            <>
              Sudah punya akun?{' '}
              <button onClick={() => setMode('login')} className="text-[#D4AF37] font-semibold">
                Masuk di sini
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
