'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { saveSession } from '@/lib/auth';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@gatekeeper.local');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await api.login(email, password);
      if (result.user.role !== 'ADMIN') {
        throw new Error('This panel is for ADMIN users only');
      }
      saveSession(result.accessToken, result.user);
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-xl border border-panel-border bg-panel p-8 shadow-2xl"
      >
        <p className="text-sm uppercase tracking-[0.2em] text-accent">
          Gatekeeper
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">
          Admin sign in
        </h1>
        <p className="mt-2 text-sm text-muted">
          JWT auth against the Nest API. Seed: admin@gatekeeper.local /
          admin123
        </p>

        <label className="mt-8 block text-sm text-muted">
          Email
          <input
            className="mt-2 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-foreground outline-none focus:border-accent"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </label>

        <label className="mt-4 block text-sm text-muted">
          Password
          <input
            className="mt-2 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-foreground outline-none focus:border-accent"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            required
          />
        </label>

        {error ? (
          <p className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-accent px-4 py-2.5 font-medium text-background transition hover:brightness-110 disabled:opacity-60"
        >
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </main>
  );
}
