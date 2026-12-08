'use client';

import { useCallback, useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { api } from '@/lib/api';
import type { Violation } from '@/lib/types';

export default function ViolationsPage() {
  const [rows, setRows] = useState<Violation[]>([]);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setRows(await api.violations.list());
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const openCount = rows.filter((row) => !row.isResolved).length;

  return (
    <AdminShell>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Violations</h2>
          <p className="mt-1 text-sm text-muted">
            Tailgating and other anomalies from exit cameras.
          </p>
        </div>
        <span className="rounded-full bg-danger/15 px-3 py-1 text-xs font-medium text-danger">
          {openCount} unresolved
        </span>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 space-y-3">
        {rows.length === 0 ? (
          <p className="rounded-xl border border-panel-border bg-panel px-4 py-8 text-center text-muted">
            No violations recorded.
          </p>
        ) : (
          rows.map((row) => (
            <article
              key={row.id}
              className="rounded-xl border border-panel-border bg-panel p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-accent">{row.vehicle.plateNumber}</p>
                  <p className="mt-1 text-sm">
                    {row.apartment.block}
                    {row.apartment.flatNumber} · {row.apartment.residentName}
                  </p>
                  <p className="mt-2 text-sm text-muted">{row.description}</p>
                  <p className="mt-2 text-xs text-muted">
                    {new Date(row.createdAt).toLocaleString()} · {row.type}
                  </p>
                </div>
                {row.isResolved ? (
                  <span className="rounded-full bg-ok/15 px-3 py-1 text-xs text-ok">
                    Resolved
                  </span>
                ) : (
                  <button
                    type="button"
                    className="rounded-lg border border-panel-border px-3 py-1.5 text-sm hover:border-accent"
                    onClick={async () => {
                      await api.violations.resolve(row.id);
                      await load();
                    }}
                  >
                    Mark resolved
                  </button>
                )}
              </div>
            </article>
          ))
        )}
      </div>
    </AdminShell>
  );
}
