import React from 'react';
import { Text, View } from 'react-native';

/** Bandeau ambre sous l'en-tête hors ligne : 32 de haut, « Pas de connexion » / « Envoi auto ». */
export const OfflineBanner: React.FC = () => (
  <View className="h-[32px] flex-row items-center justify-between bg-[#FEF3C7] px-[16px]">
    <Text className="font-jakarta-bold text-[11px] text-[#92400E]">Pas de connexion</Text>
    <Text className="font-jakarta-bold text-[11px] text-[#92400E]">Envoi auto</Text>
  </View>
);
