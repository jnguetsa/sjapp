// Tokens extraits de la « Charte graphique SJDoc » de la maquette v6.

export const colors = {
    // Marque
    primary: '#2C87F0', // Bleu marque : icônes, liens, "Doc" du logo
    primaryDark: '#1771CB', // Fin du dégradé primaire
    primaryText: '#1468C4', // Texte sur fond bleu clair
    primaryLight: '#EAF3FD', // Pastilles, tuiles
    primaryBorder: 'rgba(44,135,240,0.35)', // Contour des pastilles
    logoBorder: 'rgba(44,135,240,0.25)', // Contour de la tuile du logo

    // Neutres
    night: '#071522',
    ink: '#0B1824', // Titres et texte
    gray: '#647482', // Légendes, métadonnées
    bg: '#F3F7FB', // Fond des écrans
    surface: '#FFFFFF', // Cartes, feuilles
    border: '#E4EDF5', // Contours 1 px
    borderStrong: '#DCE6F0', // Boutons secondaires, pastilles de pagination
    chip: '#EAF1F7', // Fond du bouton "Passer"

    // États
    success: '#10B981',
    white: '#FFFFFF',
} as const;

/** Dégradé primaire : diagonale haut-gauche → bas-droite (maquette : x1=0 y1=0 x2=100% y2=100%) */
export const gradientPrimary = {
    colors: [colors.primary, colors.primaryDark] as const,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
};

/**
 * Plus Jakarta Sans via `@expo-google-fonts/plus-jakarta-sans`.
 * Si vos polices sont enregistrées sous d'autres noms, ne changez que ce fichier.
 */
export const fonts = {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radius = {
    button: 16,
    pill: 13,
    logoTile: 30, // pour une tuile de 108 px
    sheet: 34,
} as const;



import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBase } from '@/components/Glow';
import { GradientFill } from '@/components/GradientFill';
import { Pill } from '@/components/Pill';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';
import { colors, fonts } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

const PILLS = ['Consultez', 'Interrogez', 'Vérifiez'];

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
const insets = useSafeAreaInsets();
const progress = useRef(new Animated.Value(0)).current;
const fade = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        const anim = Animated.parallel([
            Animated.timing(fade, { toValue: 1, duration: 450, useNativeDriver: true }),
            Animated.timing(progress, { toValue: 1, duration: 2200, useNativeDriver: false }),
        ]);
        anim.start(({ finished }) => {
            if (finished) navigation.replace('Onboarding');
        });
        return () => anim.stop();
    }, [fade, navigation, progress]);

    const progressWidth = progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" />

            {/* Zone centrale : halo + logo + SJDoc + sous-titre + 3 pastilles */}
            <View style={styles.hero}>
                <GlowBase diameter={260} />
                <Animated.View style={[styles.heroContent, { opacity: fade }]}>
                    <SJDocLogo size={108} />

                    <Text style={styles.title}>
                        SJ<Text style={{ color: colors.primary }}>Doc</Text>
                    </Text>
                    <Text style={styles.subtitle}>Assistant IA de vos espaces documentaires</Text>

                    <View style={styles.pills}>
                        {PILLS.map((label) => (
                            <Pill key={label} label={label} />
                        ))}
                    </View>
                </Animated.View>
            </View>

            {/* Bas : barre de progression (marges 36) + texte */}
            <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 20) + 8 }]}>
                <View style={styles.track}>
                    <Animated.View style={[styles.fillWrap, { width: progressWidth }]}>
                        <GradientFill horizontal />
                    </Animated.View>
                </View>
                <Text style={styles.loading}>Chargement de votre espace...</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
screen: { flex: 1, backgroundColor: colors.bg },
hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
heroContent: { alignItems: 'center' },
title: {
marginTop: 15,
fontFamily: fonts.extrabold,
fontSize: 32,
lineHeight: 38,
color: colors.ink,
},
subtitle: {
marginTop: 3,
fontFamily: fonts.regular,
fontSize: 13,
lineHeight: 18,
color: colors.gray,
textAlign: 'center',
},
pills: { marginTop: 18, flexDirection: 'row', gap: 8 },
footer: { paddingHorizontal: 36, alignItems: 'center' },
track: {
width: '100%',
height: 5,
borderRadius: 2.5,
backgroundColor: colors.borderStrong,
overflow: 'hidden',
},
fillWrap: { height: '100%', borderRadius: 2.5, overflow: 'hidden', backgroundColor: colors.primary },
loading: {
marginTop: 9,
fontFamily: fonts.regular,
fontSize: 11,
lineHeight: 14,
color: colors.gray,
},
});

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
Animated,
FlatList,
NativeScrollEvent,
NativeSyntheticEvent,
StatusBar,
StyleSheet,
Text,
TouchableOpacity,
useWindowDimensions,
View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GlowBase } from '@/components/Glow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';
import { colors, fonts } from '@/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

