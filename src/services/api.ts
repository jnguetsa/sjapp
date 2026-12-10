import * as SecureStore from 'expo-secure-store';
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY, clearSession } from './session';

export const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');

/** Erreur API : `status` 0 = réseau indisponible (ou URL non configurée). */
export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

export const isNetworkError = (e: unknown): boolean => e instanceof ApiError && e.status === 0;

/** Appelé quand la session ne peut plus être renouvelée : l'app doit revenir à la connexion. */
let onSessionExpired: (() => void) | null = null;
export const setSessionExpiredHandler = (fn: (() => void) | null) => {
  onSessionExpired = fn;
};

let refreshing: Promise<boolean> | null = null;

/** Renouvelle l'accessToken avec le refreshToken (un seul renouvellement à la fois). */
function refreshTokens(): Promise<boolean> {
  if (refreshing) return refreshing;
  refreshing = (async () => {
    try {
      const refreshToken = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
      if (!refreshToken) return false;
      const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (!data.accessToken) return false;
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, data.accessToken);
      if (data.refreshToken) await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, data.refreshToken);
      return true;
    } catch {
      return false;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export const authHeader = async (): Promise<Record<string, string>> => {
  const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  return token ? { Authorization: `Bearer ${token}` } : {};
};

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** false pour les routes publiques (documents publics) */
  auth?: boolean;
  signal?: AbortSignal;
}

/**
 * Appel JSON vers le backend NestJS : jeton Bearer, renouvellement automatique sur 401,
 * erreurs typées (ApiError). Voir docs/API_CONTRACT.md pour les routes attendues.
 */
export async function api<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = true, signal } = options;
  if (!API_BASE_URL) throw new ApiError(0, 'EXPO_PUBLIC_API_URL n’est pas définie.');

  const send = async (): Promise<Response> => {
    const headers: Record<string, string> = { Accept: 'application/json' };
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (auth) Object.assign(headers, await authHeader());
    try {
      return await fetch(`${API_BASE_URL}${path}`, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (e) {
      if ((e as Error).name === 'AbortError') throw e;
      throw new ApiError(0, 'Réseau indisponible.');
    }
  };

  let res = await send();

  if (res.status === 401 && auth) {
    if (await refreshTokens()) {
      res = await send();
    } else {
      await clearSession();
      onSessionExpired?.();
      throw new ApiError(401, 'Session expirée.');
    }
  }

  if (!res.ok) {
    let message = `Erreur ${res.status}`;
    let code: string | undefined;
    try {
      const json = await res.json();
      message = json.message ?? message;
      code = json.code ?? json.error;
    } catch {
      // corps non JSON
    }
    throw new ApiError(res.status, Array.isArray(message) ? message.join(', ') : message, code);
  }

  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}
