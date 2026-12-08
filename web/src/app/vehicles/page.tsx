'use client';

import { FormEvent, useCallback, useEffect, useState } from 'react';
import { AdminShell } from '@/components/AdminShell';
import { api } from '@/lib/api';
import type { Apartment, Vehicle } from '@/lib/types';

export default function VehiclesPage() {
  const [rows, setRows] = useState<Vehicle[]>([]);
  const [apartments, setApartments] = useState<Apartment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    plateNumber: '',
    brandModel: '',
    apartmentId: '',
  });

  const load = useCallback(async () => {
    try {
      const [vehicles, apts] = await Promise.all([
        api.vehicles.list(),
        api.apartments.list(),
      ]);
      setRows(vehicles);
      setApartments(apts);
      setForm((prev) => ({
        ...prev,
        apartmentId: prev.apartmentId || apts[0]?.id || '',
      }));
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
      await api.vehicles.create(form);
      setForm((prev) => ({ ...prev, plateNumber: '', brandModel: '' }));
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Create failed');
    }
  }

  return (
    <AdminShell>
      <h2 className="text-2xl font-semibold tracking-tight">Vehicles</h2>
      <p className="mt-1 text-sm text-muted">
        Plate registry linked to apartments (quota domain).
      </p>

      <form
        onSubmit={onCreate}
        className="mt-6 grid gap-3 rounded-xl border border-panel-border bg-panel p-4 md:grid-cols-4"
      >
        <label className="text-xs text-muted">
          Plate
          <input
            className="mt-1 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-sm"
            value={form.plateNumber}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, plateNumber: e.target.value }))
            }
            required
          />
        </label>
        <label className="text-xs text-muted">
          Brand / model
          <input
            className="mt-1 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-sm"
            value={form.brandModel}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, brandModel: e.target.value }))
            }
            required
          />
        </label>
        <label className="text-xs text-muted">
          Apartment
          <select
            className="mt-1 w-full rounded-lg border border-panel-border bg-background px-3 py-2 text-sm"
            value={form.apartmentId}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, apartmentId: e.target.value }))
            }
            required
          >
            {apartments.map((apt) => (
              <option key={apt.id} value={apt.id}>
                {apt.block}
                {apt.flatNumber} — {apt.residentName}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="self-end rounded-lg bg-accent px-4 py-2 text-sm font-medium text-background"
        >
          Add vehicle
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
              <th className="px-4 py-3 font-medium">Plate</th>
              <th className="px-4 py-3 font-medium">Model</th>
              <th className="px-4 py-3 font-medium">Apartment</th>
              <th className="px-4 py-3 font-medium">Inside</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-t border-panel-border/70">
                <td className="px-4 py-3 font-mono">{row.plateNumber}</td>
                <td className="px-4 py-3">{row.brandModel}</td>
                <td className="px-4 py-3 text-muted">
                  {row.apartment
                    ? `${row.apartment.block}${row.apartment.flatNumber}`
                    : row.apartmentId}
                </td>
                <td className="px-4 py-3">
                  <span className={row.isInside ? 'text-ok' : 'text-muted'}>
                    {row.isInside ? 'Yes' : 'No'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