interface Slide {
id: string;
badge: string;
title: string;
description: string;
}

const SLIDES: Slide[] = [
{
id: '1',
badge: 'Tous vos espaces réunis',
title: 'Tous vos documents\nau même endroit.',
description: 'Consultez vos cours et procédures\ndepuis vos espaces autorisés.',
},
{
id: '2',
badge: 'Recherche hybride IA',
title: 'Posez vos questions\nen langage naturel.',
description: "L'assistant analyse vos PDF et répond\navec des passages sourcés.",
},
{
id: '3',
badge: 'Chaque réponse cite ses sources',
title: 'Accès direct aux preuves\ndans le texte.',
description: "Cliquez sur n'importe quel lien de document\ndans la réponse pour ouvrir la page exacte.",
},
];

const AnimatedFlatList = Animated.createAnimatedComponent(FlatList) as unknown as typeof FlatList;

export const OnboardingScreen: React.FC<Props> = ({ navigation }) => {
const insets = useSafeAreaInsets();
const { width } = useWindowDimensions();
const listRef = useRef<FlatList<Slide>>(null);

    const [index, setIndex] = useState(0);
    const indexRef = useRef(0);
    const isLast = index === SLIDES.length - 1;

    // Position de défilement : pilote les points et les textes en continu.
    const scrollX = useRef(new Animated.Value(0)).current;
    // Animations déclenchées au changement de slide (badge qui remonte, logo qui rebondit).
    const badgeAnim = useRef(new Animated.Value(1)).current;
    const logoScale = useRef(new Animated.Value(1)).current;

    // L'index bascule à mi-chemin du glissement : le badge et le bouton changent
    // pendant la transition, pas avant ni après.
    const onScroll = useMemo(
        () =>
            Animated.event([{ nativeEvent: { contentOffset: { x: scrollX } } }], {
                useNativeDriver: false,
                listener: (e: NativeSyntheticEvent<NativeScrollEvent>) => {
                    const i = Math.round(e.nativeEvent.contentOffset.x / width);
                    if (i !== indexRef.current && i >= 0 && i < SLIDES.length) {
                        indexRef.current = i;
                        setIndex(i);
                    }
                },
            }),
        [scrollX, width],
    );

    useEffect(() => {
        badgeAnim.setValue(0);
        logoScale.setValue(0.9);
        Animated.parallel([
            Animated.timing(badgeAnim, { toValue: 1, duration: 320, useNativeDriver: true }),
            Animated.spring(logoScale, { toValue: 1, friction: 4, tension: 120, useNativeDriver: true }),
        ]).start();
    }, [index, badgeAnim, logoScale]);

    const next = () => {
        if (isLast) {
            navigation.replace('Login');
            return;
        }
        listRef.current?.scrollToIndex({ index: index + 1, animated: true });
    };

    const badgeTranslateY = badgeAnim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" />

            <View style={styles.skipRow}>
                <TouchableOpacity
                    onPress={() => navigation.replace('Login')}
                    activeOpacity={0.7}
                    style={styles.skip}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Text style={styles.skipText}>Passer →</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.hero}>
                <GlowBase diameter={240} />
                <Animated.View style={{ transform: [{ scale: logoScale }] }}>
                    <SJDocLogo size={108} />
                </Animated.View>
                <View style={styles.badge}>
                    <View style={styles.dot} />
                    <Animated.Text
                        style={[styles.badgeText, { opacity: badgeAnim, transform: [{ translateY: badgeTranslateY }] }]}
                    >
                        {SLIDES[index].badge}
                    </Animated.Text>
                </View>
            </View>

            <Sheet paddingTop={27}>
                <AnimatedFlatList
                    ref={listRef}
                    data={SLIDES}
                    keyExtractor={(s: Slide) => s.id}
                    horizontal
                    pagingEnabled
                    bounces={false}
                    showsHorizontalScrollIndicator={false}
                    onScroll={onScroll}
                    scrollEventThrottle={16}
                    getItemLayout={(_: unknown, i: number) => ({ length: width, offset: width * i, index: i })}
                    style={styles.list}
                    renderItem={({ item, index: i }: { item: Slide; index: number }) => {
                        const range = [(i - 1) * width, i * width, (i + 1) * width];
                        const opacity = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [0, 1, 0],
                            extrapolate: 'clamp',
                        });
                        // Le texte glisse un peu plus vite que la page : effet de profondeur.
                        const translateX = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [width * 0.25, 0, -width * 0.25],
                            extrapolate: 'clamp',
                        });
                        return (
                            <Animated.View style={{ width, paddingHorizontal: 24, opacity, transform: [{ translateX }] }}>
                                <Text style={styles.title}>{item.title}</Text>
                                <Text style={styles.desc}>{item.description}</Text>
                            </Animated.View>
                        );
                    }}
                />

                <View style={styles.dots}>
                    {SLIDES.map((s, i) => {
                        const range = [(i - 1) * width, i * width, (i + 1) * width];
                        const dotWidth = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [7, 24, 7],
                            extrapolate: 'clamp',
                        });
                        const dotColor = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [colors.borderStrong, colors.primary, colors.borderStrong],
                            extrapolate: 'clamp',
                        });
                        return <Animated.View key={s.id} style={[styles.dotBase, { width: dotWidth, backgroundColor: dotColor }]} />;
                    })}
                </View>

                <PrimaryButton onPress={next} style={styles.cta}>
                    <Text style={styles.ctaText}>{isLast ? 'Commencer →' : 'Suivant →'}</Text>
                </PrimaryButton>
            </Sheet>
        </View>
    );
};

