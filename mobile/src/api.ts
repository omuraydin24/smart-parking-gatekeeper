import AsyncStorage from '@react-native-async-storage/async-storage';

/** Use LAN IP on a physical phone; 127.0.0.1 works for iOS Simulator. */
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? 'http://127.0.0.1:3000';

const TOKEN_KEY = 'gatekeeper.resident.token';
const USER_KEY = 'gatekeeper.resident.user';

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
};

export type Apartment = {
  id: string;
  block: string;
  flatNumber: string;
  residentName: string;
  vehicles: Vehicle[];
};

export type Violation = {
  id: string;
  type: string;
  description: string;
  isResolved: boolean;
  createdAt: string;
  vehicle: { plateNumber: string; brandModel: string };
};

export type Denial = {
  id: string;
  plateNumber: string;
  direction: string;
  decision: string;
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
        ? String((payload as { message: string }).message)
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
  apartment: () => request<Apartment>('/me/apartment'),
  violations: () => request<Violation[]>('/me/violations'),
  denials: () => request<Denial[]>('/me/denials'),
  remoteOpen: () =>
    request<{ ok: boolean; message: string }>('/me/gate/open', {
      method: 'POST',
    }),
};
