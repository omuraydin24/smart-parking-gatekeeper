import { getToken } from './auth';
import type {
  Apartment,
  GateEvent,
  LoginResponse,
  Vehicle,
  Violation,
} from './types';

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:3000';

async function request<T>(
  path: string,
  init: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!headers.has('Content-Type') && init.body) {
    headers.set('Content-Type', 'application/json');
  }

  if (auth) {
    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const payload: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload &&
      'message' in payload &&
      (typeof (payload as { message: unknown }).message === 'string' ||
        Array.isArray((payload as { message: unknown }).message))
        ? String((payload as { message: string | string[] }).message)
        : response.statusText;
    throw new Error(message);
  }

  return payload as T;
}

export const api = {
  url: API_URL,
  login: (email: string, password: string) =>
    request<LoginResponse>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
      false,
    ),
  apartments: {
    list: () => request<Apartment[]>('/apartments'),
    create: (body: Omit<Apartment, 'id' | 'vehicles'>) =>
      request<Apartment>('/apartments', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  vehicles: {
    list: () => request<Vehicle[]>('/vehicles'),
    create: (body: {
      plateNumber: string;
      brandModel: string;
      apartmentId: string;
      isInside?: boolean;
    }) =>
      request<Vehicle>('/vehicles', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
  },
  violations: {
    list: () => request<Violation[]>('/violations'),
    resolve: (id: string) =>
      request<Violation>(`/violations/${id}/resolve`, { method: 'PATCH' }),
  },
  gateEvents: {
    recent: () => request<GateEvent[]>('/gate-events?limit=40'),
  },
};