const styles = StyleSheet.create({
screen: { flex: 1, backgroundColor: colors.bg },

    skipRow: { alignItems: 'flex-end', paddingRight: 22 },
    skip: {
        height: 26,
        width: 68,
        borderRadius: 13,
        backgroundColor: colors.chip,
        alignItems: 'center',
        justifyContent: 'center',
    },
    skipText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.gray },

    hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    badge: {
        marginTop: 20,
        height: 32,
        paddingHorizontal: 14,
        borderRadius: 14,
        backgroundColor: colors.primaryLight,
        borderWidth: 1,
        borderColor: colors.primaryBorder,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        overflow: 'hidden',
    },
    dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.success },
    badgeText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.primaryText },

    list: { flexGrow: 0, marginHorizontal: -1 },
    title: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 25, color: colors.ink },
    desc: {
        marginTop: 8,
        fontFamily: fonts.regular,
        fontSize: 13,
        lineHeight: 19,
        color: colors.gray,
    },

    dots: { marginTop: 28, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', gap: 6 },
    dotBase: { height: 7, borderRadius: 3.5 },

    cta: { marginTop: 22, marginHorizontal: 24 },
    ctaText: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.white },
});

import React, { useState } from 'react';
import { Alert, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';
import * as Linking from 'expo-linking';
import * as SecureStore from 'expo-secure-store';
import Svg, { Path } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Pill } from '@/components/Pill';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';
import { colors, fonts, radius } from '@/theme';
import {GlowBase} from "@/components/Glow";

WebBrowser.maybeCompleteAuthSession();

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

// URL de votre backend
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.votredomaine.com';

