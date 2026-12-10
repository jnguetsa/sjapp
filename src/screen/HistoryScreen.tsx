import React, { useState } from 'react';
import { Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GradientFill } from '@/components/GradientFill';
import { ArrowLeftIcon, MessageSquareIcon, PlusIcon, SearchIcon, StarIcon } from '@/components/Icons';
import type { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'History'>;

interface Conversation {
  id: string;
  title: string;
  preview: string;
  meta: string;
  group: 'today' | 'week';
  saved: boolean;
}

// TODO : remplacer par GET /conversations (+ cache local SQLite pour le hors ligne)
const INITIAL: Conversation[] = [
  { id: 'c1', title: 'Comment fonctionne le RAG ?', preview: 'Recherche hybride, sources vérifiées…', meta: '09:12 • 3 docs liés', group: 'today', saved: true },
  { id: 'c2', title: 'Validation du stage L4 ?', preview: 'Rapport + soutenance, voir Guide_Scolarité…', meta: '08:30 • 2 docs liés', group: 'today', saved: false },
  { id: 'c3', title: 'Rentabilité nette (Finance)', preview: 'Formule appliquée aux données du cours…', meta: 'Hier • 1 doc lié', group: 'week', saved: false },
  { id: 'c4', title: 'Résume le chapitre 3 de Finance', preview: 'Trois idées clés et leurs pages sources…', meta: 'Lun. • 2 docs liés', group: 'week', saved: true },
  { id: 'c5', title: 'Accès à l’armoire réseau (AR)', preview: 'Marqueur B-12, étapes de sécurité…', meta: 'Lun. • 1 doc lié', group: 'week', saved: false },
  { id: 'c6', title: 'Frais de scolarité 2026 ?', preview: 'Échéances et modalités de paiement…', meta: 'Dim. • 1 doc lié', group: 'week', saved: true },
];

const GROUPS: { key: Conversation['group']; label: string }[] = [
  { key: 'today', label: 'AUJOURD’HUI' },
  { key: 'week', label: 'CETTE SEMAINE' },
];

/** Écran 12 : historique des conversations (onglets Conversations / Sauvegardées). */
export const HistoryScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [items, setItems] = useState(INITIAL);
  const [tab, setTab] = useState<'all' | 'saved'>('all');

  const savedCount = items.filter((c) => c.saved).length;
  const visible = tab === 'all' ? items : items.filter((c) => c.saved);

  const toggleSaved = (id: string) => setItems((all) => all.map((c) => (c.id === id ? { ...c, saved: !c.saved } : c)));

  const openConversation = (_c: Conversation) =>
    // TODO : charger les messages de cette conversation dans le chat
    navigation.navigate('Main', { screen: 'Chat' });

  const startNew = () => navigation.navigate('Main', { screen: 'Chat', params: { newChat: Date.now() } });

  const bottomPad = Math.max(insets.bottom - 1, 16);

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête : retour, titre 16/800, sous-titre 10,5, bouton recherche 34 ; hauteur = zone système + 62 */}
      <View
        className="overflow-hidden rounded-b-[24px] bg-sj-primary px-[18px]"
        style={{ paddingTop: insets.top + 4, paddingBottom: 24 }}
      >
        <GradientFill />
        <View className="h-[34px] flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Retour"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="ml-[3px] mr-[9px]"
          >
            <ArrowLeftIcon size={18} />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="font-jakarta-extrabold text-[16px] leading-[20px] text-white">Historique</Text>
            <Text className="font-jakarta text-[10.5px] leading-[14px]" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {`${items.length} conversations • ✓ Synchronisé`}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => Alert.alert('Recherche', 'Recherche dans l’historique : à brancher.')}
            activeOpacity={0.7}
            accessibilityLabel="Rechercher"
            className="h-[34px] w-[34px] items-center justify-center rounded-[11px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
          >
            <SearchIcon size={17} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Onglets segmentés : 314 × 40, fond #E5EEF6, segment actif blanc 32 de haut */}
      <View className="mx-[18px] mt-[14px] h-[40px] flex-row rounded-[14px] p-[4px]" style={{ backgroundColor: '#E5EEF6' }}>
        {[
          { key: 'all' as const, label: 'Conversations', count: items.length },
          { key: 'saved' as const, label: 'Sauvegardées', count: savedCount },
        ].map((t) => {
          const active = tab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              onPress={() => setTab(t.key)}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              className={`h-[32px] flex-1 flex-row items-center justify-center rounded-[11px] ${
                active ? 'border border-sj-border-strong bg-white' : ''
              }`}
            >
              <Text className={`font-jakarta-bold text-[11.5px] ${active ? 'text-sj-primary' : 'text-sj-gray'}`}>{t.label}</Text>
              <View
                className={`ml-[6px] h-[16px] min-w-[26px] items-center justify-center rounded-full px-[6px] ${
                  active ? 'bg-sj-primary-light' : 'bg-sj-border-strong'
                }`}
              >
                <Text className={`font-jakarta-extrabold text-[10px] ${active ? 'text-sj-primary' : 'text-sj-gray'}`}>{t.count}</Text>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 20, paddingBottom: 96 + bottomPad }}
        showsVerticalScrollIndicator={false}
      >
        {visible.length === 0 ? (
          <Text className="mt-[24px] text-center font-jakarta text-[12px] text-sj-gray">Aucune conversation sauvegardée.</Text>
        ) : null}

        {GROUPS.map((g) => {
          const rows = visible.filter((c) => c.group === g.key);
          if (rows.length === 0) return null;
          return (
            <View key={g.key} className="mt-[12px]">
              <View className="flex-row items-center justify-between px-[2px]">
                <Text className="font-jakarta-extrabold text-[10.5px] leading-[14px] text-sj-gray" style={{ letterSpacing: 0.6 }}>
                  {g.label}
                </Text>
                <Text className="font-jakarta-bold text-[10.5px] leading-[14px] text-[#A9B8C6]">{rows.length}</Text>
              </View>

              {rows.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => openConversation(c)}
                  activeOpacity={0.8}
                  className="mt-[8px] h-[84px] flex-row rounded-[18px] border border-sj-border bg-white px-[14px] pt-[14px]"
                >
                  <View className="h-[40px] w-[40px] items-center justify-center rounded-[13px] bg-sj-primary-light">
                    <MessageSquareIcon size={22} />
                  </View>
                  <View className="ml-[12px] flex-1 pr-[26px] pt-[4px]">
                    <Text numberOfLines={1} className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">
                      {c.title}
                    </Text>
                    <Text numberOfLines={1} className="mt-[1px] font-jakarta text-[10.5px] leading-[16px] text-sj-gray">
                      {c.preview}
                    </Text>
                    <Text className="mt-[11px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">{c.meta}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleSaved(c.id)}
                    activeOpacity={0.6}
                    accessibilityLabel={c.saved ? 'Retirer des sauvegardées' : 'Sauvegarder'}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    className="absolute right-[10px] top-[14px]"
                  >
                    <StarIcon size={20} filled={c.saved} />
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </View>
          );
        })}
      </ScrollView>

      {/* Fondu + bouton « Nouvelle conversation » : 314 × 50, rayon 17, dégradé */}
      <View pointerEvents="box-none" className="absolute bottom-0 left-0 right-0">
        <Svg width="100%" height={56} preserveAspectRatio="none" pointerEvents="none">
          <Defs>
            <LinearGradient id="histFade" x1="0" y1="0" x2="0" y2="1">
              <Stop offset="0" stopColor="#F3F7FB" stopOpacity={0} />
              <Stop offset="1" stopColor="#F3F7FB" stopOpacity={1} />
            </LinearGradient>
          </Defs>
          <Rect width="100%" height="56" fill="url(#histFade)" />
        </Svg>
        <View className="bg-sj-bg px-[18px] pt-[14px]" style={{ paddingBottom: bottomPad }}>
          <TouchableOpacity
            onPress={startNew}
            activeOpacity={0.85}
            className="h-[50px] flex-row items-center justify-center"
            style={{ borderRadius: 17, overflow: 'hidden', backgroundColor: '#2C87F0' }}
          >
            <GradientFill />
            <PlusIcon size={24} />
            <Text className="ml-[10px] font-jakarta-bold text-[14px] text-white">Nouvelle conversation</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
