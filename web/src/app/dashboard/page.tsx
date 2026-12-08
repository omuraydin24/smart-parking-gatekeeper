'use client';

import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AdminShell } from '@/components/AdminShell';
import { api } from '@/lib/api';
import type { GateEvent } from '@/lib/types';

function decisionTone(decision: string): string {
  if (decision.includes('DENIED') || decision.includes('VIOLATION')) {
    return 'text-danger';
  }
  if (decision === 'ALLOWED') return 'text-ok';
  return 'text-muted';
}

export default function DashboardPage() {
  const [events, setEvents] = useState<GateEvent[]>([]);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    api.gateEvents
      .recent()
      .then((rows) => {
        if (!cancelled) setEvents(rows);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load events');
        }
      });

    const socket = io(api.url, { transports: ['websocket'] });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('gate.event', (payload: GateEvent) => {
      setEvents((prev) => [
        {
          ...payload,
          id: payload.gateEventId ?? payload.id,
          createdAt: payload.emittedAt ?? new Date().toISOString(),
        },
        ...prev,
      ].slice(0, 80));
    });

    return () => {
      cancelled = true;
      socket.disconnect();
    };
  }, []);

  return (
    <AdminShell>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight">Live gate feed</h2>
          <p className="mt-1 text-sm text-muted">
            Socket.IO `gate.event` stream + recent history from the API.
          </p>
        </div>
        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            connected
              ? 'bg-ok/15 text-ok'
              : 'bg-danger/15 text-danger'
          }`}
        >
          {connected ? 'WebSocket connected' : 'WebSocket offline'}
        </span>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger">
          {error}
        </p>
      ) : null}

      <div className="mt-6 overflow-hidden rounded-xl border border-panel-border bg-panel">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-panel-border text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">When</th>
              <th className="px-4 py-3 font-medium">Plate</th>
              <th className="px-4 py-3 font-medium">Dir</th>
              <th className="px-4 py-3 font-medium">Decision</th>
              <th className="px-4 py-3 font-medium">Detail</th>
            </tr>
          </thead>
          <tbody>
            {events.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-muted">
                  No events yet — trigger the simulator or webhook.
                </td>
              </tr>
            ) : (
              events.map((event, index) => (
                <tr
                  key={`${event.id ?? event.gateEventId ?? index}-${event.createdAt ?? event.emittedAt}`}
                  className="border-t border-panel-border/70"
                >
                  <td className="px-4 py-3 font-mono text-xs text-muted">
                    {new Date(
                      event.createdAt ?? event.emittedAt ?? Date.now(),
                    ).toLocaleTimeString()}
                  </td>
                  <td className="px-4 py-3 font-mono">{event.plateNumber}</td>
                  <td className="px-4 py-3">{event.direction}</td>
                  <td className={`px-4 py-3 font-medium ${decisionTone(event.decision)}`}>
                    {event.decision}
                  </td>
                  <td className="px-4 py-3 text-muted">
                    {event.message ??
                      (event.blockingPlateNumber
                        ? `blocked by ${event.blockingPlateNumber}`
                        : '—')}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