const GoogleIcon = () => (
<Svg width={18} height={18} viewBox="0 0 24 24">
<Path
d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z"
fill="#4285F4"
/>
<Path
d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z"
fill="#34A853"
/>
<Path
d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z"
fill="#FBBC05"
/>
<Path
d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z"
fill="#EA4335"
/>
</Svg>
);

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
const insets = useSafeAreaInsets();
const [isLoading, setIsLoading] = useState(false);

    const handleBackendOAuth = async () => {
        try {
            setIsLoading(true);

            // Deep link de retour (exp://... en dev, sjdoc://auth/callback en prod)
            const redirectUrl = Linking.createURL('auth/callback');
            const authUrl = `${API_URL}/auth/google?redirect_uri=${encodeURIComponent(redirectUrl)}`;

            // ASWebAuthenticationSession (iOS) / Chrome Custom Tabs (Android)
            const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUrl);

            if (result.type === 'success' && result.url) {
                const { queryParams } = Linking.parse(result.url);

                const error = queryParams?.error as string | undefined;
                if (error) {
                    // TODO : si le backend indique « aucun espace / domaine refusé », naviguer vers l'écran 17
                    Alert.alert('Accès refusé', error);
                    return;
                }

                const token = queryParams?.token as string | undefined; // Option A
                const code = queryParams?.code as string | undefined; // Option B (recommandée)

                if (token) {
                    await SecureStore.setItemAsync('auth_token', token);
                } else if (code) {
                    const res = await fetch(`${API_URL}/auth/exchange`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ code }),
                    });
                    if (!res.ok) throw new Error('Échec de l’échange du code');
                    const data = await res.json();
                    await SecureStore.setItemAsync('auth_token', data.accessToken);
                } else {
                    Alert.alert('Erreur', 'Aucun jeton reçu depuis le serveur.');
                    return;
                }

                // TODO : 1re connexion → écran 16 « Conditions », sinon → Accueil (04)
                Alert.alert('Connexion réussie', 'Vous êtes connecté.');
            }
        } catch {
            Alert.alert('Échec de connexion', 'Impossible de contacter le serveur d’authentification.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <View style={[styles.screen, { paddingTop: insets.top }]}>
            <StatusBar barStyle="dark-content" />

            {/* Hero : halo + logo + SJDoc + pastille « Saint Jean Ingénieur » */}
            <View style={styles.hero}>
                <GlowBase diameter={240} />
                <SJDocLogo size={108} />
                <Text style={styles.title}>
                    SJ<Text style={{ color: colors.primary }}>Doc</Text>
                </Text>
                <View style={styles.school}>
                    <Pill label="Saint Jean Ingénieur" />
                </View>
            </View>

            {/* Feuille blanche */}
            <Sheet paddingTop={29} style={styles.sheet}>
                <Text style={styles.headline}>{'Vos documents, avec des\nréponses vérifiées.'}</Text>
                <Text style={styles.desc}>
                    {'Téléchargez vos cours et procédures,\net interrogez votre assistant IA sourcé.'}
                </Text>

                <PrimaryButton onPress={handleBackendOAuth} loading={isLoading} style={styles.google}>
                    <View style={styles.gBadge}>
                        <GoogleIcon />
                    </View>
                    <Text style={styles.googleText}>Se connecter avec Google</Text>
                </PrimaryButton>

                <TouchableOpacity
                    onPress={() => {
                        // TODO : navigation.navigate('PublicDocs')  (écran 15 « Visiteur »)
                    }}
                    activeOpacity={0.7}
                    style={styles.secondary}
                >
                    <Text style={styles.secondaryText}>Continuer sans compte</Text>
                </TouchableOpacity>

                <Text style={styles.legal}>
                    <Text onPress={() => { /* TODO : Conditions d'utilisation */ }}>Conditions d’utilisation</Text>
                    {'  ·  '}
                    <Text onPress={() => { /* TODO : Politique de confidentialité */ }}>Confidentialité</Text>
                </Text>
            </Sheet>
        </View>
    );
};

const styles = StyleSheet.create({
screen: { flex: 1, backgroundColor: colors.bg },

    hero: { flex: 1, alignItems: 'center', justifyContent: 'center' },
    title: {
        marginTop: 17,
        fontFamily: fonts.extrabold,
        fontSize: 30,
        lineHeight: 36,
        color: colors.ink,
    },
    school: { marginTop: 7 },

    sheet: { paddingHorizontal: 24 },
    headline: { fontFamily: fonts.extrabold, fontSize: 20, lineHeight: 25, color: colors.ink },
    desc: {
        marginTop: 8,
        fontFamily: fonts.regular,
        fontSize: 13,
        lineHeight: 19,
        color: colors.gray,
    },

    google: { marginTop: 34 },
    gBadge: {
        width: 28,
        height: 28,
        borderRadius: 9,
        backgroundColor: colors.white,
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 14,
    },
    googleText: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.white },

    secondary: {
        marginTop: 12,
        height: 48,
        borderRadius: radius.button,
        backgroundColor: colors.white,
        borderWidth: 1,
        borderColor: colors.borderStrong,
        alignItems: 'center',
        justifyContent: 'center',
    },
    secondaryText: { fontFamily: fonts.bold, fontSize: 14, color: colors.ink },

    legal: {
        marginTop: 10,
        textAlign: 'center',
        fontFamily: fonts.semibold,
        fontSize: 10.5,
        lineHeight: 14,
        color: colors.primaryText,
    },
});

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '@/screen/SplashScreen';
import { OnboardingScreen } from '@/screen/OnboardingScreen';
import { LoginScreen } from '@/screen/LoginScreen';
import { colors } from '@/theme';

