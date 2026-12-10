import AsyncStorage from '@react-native-async-storage/async-storage';

/** Use LAN IP on a physical phone; 127.0.0.1 works for iOS Simulator. */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:3000';

const TOKEN_KEY = 'gatekeeper.session.token';
const USER_KEY = 'gatekeeper.session.user';

export type AuthUser = {
  id: string;
  email: string;
  role: 'ADMIN' | 'RESIDENT';
  displayName: string;
  apartmentId: string | null;
  canRemoteOpen: boolean;
};

export type Vehicle = {
  id: string;
  plateNumber: string;
  brandModel: string;
  isInside: boolean;
  apartmentId?: string;
};

export type Apartment = {
  id: string;
  block: string;
  flatNumber: string;
  residentName: string;
  phone?: string;
  vehicles: Vehicle[];
};

export type Violation = {
  id: string;
  type: string;
  description: string;
  isResolved: boolean;
  createdAt: string;
  vehicle: { plateNumber: string; brandModel: string };
  apartment?: {
    id: string;
    block: string;
    flatNumber: string;
    residentName: string;
  };
};

export type Denial = {
  id: string;
  plateNumber: string;
  direction: string;
  decision: string;
  createdAt: string;
};

export type GateEvent = {
  id: string;
  plateNumber: string;
  direction: 'ENTRY' | 'EXIT';
  decision: string;
  openGate?: boolean;
  message?: string | null;
  blockingPlateNumber?: string | null;
  createdAt: string;
};

export async function saveSession(token: string, user: AuthUser) {
  await AsyncStorage.setItem(TOKEN_KEY, token);
  await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
}

export async function clearSession() {
  await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
}

export async function getToken() {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function getStoredUser(): Promise<AuthUser | null> {
  const raw = await AsyncStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

async function request<T>(
  path: string,
  init: RequestInit = {},
  auth = true,
): Promise<T> {
  const headers = new Headers(init.headers);
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = await getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${path}`, { ...init, headers });
  const payload: unknown = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message =
      typeof payload === 'object' &&
      payload &&
      'message' in payload
        ? String((payload as { message: string | string[] }).message)
        : response.statusText;
    throw new Error(message);
  }

  return payload as T;
}

export const api = {
  login: (email: string, password: string) =>
    request<{ accessToken: string; user: AuthUser }>(
      '/auth/login',
      { method: 'POST', body: JSON.stringify({ email, password }) },
      false,
    ),
  me: () => request<AuthUser>('/auth/me'),

  // RESIDENT
  apartment: () => request<Apartment>('/me/apartment'),
  myViolations: () => request<Violation[]>('/me/violations'),
  denials: () => request<Denial[]>('/me/denials'),
  remoteOpen: () =>
    request<{ ok: boolean; message: string }>('/me/gate/open', {
      method: 'POST',
    }),

  // ADMIN
  apartments: () => request<Apartment[]>('/apartments'),
  gateEvents: (limit = 40) =>
    request<GateEvent[]>(`/gate-events?limit=${limit}`),
  violations: () => request<Violation[]>('/violations'),
  resolveViolation: (id: string) =>
    request<Violation>(`/violations/${id}/resolve`, { method: 'PATCH' }),
  manualOpen: (gate: 'ENTRY' | 'EXIT') =>
    request<{ ok: boolean; message: string }>('/gate-events/manual-open', {
      method: 'POST',
      body: JSON.stringify({ gate }),
    }),
};
