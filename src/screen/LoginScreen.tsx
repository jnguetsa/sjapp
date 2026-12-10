import React from 'react';
import { Alert, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Glow } from '@/components/Glow';
import { GoogleIcon } from '@/components/Icons';
import { Pill } from '@/components/Pill';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { SJDocLogo } from '@/components/SJDocLogo';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { routeAfterLogin } from '@/services/auth';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const { signIn, isLoading } = useGoogleAuth({
    onSuccess: () => {
      routeAfterLogin().then((route) => navigation.reset({ index: 0, routes: [{ name: route }] }));
    },
    onNoSpace: () => navigation.replace('NoSpace'),
  });

  // RACCOURCIS DE TEST (développement seulement) : appui long sur « SJDoc »
  const openDevMenu = () =>
    Alert.alert('Raccourcis (dev)', 'Aller à…', [
      { text: 'Conditions', onPress: () => navigation.replace('Terms') },
      { text: 'Aucun espace', onPress: () => navigation.replace('NoSpace') },
      { text: 'Accueil', onPress: () => navigation.replace('Main') },
    ], { cancelable: true });

  return (
    <View className="flex-1 bg-sj-bg" style={{ paddingTop: insets.top }}>
      <StatusBar barStyle="dark-content" />

      <View className="flex-1 items-center justify-center">
        <Glow diameter={240} />
        <SJDocLogo size={108} />
        <Text
          onLongPress={__DEV__ ? openDevMenu : undefined}
          className="mt-[17px] font-jakarta-extrabold text-[30px] leading-[36px] text-sj-ink"
        >
          SJ<Text className="text-sj-primary">Doc</Text>
        </Text>
        <View className="mt-[7px]">
          <Pill label="Saint Jean Ingénieur" minWidth={144} />
        </View>
      </View>

      {/* min-h-[324px] = hauteur de la feuille dans la maquette → texte à la même hauteur partout */}
      <Sheet paddingTop={29} className="min-h-[324px] px-[24px]">
        <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-sj-ink">
          {'Vos documents, avec des\nréponses vérifiées.'}
        </Text>
        <Text className="mt-[8px] font-jakarta text-[13px] leading-[19px] text-sj-gray">
          {'Téléchargez vos cours et procédures,\net interrogez votre assistant IA sourcé.'}
        </Text>

        <View className="mt-[34px]">
          <PrimaryButton onPress={signIn} loading={isLoading}>
            <View className="mr-[14px] h-[28px] w-[28px] items-center justify-center rounded-[9px] bg-white">
              <GoogleIcon size={18} />
            </View>
            <Text className="font-jakarta-bold text-[14.5px] text-white">Se connecter avec Google</Text>
          </PrimaryButton>
        </View>

        <TouchableOpacity
          onPress={() => navigation.navigate('Visitor')}
          activeOpacity={0.7}
          className="mt-[12px] h-[48px] items-center justify-center rounded-[16px] border border-sj-border-strong bg-white"
        >
          <Text className="font-jakarta-bold text-[14px] text-sj-ink">Continuer sans compte</Text>
        </TouchableOpacity>

        <Text className="mt-[10px] text-center font-jakarta-semibold text-[10.5px] leading-[14px] text-sj-primary-text">
          <Text onPress={() => {}}>Conditions d’utilisation</Text>
          {'  ·  '}
          <Text onPress={() => {}}>Confidentialité</Text>
        </Text>
      </Sheet>
    </View>
  );
};