export type RootStackParamList = {
Splash: undefined;
Onboarding: undefined;
Login: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => (
<Stack.Navigator
initialRouteName="Splash"
screenOptions={{
headerShown: false,
animation: 'fade',
contentStyle: { backgroundColor: colors.bg }, // évite tout flash blanc entre écrans
}}
>
<Stack.Screen name="Splash" component={SplashScreen} />
<Stack.Screen name="Onboarding" component={OnboardingScreen} />
<Stack.Screen name="Login" component={LoginScreen} />
</Stack.Navigator>
);

import React from 'react';
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Line, LinearGradient, Path, Stop } from 'react-native-svg';
import {
CIRCUIT_PATHS,
CIRCUIT_RINGS,
LOGO_GRADIENT,
LOGO_RATIO,
LOGO_VIEWBOX,
MESH_LINES,
NODES,
} from './logoMark';

interface SJDocLogoProps {
/** Côté de la tuile (108 dans la maquette) */
size?: number;
style?: StyleProp<ViewStyle>;
/** Par défaut : logo vectoriel de la maquette. Sinon : `source={require('../../assets/logo.png')}` */
source?: ImageSourcePropType;
}

// Maquette : le cerveau mesure 66 px dans une tuile de 108 px.
const MARK_RATIO = 66 / 108;
const GRADIENT_ID = 'sjdocLogoMark';

const SJDocLogoBase: React.FC<SJDocLogoProps> = ({ size = 108, style, source }) => {
const markWidth = size * MARK_RATIO;
const markHeight = markWidth * LOGO_RATIO;
const stroke = `url(#${GRADIENT_ID})`;

    return (
        <View
            className="items-center justify-center bg-sj-primary-light"
            style={[
                {
                    width: size,
                    height: size,
                    borderRadius: (30 / 108) * size,
                    borderWidth: 1,
                    borderColor: 'rgba(44,135,240,0.25)',
                },
                style,
            ]}
        >
            {source ? (
                <Image
                    source={source}
                    style={{ width: markWidth / (700 / 1024), height: markWidth / (700 / 1024) }}
                    resizeMode="contain"
                />
            ) : (
                <Svg width={markWidth} height={markHeight} viewBox={LOGO_VIEWBOX}>
                    <Defs>
                        <LinearGradient
                            id={GRADIENT_ID}
                            gradientUnits="userSpaceOnUse"
                            x1={LOGO_GRADIENT.x1}
                            y1={0}
                            x2={LOGO_GRADIENT.x2}
                            y2={0}
                        >
                            {LOGO_GRADIENT.stops.map((s) => (
                                <Stop key={s.offset} offset={s.offset} stopColor={s.color} />
                            ))}
                        </LinearGradient>
                    </Defs>

                    <G strokeLinecap="round" strokeLinejoin="round" fill="none">
                        {MESH_LINES.map(([x1, y1, x2, y2], i) => (
                            <Line key={`l${i}`} x1={x1} y1={y1} x2={x2} y2={y2} stroke={stroke} strokeWidth={7} />
                        ))}
                        {CIRCUIT_PATHS.map((d, i) => (
                            <Path key={`p${i}`} d={d} stroke={stroke} strokeWidth={8} />
                        ))}
                        {CIRCUIT_RINGS.map(([cx, cy], i) => (
                            <Circle key={`r${i}`} cx={cx} cy={cy} r={11} stroke={stroke} strokeWidth={6} />
                        ))}
                    </G>

                    {NODES.map(([cx, cy, r], i) => (
                        <Circle key={`n${i}`} cx={cx} cy={cy} r={r} fill={stroke} />
                    ))}
                </Svg>
            )}
        </View>
    );
};
export const SJDocLogo = React.memo(SJDocLogoBase);

import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '@/theme';

interface Props {
children: React.ReactNode;
paddingTop?: number;
style?: StyleProp<ViewStyle>;
className?: string;
}

/** Feuille blanche du bas : coins supérieurs 34, bordure 1 px #E4EDF5 (maquette). */
export const Sheet: React.FC<Props> = ({ children, paddingTop = 28, style, className }) => {
const insets = useSafeAreaInsets();
return (
<View
className={className}
style={[styles.sheet, { paddingTop, paddingBottom: Math.max(insets.bottom, 24) }, style]}
>
{children}
</View>
);
};

