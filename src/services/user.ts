import { useSyncExternalStore } from 'react';
import * as SecureStore from 'expo-secure-store';
import { api } from './api';

/**
 * Utilisateur connecté (réponse de GET /me), mis en cache pour le démarrage hors ligne.
 * `useCurrentUser()` donne le même nom à l'Accueil et au Profil.
 */
export interface CurrentUser {
  id?: string;
  name: string;
  email: string;
  space: string;
  school: string;
  /** Version des conditions acceptée (null/absent = jamais acceptées) */
  termsAcceptedVersion?: string | null;
}

/** Valeur affichée tant que /me n'a pas répondu */
export const FALLBACK_USER: CurrentUser = {
  name: 'Utilisateur',
  email: '',
  space: 'Espace',
  school: 'Saint Jean Ingénieur',
};

const CACHE_KEY = 'user_cache';

let current: CurrentUser | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const setUser = (u: CurrentUser | null) => {
  current = u;
  emit();
};

export const getCurrentUser = (): CurrentUser => current ?? FALLBACK_USER;
export const useCurrentUser = (): CurrentUser => useSyncExternalStore(subscribe, getCurrentUser, getCurrentUser);

/** GET /me (avec renouvellement de jeton) puis mise en cache. */
export async function loadCurrentUser(): Promise<CurrentUser> {
  const me = await api<CurrentUser>('/me');
  setUser(me);
  SecureStore.setItemAsync(CACHE_KEY, JSON.stringify(me)).catch(() => undefined);
  return me;
}

/** Relit le profil mis en cache (démarrage hors ligne). */
export async function restoreCachedUser(): Promise<CurrentUser | null> {
  try {
    const raw = await SecureStore.getItemAsync(CACHE_KEY);
    if (!raw) return null;
    const me = JSON.parse(raw) as CurrentUser;
    setUser(me);
    return me;
  } catch {
    return null;
  }
}

export function patchCurrentUser(patch: Partial<CurrentUser>) {
  if (!current) return;
  const next = { ...current, ...patch };
  setUser(next);
  SecureStore.setItemAsync(CACHE_KEY, JSON.stringify(next)).catch(() => undefined);
}

export function clearCurrentUser() {
  setUser(null);
  SecureStore.deleteItemAsync(CACHE_KEY).catch(() => undefined);
}

export const firstName = (u: CurrentUser) => u.name.split(' ')[0];

export const initials = (u: CurrentUser) =>
  u.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
