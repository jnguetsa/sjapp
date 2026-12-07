import React from 'react';
import { Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientFill } from './GradientFill';
import { SearchIcon } from './Icons';

interface Props {
  title: string;
  /** Pastille de droite (« 3 téléchargés », « Sans compte »…) */
  badge: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
}

/**
 * En-tête dégradé commun à « Mes Documents » et « Documents publics » :
 * titre 17/800, pastille 24 de haut, barre de recherche 40, coins bas 26.
 * Hauteur = zone système + 98 (142 dans la maquette).
 */
export const SearchHeader: React.FC<Props> = ({ title, badge, placeholder, value, onChangeText }) => {
  const insets = useSafeAreaInsets();
  return (
    <View
      className="overflow-hidden rounded-b-[26px] bg-sj-primary px-[18px]"
      style={{ paddingTop: insets.top + 3, paddingBottom: 18 }}
    >
      <GradientFill />
      <View className="h-[24px] flex-row items-center justify-between">
        <Text className="font-jakarta-extrabold text-[17px] text-white">{title}</Text>
        <View
          className="h-[24px] min-w-[96px] items-center justify-center rounded-full px-[12px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
        >
          <Text className="font-jakarta-bold text-[10.5px] text-white">{badge}</Text>
        </View>
      </View>

      <View className="mt-[13px] h-[40px] flex-row items-center rounded-[14px] bg-white px-[8px]">
        <SearchIcon size={16} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#647482"
          returnKeyType="search"
          autoCorrect={false}
          className="ml-[10px] flex-1 font-jakarta text-[12px] text-sj-ink"
          style={{ paddingVertical: 0 }}
        />
      </View>
    </View>
  );
};
