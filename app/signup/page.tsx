'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export default function SignupPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const signup = async () => {
    setMsg('');
    setLoading(true);

    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setLoading(false);

    if (error) {
      setMsg(error.message);
      return;
    }

    setMsg('Account created. Please check your email to verify (if enabled).');
    setTimeout(() => router.push('/login'), 800);
  };

  return (
    <main className="min-h-screen bg-[#0B0B0C] text-white flex items-center justify-center p-6">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-6 shadow-2xl">
        <p className="text-xs tracking-[0.3em] text-white/60">SIGN UP</p>

        <h1 className="mt-3 text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-white/60">
          Minimal. Private. Built for daily money discipline.
        </p>

        <div className="mt-6 space-y-3">
          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-white/25"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            className="w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-white/25"
            placeholder="Password (min 6 chars)"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            onClick={signup}
            disabled={loading}
            className="w-full rounded-2xl bg-white px-4 py-3 text-sm font-medium text-black disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create account'}
          </button>

          {msg && (
            <p className="text-xs text-white/60 leading-relaxed">{msg}</p>
          )}

          <div className="flex items-center justify-between pt-2">
            <a href="/" className="text-xs text-white/50 hover:text-white/70">
              ← Back
            </a>

            <a
              href="/login"
              className="text-xs text-white/50 hover:text-white/70"
            >
              Already have account?
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
