'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { clearSession, getUser } from '@/lib/auth';
import type { AuthUser } from '@/lib/types';

const links = [
  { href: '/dashboard', label: 'Live gate' },
  { href: '/violations', label: 'Violations' },
  { href: '/apartments', label: 'Apartments' },
  { href: '/vehicles', label: 'Vehicles' },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);

  useEffect(() => {
    const current = getUser();
    if (!current || current.role !== 'ADMIN') {
      clearSession();
      router.replace('/login');
      return;
    }
    setUser(current);
  }, [router]);

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center text-muted">
        Checking session…
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-panel-border bg-panel/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-accent">
              Gatekeeper
            </p>
            <h1 className="text-lg font-semibold">Site admin</h1>
          </div>
          <nav className="flex flex-wrap items-center gap-2">
            {links.map((link) => {
              const active = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`rounded-lg px-3 py-1.5 text-sm ${
                    active
                      ? 'bg-accent text-background'
                      : 'text-muted hover:bg-background hover:text-foreground'
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            <button
              type="button"
              className="rounded-lg px-3 py-1.5 text-sm text-muted hover:text-foreground"
              onClick={() => {
                clearSession();
                router.replace('/login');
              }}
            >
              Sign out ({user.displayName})
            </button>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
