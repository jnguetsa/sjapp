import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CheckIcon } from './Icons';
import { FlagEN, FlagFR } from './Flags';

export type Language = 'fr' | 'en';

interface Props {
  visible: boolean;
  value: Language;
  /** Distance entre le haut de l'écran et le haut du menu (sous la ligne « Langue ») */
  top: number;
  onClose: () => void;
  onSelect: (lang: Language) => void;
}

const OPTIONS: { key: Language; label: string; Flag: React.FC }[] = [
  { key: 'fr', label: 'Français', Flag: FlagFR },
  { key: 'en', label: 'English', Flag: FlagEN },
];

/** Overlay 07 : menu de langue, 220 de large, rayon 18, aligné à droite de la ligne « Langue ». */
export const LanguageMenu: React.FC<Props> = ({ visible, value, top, onClose, onSelect }) => (
  <Modal transparent visible={visible} animationType="fade" statusBarTranslucent onRequestClose={onClose}>
    <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
    <View pointerEvents="box-none" style={{ position: 'absolute', right: 18, top }}>
      <View className="w-[220px] rounded-[18px] border border-sj-border bg-white pb-[12px] pt-[14px]">
        <Text className="px-[16px] font-jakarta-extrabold text-[10px] leading-[13px] text-sj-gray">LANGUE (I18N)</Text>

        <View className="mt-[10px] px-[8px]">
          {OPTIONS.map(({ key, label, Flag }) => {
            const active = key === value;
            return (
              <TouchableOpacity
                key={key}
                onPress={() => {
                  onSelect(key);
                  onClose();
                }}
                activeOpacity={0.7}
                className={`h-[36px] flex-row items-center rounded-[11px] px-[10px] ${active ? 'bg-sj-primary-light' : ''}`}
              >
                <Flag />
                <Text
                  className={`ml-[8px] flex-1 text-[12.5px] ${
                    active ? 'font-jakarta-bold text-sj-primary-text' : 'font-jakarta-semibold text-sj-ink'
                  }`}
                >
                  {label}
                </Text>
                {active ? <CheckIcon size={14} color="#1468C4" /> : null}
              </TouchableOpacity>
            );
          })}
        </View>

        <View className="mx-[14px] mt-[4px] h-[1px] bg-sj-bg" />
        <Text className="mt-[10px] px-[16px] font-jakarta text-[10px] leading-[13px] text-sj-gray">
          Appliqué à l’app et aux réponses IA.
        </Text>
      </View>
    </View>
  </Modal>
);
