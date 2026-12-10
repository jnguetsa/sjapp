import * as SecureStore from 'expo-secure-store';
import { ACCESS_TOKEN_KEY } from './session';
import { ApiError, api } from './api';
import { loadCurrentUser, patchCurrentUser, restoreCachedUser } from './user';
import { loadQueue } from '@/state/offlineQueue';

export const TERMS_VERSION = '1.0';
const ONBOARDING_KEY = 'onboarding_done';

export type StartRoute = 'Onboarding' | 'Login' | 'Terms' | 'Main';

export const markOnboardingDone = () => SecureStore.setItemAsync(ONBOARDING_KEY, '1').catch(() => undefined);

/** Où aller une fois connecté : conditions pas encore acceptées → « Conditions », sinon l'Accueil. */
async function routeForSignedInUser(): Promise<StartRoute> {
  try {
    const me = await loadCurrentUser();
    return me.termsAcceptedVersion === TERMS_VERSION ? 'Main' : 'Terms';
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) return 'Login'; // session expirée
    // Hors ligne ou serveur indisponible : on s'appuie sur le profil mis en cache
    const cached = await restoreCachedUser();
    if (!cached) return 'Main';
    return cached.termsAcceptedVersion === TERMS_VERSION ? 'Main' : 'Terms';
  }
}

/** Écran de démarrage : décide de la première page (et recharge ce qui est stocké sur le téléphone). */
export async function resolveStartRoute(): Promise<StartRoute> {
  await Promise.all([restoreCachedUser(), loadQueue()]);
  const [token, onboarded] = await Promise.all([
    SecureStore.getItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.getItemAsync(ONBOARDING_KEY),
  ]);
  if (!token) return onboarded ? 'Login' : 'Onboarding';
  return routeForSignedInUser();
}

/** Après une connexion Google réussie. */
export async function routeAfterLogin(): Promise<StartRoute> {
  await markOnboardingDone();
  return routeForSignedInUser();
}

/** Acceptation des conditions : enregistrée côté backend puis dans le profil local. */
export async function acceptTerms(): Promise<void> {
  await api('/me/terms', { method: 'POST', body: { version: TERMS_VERSION } });
  patchCurrentUser({ termsAcceptedVersion: TERMS_VERSION });
}
