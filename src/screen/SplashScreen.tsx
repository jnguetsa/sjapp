import React, { useEffect, useRef } from 'react';
import { Animated, StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Glow } from '@/components/Glow';
import { GradientFill } from '@/components/GradientFill';
import { Pill } from '@/components/Pill';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';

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
        <View className="flex-1 bg-sj-bg" style={{ paddingTop: insets.top }}>
            <StatusBar barStyle="dark-content" />

            <View className="flex-1 items-center justify-center">
                <Glow diameter={260} />
                {/* CSS : valeur animée (opacité) */}
                <Animated.View style={{ opacity: fade, alignItems: 'center' }}>
                    <SJDocLogo size={108} />
                    <Text className="mt-[15px] font-jakarta-extrabold text-[32px] leading-[38px] text-sj-ink">
                        SJ<Text className="text-sj-primary">Doc</Text>
                    </Text>
                    <Text className="mt-[3px] text-center font-jakarta text-[13px] leading-[18px] text-sj-gray">
                        Assistant IA de vos espaces documentaires
                    </Text>
                    <View className="mt-[18px] flex-row gap-[8px]">
                        {PILLS.map((label) => (
                            <Pill key={label} label={label} />
                        ))}
                    </View>
                </Animated.View>
            </View>

            <View className="items-center px-[36px]" style={{ paddingBottom: Math.max(insets.bottom, 20) + 8 }}>
                <View className="h-[5px] w-full overflow-hidden rounded-full bg-sj-border-strong">
                    {/* CSS : largeur animée */}
                    <Animated.View
                        style={{
                            width: progressWidth,
                            height: '100%',
                            borderRadius: 3,
                            overflow: 'hidden',
                            backgroundColor: '#2C87F0',
                        }}
                    >
                        <GradientFill horizontal />
                    </Animated.View>
                </View>
                <Text className="mt-[9px] font-jakarta text-[11px] leading-[14px] text-sj-gray">
                    Chargement de votre espace...
                </Text>
            </View>
        </View>
    );
};