import React from 'react';
import { StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as SecureStore from 'expo-secure-store';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Glow } from '@/components/Glow';
import { FolderXIcon } from '@/components/Icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'NoSpace'>;

/** Écran 17 : compte sans espace attribué (même écran pour « domaine refusé »). */
export const NoSpaceScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();

  const signOut = async () => {
    try {
      await SecureStore.deleteItemAsync('auth_token');
    } catch {
      // non bloquant
    }
    navigation.replace('Login');
  };

  return (
    <View className="flex-1 bg-sj-bg" style={{ paddingTop: insets.top }}>
      <StatusBar barStyle="dark-content" />

      {/* Hero : halo + tuile 108 (dossier barré) + pastille ambre « Accès non configuré » (158 × 32) */}
      <View className="flex-1 items-center justify-center">
        <Glow diameter={240} />
        <View
          className="h-[108px] w-[108px] items-center justify-center rounded-[30px] bg-sj-primary-light"
          style={{ borderWidth: 1, borderColor: 'rgba(44,135,240,0.25)' }}
        >
          <FolderXIcon size={48} />
        </View>
        <View className="mt-[20px] h-[32px] min-w-[158px] flex-row items-center justify-center gap-[8px] rounded-[14px] bg-[#FEF3C7] px-[14px]">
          <View className="h-[7px] w-[7px] rounded-full bg-[#F59E0B]" />
          <Text className="font-jakarta-semibold text-[11.5px] text-[#B45309]">Accès non configuré</Text>
        </View>
      </View>

      {/* Feuille : 304 de haut comme l'onboarding ; 53 px sous le dernier bouton */}
      <Sheet
        paddingTop={27}
        className="min-h-[304px] px-[24px]"
        style={{ paddingBottom: Math.max(insets.bottom, 24) + 19 }}
      >
        <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-sj-ink">Aucun espace attribué</Text>
        <Text className="mt-[7px] font-jakarta text-[13px] leading-[19px] text-sj-gray">
          {'Votre compte n’est rattaché à aucun espace.\nContactez l’administrateur de votre école.'}
        </Text>

        <View className="mt-[44px]">
          <PrimaryButton onPress={() => navigation.navigate('Visitor')}>
            <Text className="font-jakarta-bold text-[14.5px] text-white">Voir les documents publics</Text>
          </PrimaryButton>
        </View>

        <TouchableOpacity
          onPress={signOut}
          activeOpacity={0.7}
          className="mt-[12px] h-[48px] items-center justify-center rounded-[16px] border border-sj-border-strong bg-white"
        >
          <Text className="font-jakarta-bold text-[14px] text-[#E11D48]">Se déconnecter</Text>
        </TouchableOpacity>
      </Sheet>
    </View>
  );
};
