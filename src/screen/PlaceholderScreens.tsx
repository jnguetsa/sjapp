import React from 'react';
import { StatusBar, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const ComingSoon: React.FC<{ title: string; note: string }> = ({ title, note }) => {
  const insets = useSafeAreaInsets();
  return (
    <View className="flex-1 items-center justify-center bg-sj-bg px-[32px]" style={{ paddingTop: insets.top }}>
      <StatusBar barStyle="dark-content" />
      <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-sj-ink">{title}</Text>
      <Text className="mt-[6px] text-center font-jakarta text-[13px] leading-[19px] text-sj-gray">{note}</Text>
    </View>
  );
};

/** Écrans provisoires : à remplacer au fur et à mesure (05, 06/07, 09). */
export const DocumentsScreen = () => <ComingSoon title="Mes documents" note="Écran 05 : à venir." />;
export const ChatScreen = () => <ComingSoon title="Chat IA" note="Écrans 06 et 07 : à venir." />;
export const ProfileScreen = () => <ComingSoon title="Profil" note="Écran 09 : à venir." />;
