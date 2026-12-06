import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import * as Google from 'expo-auth-session/providers/google';
import * as SecureStore from 'expo-secure-store';
import * as WebBrowser from 'expo-web-browser';

WebBrowser.maybeCompleteAuthSession();

const API_BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? '').replace(/\/+$/, '');
const MOBILE_GOOGLE_ENDPOINT = `${API_BASE_URL}/auth/mobile/google`;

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
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [request, response, promptAsync] = Google.useAuthRequest({
        clientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
        androidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID,
        iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
        responseType: 'id_token',
        scopes: ['openid', 'profile', 'email'],
    });

    useEffect(() => {
        if (!response) return;

        if (response.type === 'dismiss' || response.type === 'cancel') {
            setIsSubmitting(false);
            return;
        }

        if (response.type !== 'success') {
            setIsSubmitting(false);
            Alert.alert('Connexion annulée', 'La connexion Google n’a pas abouti.');
            return;
        }

        const idToken =
            response.authentication?.idToken ??
            response.params?.id_token ??
            null;

        if (!idToken) {
            setIsSubmitting(false);
            Alert.alert(
                'Jeton manquant',
                'Aucun idToken reçu de Google. Vérifiez vos Client IDs et redirect URIs.',
            );
            return;
        }

        let cancelled = false;

        (async () => {
            try {
                if (!API_BASE_URL) {
                    Alert.alert('Configuration manquante', 'EXPO_PUBLIC_API_URL est non définie.');
                    return;
                }

                const apiRes = await fetch(MOBILE_GOOGLE_ENDPOINT, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ idToken }),
                });

                const payload: MobileGoogleAuthResponse = await apiRes.json().catch(() => ({}));

                if (cancelled) return;

                if (apiRes.ok && payload.accessToken && payload.refreshToken) {
                    await SecureStore.setItemAsync('accessToken', payload.accessToken);
                    await SecureStore.setItemAsync('refreshToken', payload.refreshToken);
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
            } catch {
                if (!cancelled) {
                    Alert.alert(
                        'Erreur réseau',
                        'Impossible de contacter NestJS. Vérifiez EXPO_PUBLIC_API_URL et le réseau.',
                    );
                }
            } finally {
                if (!cancelled) {
                    setIsSubmitting(false);
                }
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [response, onSuccess, onNoSpace]);

    const signIn = async () => {
        if (!request || isSubmitting) return;
        setIsSubmitting(true);
        try {
            await promptAsync();
        } catch {
            setIsSubmitting(false);
            Alert.alert('Erreur Google', 'Impossible d’ouvrir la fenêtre de connexion Google.');
        }
    };

    return {
        signIn,
        isLoading: isSubmitting || !request,
    };
}