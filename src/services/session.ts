import * as SecureStore from 'expo-secure-store';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

/** Clés SecureStore : identiques à celles écrites par useGoogleAuth */
export const ACCESS_TOKEN_KEY = 'accessToken';
export const REFRESH_TOKEN_KEY = 'refreshToken';

/**
 * Ferme la session : supprime les deux jetons et déconnecte le compte Google.
 * À utiliser partout où l'on se déconnecte (écran « Aucun espace », Profil, jeton expiré…).
 * Ne lève jamais d'erreur : chaque étape est tentée même si une autre échoue.
 */
export async function clearSession(): Promise<void> {
  await Promise.allSettled([
    SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY),
    SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY),
    SecureStore.deleteItemAsync('user_cache'),
    GoogleSignin.signOut(),
  ]);
}
