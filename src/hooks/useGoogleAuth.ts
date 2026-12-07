import { useCallback, useState } from 'react';
import { Alert } from 'react-native';
import {
    GoogleSignin,
    isErrorWithCode,
    isSuccessResponse,
    statusCodes,
} from '@react-native-google-signin/google-signin';
import * as SecureStore from 'expo-secure-store';
import { ACCESS_TOKEN_KEY, REFRESH_TOKEN_KEY } from '@/services/session';

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
const MOBILE_GOOGLE_ENDPOINT = `${API_BASE_URL}/auth/mobile/google`;

GoogleSignin.configure({
    webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
});

type UseGoogleAuthOptions = {
    onSuccess: () => void;
    onNoSpace: () => void;
};

type MobileGoogleAuthResponse = {
    accessToken?: string;
    refreshToken?: string;
    code?: string;
    error?: string;
    message?: string;
};

export function useGoogleAuth({ onSuccess, onNoSpace }: UseGoogleAuthOptions) {
    const [isLoading, setIsLoading] = useState(false);

    const authenticate = useCallback(
        async (idToken: string) => {
            if (!API_BASE_URL) {
                Alert.alert('Configuration manquante', 'EXPO_PUBLIC_API_URL est non définie.');
                return;
            }

            let apiRes: Response;
            try {
                apiRes = await fetch(MOBILE_GOOGLE_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idToken }),
                });
            } catch {
                Alert.alert(
                    'Erreur réseau',
                    'Impossible de contacter NestJS. Vérifiez EXPO_PUBLIC_API_URL et le réseau.',
                );
                return;
            }

            const payload: MobileGoogleAuthResponse = await apiRes.json().catch(() => ({}));

            if (apiRes.ok && payload.accessToken && payload.refreshToken) {
                await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, payload.accessToken);
                await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, payload.refreshToken);
                onSuccess();
                return;
            }

            const errorCode = payload.code ?? payload.error ?? '';
            if (
                errorCode === 'AucunEspaceException' ||
                errorCode === 'AUCUN_ESPACE' ||
                apiRes.status === 403
            ) {
                onNoSpace();
                return;
            }

            Alert.alert(
                'Connexion refusée',
                payload.message ?? 'Votre compte Google ne peut pas se connecter à SJDoc.',
            );
        },
        [onSuccess, onNoSpace],
    );

    const signIn = useCallback(async () => {
        if (isLoading) return;
        setIsLoading(true);
        try {
            await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
            // Déconnexion préalable pour que Google propose le choix du compte à chaque fois
            await GoogleSignin.signOut().catch(() => undefined);

            const response = await GoogleSignin.signIn();
            if (!isSuccessResponse(response)) return; // l'utilisateur a annulé

            const idToken = response.data.idToken;
            if (!idToken) {
                Alert.alert('Jeton manquant', 'Aucun idToken reçu de Google. Vérifiez le Web Client ID.');
                return;
            }

            await authenticate(idToken);
        } catch (e) {
            if (isErrorWithCode(e)) {
                if (e.code === statusCodes.IN_PROGRESS) return;
                if (e.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                    Alert.alert('Google Play Services', 'Google Play Services est indisponible sur cet appareil.');
                    return;
                }
            }
            Alert.alert('Erreur Google', 'La connexion Google n’a pas abouti.');
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, authenticate]);

    return { signIn, isLoading };
}
