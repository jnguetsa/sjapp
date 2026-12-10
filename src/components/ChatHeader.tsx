import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GradientFill } from './GradientFill';
import { ArrowLeftIcon, ChevronDownIcon, ClockIcon, DotsIcon, SearchIcon } from './Icons';

interface Props {
  subtitle: string;
  /** Conversation commencée : recherche + menu à la place de l'historique */
  inConversation: boolean;
  /** Hors ligne : en-tête sans avatar, « Questions en attente » en ambre et pastille « Mode Hors ligne » */
  offline?: boolean;
  onBack: () => void;
  onScope: () => void;
  onHistory: () => void;
  onSearch: () => void;
  onMore: () => void;
}

const glass = { backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' };

const HeaderButton: React.FC<{ onPress: () => void; label: string; children: React.ReactNode }> = ({ onPress, label, children }) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.7}
    accessibilityLabel={label}
    className="h-[34px] w-[34px] items-center justify-center rounded-[11px]"
    style={glass}
  >
    {children}
  </TouchableOpacity>
);

/** En-tête du chat : dégradé, coins bas 24, bouton retour 34, avatar « IA » 38, titre 14,5. */
export const ChatHeader: React.FC<Props> = ({ subtitle, inConversation, offline, onBack, onScope, onHistory, onSearch, onMore }) => {
  const insets = useSafeAreaInsets();

  if (offline) {
    return (
      <View className="overflow-hidden bg-sj-primary px-[16px]" style={{ paddingTop: insets.top + 7, paddingBottom: 15 }}>
        <GradientFill />
        <View className="h-[34px] flex-row items-center">
          <TouchableOpacity
            onPress={onBack}
            activeOpacity={0.7}
            accessibilityLabel="Retour"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="ml-[5px] mr-[11px]"
          >
            <ArrowLeftIcon size={18} />
          </TouchableOpacity>
          <View className="flex-1">
            <Text numberOfLines={1} className="font-jakarta-bold text-[14.5px] leading-[18px] text-white">
              SJDoc Assistant
            </Text>
            <View className="flex-row items-center">
              <View className="h-[6px] w-[6px] rounded-full bg-[#FCD34D]" />
              <Text className="ml-[5px] font-jakarta text-[10.5px] leading-[14px] text-[#FCD34D]">Questions en attente</Text>
            </View>
          </View>
          <View className="ml-[10px] h-[24px] min-w-[98px] items-center justify-center rounded-full bg-[#FEF3C7] px-[10px]">
            <Text className="font-jakarta-bold text-[10px] text-[#B45309]">Mode Hors ligne</Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View
      className="overflow-hidden rounded-b-[24px] bg-sj-primary px-[16px]"
      style={{ paddingTop: insets.top + 2, paddingBottom: 22 }}
    >
      <GradientFill />
      <View className="flex-row items-center">
        <HeaderButton onPress={onBack} label="Retour">
          <ArrowLeftIcon size={18} />
        </HeaderButton>

        <View
          className="ml-[10px] h-[38px] w-[38px] items-center justify-center rounded-[13px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.45)' }}
        >
          <Text className="font-jakarta-extrabold text-[10px] text-white">IA</Text>
          <View
            className="absolute bottom-[-4px] right-[-4px] h-[12px] w-[12px] rounded-full bg-[#6EE7B7]"
            style={{ borderWidth: 2, borderColor: '#2C87F0' }}
          />
        </View>

        <TouchableOpacity onPress={onScope} activeOpacity={0.7} className="ml-[10px] flex-1" accessibilityLabel="Changer le périmètre">
          <Text numberOfLines={1} className="font-jakarta-bold text-[14.5px] leading-[18px] text-white">
            SJDoc Assistant
          </Text>
          <View className="flex-row items-center">
            <Text numberOfLines={1} className="font-jakarta text-[10.5px] leading-[14px]" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {subtitle}
            </Text>
            {inConversation ? (
              <View className="ml-[4px]">
                <ChevronDownIcon size={10} color="rgba(255,255,255,0.88)" />
              </View>
            ) : null}
          </View>
        </TouchableOpacity>

        <View className="flex-row" style={{ gap: 6 }}>
          {inConversation ? (
            <>
              <HeaderButton onPress={onSearch} label="Rechercher dans la conversation">
                <SearchIcon size={17} color="#FFFFFF" />
              </HeaderButton>
              <HeaderButton onPress={onMore} label="Plus d’actions">
                <DotsIcon size={20} color="#FFFFFF" />
              </HeaderButton>
            </>
          ) : (
            <HeaderButton onPress={onHistory} label="Historique">
              <ClockIcon size={17} />
            </HeaderButton>
          )}
        </View>
      </View>
    </View>
  );
};