const styles = StyleSheet.create({
sheet: {
backgroundColor: colors.surface,
borderTopLeftRadius: radius.sheet,
borderTopRightRadius: radius.sheet,
borderWidth: 1,
borderBottomWidth: 0,
borderColor: colors.border,
},
});



import React from 'react';
import { StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius } from '@/theme';

interface Props {
children: React.ReactNode;
paddingTop?: number;
style?: StyleProp<ViewStyle>;
className?: string;
}

/** Feuille blanche du bas : coins supérieurs 34, bordure 1 px #E4EDF5 (maquette). */
export const Sheet: React.FC<Props> = ({ children, paddingTop = 28, style, className }) => {
const insets = useSafeAreaInsets();
return (
<View
className={className}
style={[styles.sheet, { paddingTop, paddingBottom: Math.max(insets.bottom, 24) }, style]}
>
{children}
</View>
);
};

const styles = StyleSheet.create({
sheet: {
backgroundColor: colors.surface,
borderTopLeftRadius: radius.sheet,
borderTopRightRadius: radius.sheet,
borderWidth: 1,
borderBottomWidth: 0,
borderColor: colors.border,
},
});

import React from 'react';
import { ActivityIndicator, StyleProp, StyleSheet, TouchableOpacity, View, ViewStyle } from 'react-native';
import { colors, radius } from '@/theme';
import { GradientFill } from './GradientFill';

interface Props {
    onPress: () => void;
    children: React.ReactNode;
    loading?: boolean;
    disabled?: boolean;
    style?: StyleProp<ViewStyle>;
}

/**
 * Bouton principal : dégradé diagonal, hauteur 52, rayon 16 (maquette).
 * TouchableOpacity (style en tableau) au lieu de Pressable avec `style={({pressed}) => …}` :
 * avec NativeWind, le style « fonction » de Pressable peut être ignoré, ce qui rendait le bouton invisible.
 */
export const PrimaryButton: React.FC<Props> = ({ onPress, children, loading, disabled, style }) => (
    <TouchableOpacity
        onPress={onPress}
        disabled={disabled || loading}
        activeOpacity={0.85}
        style={[styles.wrap, (disabled || loading) && styles.dim, style]}
    >
        <GradientFill />
        <View style={styles.content}>{loading ? <ActivityIndicator color="#FFFFFF" /> : children}</View>
    </TouchableOpacity>
);

const styles = StyleSheet.create({
    wrap: {
        height: 52,
        borderRadius: radius.button,
        overflow: 'hidden',
        backgroundColor: colors.primary, // secours si le dégradé ne se dessine pas
    },
    dim: { opacity: 0.8 },
    content: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
});
import React from 'react';
import { Text, View } from 'react-native';

/** Pastille : h 26, rayon 13. Le contour translucide est en CSS (rgba) : `/35` n'existe pas dans l'échelle d'opacité Tailwind. */
export const Pill: React.FC<{ label: string }> = ({ label }) => (
<View
className="h-[26px] items-center justify-center rounded-full bg-sj-primary-light px-4"
style={{ borderWidth: 1, borderColor: 'rgba(44,135,240,0.35)' }}
>
<Text className="font-jakarta-semibold text-[11px] text-sj-primary-text">{label}</Text>
</View>
);

// Géométrie EXACTE du logo de la maquette (viewBox d'origine 1024×1024, contenu centré sur 520,505).
// Fichier généré à partir de sjdoc-interfaces-v6.svg, ne pas modifier à la main.

export const LOGO_VIEWBOX = '170 175 700 660';
export const LOGO_RATIO = 660 / 700;

/** Dégradé horizontal en coordonnées utilisateur (x: 170 → 870) */
export const LOGO_GRADIENT = {
x1: 170,
x2: 870,
stops: [
{ offset: 0, color: '#00A2FF' },
{ offset: 0.55, color: '#2C87F0' },
{ offset: 1, color: '#1771CB' },
],
} as const;

