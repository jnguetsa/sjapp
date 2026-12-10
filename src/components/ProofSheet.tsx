import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { BottomSheet } from './BottomSheet';
import { ChevronRightThinIcon, CloseIcon, SearchIcon } from './Icons';
import type { ProofItem } from '@/types/viewer';

interface Props {
  visible: boolean;
  proofs: ProofItem[];
  current: number;
  onClose: () => void;
  onSelect: (index: number) => void;
  onSearchInPdf: () => void;
}

/** Overlay 05 : « Preuves citées dans le chat (n) ». Feuille de 350 de haut. */
export const ProofSheet: React.FC<Props> = ({ visible, proofs, current, onClose, onSelect, onSearchInPdf }) => (
  <BottomSheet visible={visible} onClose={onClose} minHeight={350}>
    <View className="mt-[16px] flex-row px-[20px]">
      <View className="flex-1">
        <Text className="font-jakarta-extrabold text-[15px] leading-[20px] text-sj-ink">
          {`Preuves citées dans le chat (${proofs.length})`}
        </Text>
        <Text className="font-jakarta text-[11px] leading-[15px] text-sj-gray">
          Cliquez pour sauter directement à la page
        </Text>
      </View>
      <TouchableOpacity
        onPress={onClose}
        activeOpacity={0.7}
        accessibilityLabel="Fermer"
        className="ml-[10px] h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-sj-bg"
      >
        <CloseIcon size={12} />
      </TouchableOpacity>
    </View>

    <View className="mx-[20px] mt-[14px] h-[1px] bg-sj-bg" />

    <View className="mt-[13px] px-[20px]">
      {proofs.map((p, i) => {
        const active = i === current;
        return (
          <TouchableOpacity
            key={p.id}
            onPress={() => onSelect(i)}
            activeOpacity={0.7}
            className={`h-[54px] flex-row items-center rounded-[14px] px-[10px] ${active ? 'bg-sj-primary-light' : ''}`}
          >
            <View
              className={`h-[34px] w-[34px] items-center justify-center rounded-[11px] ${
                active ? 'bg-sj-primary' : 'bg-sj-bg'
              }`}
            >
              <Text className={`font-jakarta-extrabold text-[13px] ${active ? 'text-white' : 'text-sj-primary-text'}`}>
                {i + 1}
              </Text>
            </View>
            <View className="ml-[10px] flex-1">
              <Text
                numberOfLines={1}
                className={`text-[12.5px] leading-[16px] ${
                  active ? 'font-jakarta-bold text-sj-primary-text' : 'font-jakarta-semibold text-sj-ink'
                }`}
              >
                {p.label}
              </Text>
              <Text
                numberOfLines={1}
                className={`text-[10.5px] leading-[14px] ${active ? 'text-sj-primary-text' : 'text-sj-gray'} font-jakarta`}
              >
                {`${p.doc} • Page ${p.page}`}
              </Text>
            </View>
            {active ? (
              <Text className="font-jakarta-bold text-[11px] text-sj-primary-text">Actuel</Text>
            ) : (
              <ChevronRightThinIcon size={14} />
            )}
          </TouchableOpacity>
        );
      })}
    </View>

    <View className="mx-[20px] mt-[10px] h-[1px] bg-sj-bg" />

    <TouchableOpacity
      onPress={onSearchInPdf}
      activeOpacity={0.7}
      className="mx-[20px] mt-[4px] h-[54px] flex-row items-center px-[10px]"
    >
      <View className="h-[34px] w-[34px] items-center justify-center rounded-[11px] bg-sj-bg">
        <SearchIcon size={17} color="#1468C4" />
      </View>
      <Text className="ml-[10px] font-jakarta-semibold text-[13px] text-sj-ink">Rechercher un mot dans ce PDF</Text>
    </TouchableOpacity>
  </BottomSheet>
);
