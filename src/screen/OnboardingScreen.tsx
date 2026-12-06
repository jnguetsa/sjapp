import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
    Animated,
    FlatList,
    NativeScrollEvent,
    NativeSyntheticEvent,
    StatusBar,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Glow } from '@/components/Glow';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';
import {ArrowRight} from "@/components/ArrowRigth";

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

    const scrollX = useRef(new Animated.Value(0)).current;
    const badgeAnim = useRef(new Animated.Value(1)).current;
    const logoScale = useRef(new Animated.Value(1)).current;

    // L'index bascule à mi-chemin du glissement (badge + bouton changent pendant la transition).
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
        <View className="flex-1 bg-sj-bg" style={{ paddingTop: insets.top }}>
            <StatusBar barStyle="dark-content" />

            <View className="items-end pr-[22px]">
                <TouchableOpacity
                    onPress={() => navigation.replace('Login')}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    className="h-[26px] w-[68px] flex-row items-center justify-center gap-[3px] rounded-full bg-sj-chip"
                >
                    <Text className="font-jakarta-semibold text-[11.5px] text-sj-gray">Passer</Text>
                    <ArrowRight size={11} color="#647482" />
                </TouchableOpacity>
            </View>

            <View className="flex-1 items-center justify-center">
                <Glow diameter={240} />
                {/* CSS : valeur animée */}
                <Animated.View style={{ transform: [{ scale: logoScale }] }}>
                    <SJDocLogo size={108} />
                </Animated.View>
                <View
                    className="mt-[20px] h-[32px] flex-row items-center gap-[8px] overflow-hidden rounded-[14px] bg-sj-primary-light px-[14px]"
                    style={{ borderWidth: 1, borderColor: 'rgba(44,135,240,0.35)' }}
                >
                    <View className="h-[7px] w-[7px] rounded-full bg-sj-success" />
                    {/* CSS : texte animé (opacité + translation) */}
                    <Animated.Text
                        style={{
                            fontFamily: 'PlusJakartaSans_600SemiBold',
                            fontSize: 11.5,
                            color: '#1468C4',
                            opacity: badgeAnim,
                            transform: [{ translateY: badgeTranslateY }],
                        }}
                    >
                        {SLIDES[index].badge}
                    </Animated.Text>
                </View>
            </View>

            {/* Feuille ancrée en bas, hauteur minimale = maquette (304) → texte à la même hauteur partout */}
            <Sheet paddingTop={27} className="min-h-[304px]">
                {/*
          CSS : hauteur fixe de la liste = titre (2 × 25) + 8 + description (2 × 19) = 96,
          pour que rien ne bouge selon le contenu ; largeur de page calculée à l'exécution.
        */}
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
                    style={{ flexGrow: 0, height: 96, marginHorizontal: -1 }}
                    renderItem={({ item, index: i }: { item: Slide; index: number }) => {
                        const range = [(i - 1) * width, i * width, (i + 1) * width];
                        const opacity = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [0, 1, 0],
                            extrapolate: 'clamp',
                        });
                        const translateX = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [width * 0.25, 0, -width * 0.25],
                            extrapolate: 'clamp',
                        });
                        return (
                            <Animated.View style={{ width, paddingHorizontal: 24, opacity, transform: [{ translateX }] }}>
                                <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-sj-ink">
                                    {item.title}
                                </Text>
                                <Text className="mt-[8px] font-jakarta text-[13px] leading-[19px] text-sj-gray">
                                    {item.description}
                                </Text>
                            </Animated.View>
                        );
                    }}
                />

                <View className="mt-[28px] flex-row items-center gap-[6px] px-[24px]">
                    {SLIDES.map((s, i) => {
                        const range = [(i - 1) * width, i * width, (i + 1) * width];
                        const dotWidth = scrollX.interpolate({
                            inputRange: range,
                            outputRange: [7, 24, 7],
                            extrapolate: 'clamp',
                        });
                        const dotColor = scrollX.interpolate({
                            inputRange: range,
                            outputRange: ['#DCE6F0', '#2C87F0', '#DCE6F0'],
                            extrapolate: 'clamp',
                        });
                        // CSS : largeur et couleur animées
                        return (
                            <Animated.View
                                key={s.id}
                                style={{ height: 7, borderRadius: 3.5, width: dotWidth, backgroundColor: dotColor }}
                            />
                        );
                    })}
                </View>

                <View className="mx-[24px] mt-[22px]">
                    <PrimaryButton onPress={next}>
                        <Text className="font-jakarta-bold text-[14.5px] text-white">
                            {isLast ? 'Commencer' : 'Suivant'}
                        </Text>
                        <View className="ml-[6px]">
                            <ArrowRight size={16} />
                        </View>
                    </PrimaryButton>
                </View>
            </Sheet>
        </View>
    );
};