/** Maillage du cerveau (trait 7) */
export const MESH_LINES: ReadonlyArray<readonly [number, number, number, number]> = [
[420, 198, 581, 207],
[420, 198, 296, 261],
[420, 198, 475, 306],
[581, 207, 475, 306],
[581, 207, 625, 350],
[581, 207, 726, 276],
[296, 261, 475, 306],
[296, 261, 222, 346],
[296, 261, 337, 388],
[475, 306, 337, 388],
[475, 306, 475, 450],
[475, 306, 625, 350],
[222, 346, 337, 388],
[222, 346, 193, 458],
[337, 388, 193, 458],
[337, 388, 475, 450],
[337, 388, 323, 528],
[193, 458, 323, 528],
[193, 458, 226, 554],
[475, 450, 323, 528],
[475, 450, 431, 592],
[475, 450, 625, 350],
[323, 528, 226, 554],
[323, 528, 348, 615],
[323, 528, 431, 592],
[625, 350, 726, 276],
[726, 276, 806, 380],
[806, 380, 846, 490],
];

/** Circuits (trait 8) */
export const CIRCUIT_PATHS: readonly string[] = [
'M720 383 L682 420 L592 420 L502 497 L502 584 L555 636 L555 722 L560 750',
'M431 592 L525 660 L527 718 L560 752 L563 804',
'M562 508 L604 466 L742 466 L800 392',
'M793 547 L652 547 L604 597 L604 768 Q604 780 593 780 Q582 780 582 768 L582 612 L560 588 L560 574 L630 506 L760 506 L786 478',
'M713 595 L668 595 L632 627 L632 683 L606 709',
'M692 653 L740 653 L805 585 L805 559',
'M846 490 L830 512 L812 538',
'M348 615 L447 651 L497 637',
];

/** Anneaux de fin de circuit (rayon 11, trait 6) */
export const CIRCUIT_RINGS: ReadonlyArray<readonly [number, number]> = [
[727, 376],
[553, 517],
[794, 472],
[805, 547],
[725, 595],
[680, 653],
[563, 816],
];

/** Noeuds pleins [cx, cy, r] */
export const NODES: ReadonlyArray<readonly [number, number, number]> = [
[420, 198, 20],
[581, 207, 23],
[296, 261, 14],
[475, 306, 22],
[222, 346, 19],
[337, 388, 22],
[193, 458, 23],
[475, 450, 23],
[323, 528, 20],
[226, 554, 15],
[348, 615, 14],
[431, 592, 16],
[625, 350, 20],
[726, 276, 19],
[806, 380, 20],
[846, 490, 20],
];

import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme';

/** Dégradé #2C87F0 → #1771CB qui remplit son parent (diagonale ; `horizontal` pour la barre du Splash). */
const GradientFillBase: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => (
<Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
<Defs>
<LinearGradient id="sjdocPrimary" x1="0" y1="0" x2="1" y2={horizontal ? '0' : '1'}>
<Stop offset="0" stopColor={colors.primary} />
<Stop offset="1" stopColor={colors.primaryDark} />
</LinearGradient>
</Defs>
<Rect width="100%" height="100%" fill="url(#sjdocPrimary)" />
</Svg>
);

export const GradientFill = React.memo(GradientFillBase);


import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/** Halo radial de la maquette (#2C87F0, opacité 0.22 → 0). CSS pour le plein-parent, Tailwind pour le centrage. */
export const GlowBase: React.FC<{ diameter?: number }>  = ({ diameter = 240 }) => (
<View pointerEvents="none" style={StyleSheet.absoluteFill} className="items-center justify-center">
<Svg width={diameter} height={diameter} viewBox="0 0 100 100">
<Defs>
<RadialGradient id="sjdocGlow" cx="50%" cy="50%" r="50%">
<Stop offset="0" stopColor="#2C87F0" stopOpacity={0.22} />
<Stop offset="1" stopColor="#2C87F0" stopOpacity={0} />
</RadialGradient>
</Defs>
<Circle cx="50" cy="50" r="50" fill="url(#sjdocGlow)" />
</Svg>
</View>
);
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
useFonts,
PlusJakartaSans_400Regular,
PlusJakartaSans_500Medium,
PlusJakartaSans_600SemiBold,
PlusJakartaSans_700Bold,
PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import { AppNavigator } from '@/navigation/AppNavigator';

export default function Index() {
const [fontsLoaded] = useFonts({
PlusJakartaSans_400Regular,
PlusJakartaSans_500Medium,
PlusJakartaSans_600SemiBold,
PlusJakartaSans_700Bold,
PlusJakartaSans_800ExtraBold,
});

if (!fontsLoaded) {
return null;
}

return (
<SafeAreaProvider>
<NavigationContainer>
<AppNavigator />
</NavigationContainer>
</SafeAreaProvider>
);
}