'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { api } from '@/lib/api';
import type { Apartment } from '@/lib/types';

export default function ApartmentsPage() {
  const [rows, setRows] = useState<Apartment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    block: '',
    flatNumber: '',
    residentName: '',
    phone: '',
  });

  const load = useCallback(async () => {
    try {
      setRows(await api.apartments.list());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onCreate(event: FormEvent) {
    event.preventDefault();
    try {
      await api.apartments.create(form);
      setForm({ block: '', flatNumber: '', residentName: '', phone: '' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  return (
    <AdminShell>
      <h2 className="text-2xl font-semibold tracking-tight">Apartments</h2>
      <p className="mt-1 text-sm text-muted">
        ADMIN CRUD against Nest `/apartments`.
      </p>

      <form
        onSubmit={onCreate}
        className="mt-6 grid gap-3 rounded-xl border border-panel-border bg-panel p-4 md:grid-cols-5"
      >
        {(
          [
            ['block', 'Block'],
            ['flatNumber', 'Flat'],
            ['residentName', 'Resident'],
            ['phone', 'Phone'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="text-xs text-muted">
            {label}
            <input
              className="mt-1 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-sm text-foreground"
              value={form[key]}
              onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
              required
            />
          </label>
        ))}
        <button
          type="submit"
          className="self-end rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background"
        >
          Add apartment
        </button>
      </form>

      {error ? (
        <p className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-xl border border-panel-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-panel-border text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Flat</th>
              <th className="px-4 py-3 font-medium">Resident</th>
              <th className="px-4 py-3 font-medium">Phone</th>
              <th className="px-4 py-3 font-medium">Vehicles</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-panel-border/70">
                <td className="px-4 py-3 font-mono">
                  {row.block}
                  {row.flatNumber}
                </td>
                <td className="px-4 py-3">{row.residentName}</td>
                <td className="px-4 py-3 text-muted">{row.phone}</td>
                <td className="px-4 py-3 text-muted">
                  {row.vehicles
                    .map((v) => `${v.plateNumber}${v.isInside ? ' (in)' : ''}`)
                    .join(', ') || '—'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
