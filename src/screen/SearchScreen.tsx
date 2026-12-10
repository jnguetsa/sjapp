import React, { useMemo, useState } from 'react';
import { ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Line } from 'react-native-svg';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GradientFill } from '@/components/GradientFill';
import { ArrowLeftIcon, ArrowUpRightIcon, ChevronRight, CloseIcon, SearchIcon } from '@/components/Icons';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import { SCOPES } from '@/types/chat';

type Props = NativeStackScreenProps<RootStackParamList, 'Search'>;

interface Passage {
  id: string;
  doc: string;
  space: string;
  page: number;
  excerpt: string;
}

/**
 * MOCK : corpus de démonstration.
 * TODO : remplacer par l'appel à la recherche hybride du backend (lexicale + vectorielle),
 * par exemple GET `${API_URL}/search?q=…&scope=…` → { passages: Passage[], documents: … }.
 */
const PASSAGES: Passage[] = [
  { id: 'p1', doc: 'All about RAG.pdf', space: 'L4 ISI', page: 12, excerpt: 'Le moteur privilégie une indexation\nhybride combinant lexical et vecteurs...' },
  { id: 'p2', doc: 'Cahier_Charges.pdf', space: 'Cycle ingénieur', page: 4, excerpt: 'Les passages pertinents sont récupérés\nvia recherche hybride avant génération...' },
  { id: 'p3', doc: 'Guide_SQLite.pdf', space: 'Public', page: 7, excerpt: 'SQLite conserve en local les passages\nindexés pour une lecture hors ligne...' },
];

const searchMock = (q: string): Passage[] => {
  const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  const score = (p: Passage) => terms.filter((t) => (p.excerpt + p.doc).toLowerCase().includes(t)).length;
  // Recherche hybride simulée : classement lexical, les passages proches sémantiquement restent listés
  return [...PASSAGES].sort((a, b) => score(b) - score(a));
};

const Dashed: React.FC = () => (
  <Svg height={1} width="100%">
    <Line x1={0} y1={0.5} x2="100%" y2={0.5} stroke="#DCE7F2" strokeWidth={1} strokeDasharray="3 3" />
  </Svg>
);

type Tab = 'passages' | 'documents';

/** Écran 11 : recherche hybride (Passages / Documents) dans le corpus. */
export const SearchScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState(route.params?.initialQuery ?? '');
  const [tab, setTab] = useState<Tab>('passages');
  const [scopeIdx, setScopeIdx] = useState(0);
  const scope = SCOPES[scopeIdx];

  const passages = useMemo(() => searchMock(query), [query]);
  const documents = useMemo(() => {
    const seen = new Map<string, Passage>();
    passages.forEach((p) => seen.has(p.doc) || seen.set(p.doc, p));
    return [...seen.values()];
  }, [passages]);

  const openPassage = (p: Passage) =>
    navigation.navigate('Viewer', {
      title: p.doc,
      space: p.space,
      page: p.page,
      totalPages: 24, // TODO : nombre de pages réel
      downloaded: true, // TODO : état de téléchargement réel
    });

  const chips: { key: Tab; label: string }[] = [
    { key: 'passages', label: `Passages (${passages.length})` },
    { key: 'documents', label: `Documents (${documents.length})` },
  ];

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête : retour, titre 16/800, pastille de périmètre 112 × 24, champ 40 ; hauteur = zone système + 98 */}
      <View
        className="overflow-hidden rounded-b-[26px] bg-sj-primary px-[18px]"
        style={{ paddingTop: insets.top + 4, paddingBottom: 18 }}
      >
        <GradientFill />
        <View className="h-[24px] flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Retour"
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            className="ml-[3px] mr-[9px]"
          >
            <ArrowLeftIcon size={18} />
          </TouchableOpacity>
          <Text numberOfLines={1} className="flex-1 font-jakarta-extrabold text-[16px] text-white">
            Recherche Corpus
          </Text>
          <TouchableOpacity
            onPress={() => setScopeIdx((i) => (i + 1) % SCOPES.length)} // TODO : menu de périmètre complet
            activeOpacity={0.7}
            accessibilityLabel="Changer le périmètre"
            className="h-[24px] min-w-[112px] items-center justify-center rounded-full px-[12px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
          >
            <Text className="font-jakarta-bold text-[10px] text-white">{scope.short}</Text>
          </TouchableOpacity>
        </View>

        <View className="mt-[12px] h-[40px] flex-row items-center rounded-[14px] bg-white px-[8px]">
          <SearchIcon size={16} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher dans les documents..."
            placeholderTextColor="#647482"
            autoFocus={!route.params?.initialQuery}
            returnKeyType="search"
            autoCorrect={false}
            className="ml-[10px] flex-1 font-jakarta-bold text-[12.5px] text-sj-ink"
            style={{ paddingVertical: 0 }}
          />
          {query.length > 0 ? (
            <TouchableOpacity
              onPress={() => setQuery('')}
              activeOpacity={0.6}
              accessibilityLabel="Effacer"
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              className="mr-[4px]"
            >
              <CloseIcon size={12} />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {/* Onglets Passages / Documents : 28 de haut, largeur mini 96, écart 8 */}
      <View className="mt-[14px] flex-row px-[18px]" style={{ gap: 8 }}>
        {chips.map((c) => {
          const active = tab === c.key;
          return (
            <TouchableOpacity
              key={c.key}
              onPress={() => setTab(c.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className={`h-[28px] min-w-[96px] items-center justify-center rounded-full px-[12px] ${
                active ? 'bg-sj-primary' : 'border border-sj-border bg-white'
              }`}
            >
              <Text className={`font-jakarta-bold text-[11px] ${active ? 'text-white' : 'text-sj-gray'}`}>{c.label}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {query.trim().length === 0 ? (
          <Text className="mt-[24px] text-center font-jakarta text-[12px] leading-[17px] text-sj-gray">
            {'Tapez un mot-clé ou une question.\nLa recherche combine mots exacts et sens.'}
          </Text>
        ) : tab === 'passages' ? (
          passages.map((p, i) => (
            <View
              key={p.id}
              className={`rounded-[18px] border border-sj-border bg-white px-[14px] pb-[10px] pt-[12px] ${i > 0 ? 'mt-[12px]' : ''}`}
            >
              <View className="flex-row items-center justify-between">
                <Text numberOfLines={1} className="flex-1 font-jakarta-extrabold text-[11.5px] leading-[16px] text-sj-ink">
                  {p.doc}
                </Text>
                <View className="ml-[8px] h-[20px] w-[32px] items-center justify-center rounded-full bg-sj-primary-light">
                  <Text className="font-jakarta-extrabold text-[10px] text-sj-primary">{`#${i + 1}`}</Text>
                </View>
              </View>
              <Text className="mt-[8px] font-jakarta text-[11.5px] leading-[16px] text-[#2C3A47]">{`« ${p.excerpt} »`}</Text>
              <View className="mt-[12px]">
                <Dashed />
              </View>
              <View className="mt-[9px] flex-row items-center justify-between">
                <Text className="font-jakarta-bold text-[10.5px] leading-[14px] text-sj-gray">{`${p.space} • Page ${p.page}`}</Text>
                <TouchableOpacity onPress={() => openPassage(p)} activeOpacity={0.7} className="flex-row items-center">
                  <Text className="font-jakarta-bold text-[10.5px] leading-[14px] text-sj-primary">Ouvrir passage</Text>
                  <View className="ml-[3px]">
                    <ArrowUpRightIcon size={10} />
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          documents.map((p, i) => (
            <TouchableOpacity
              key={p.doc}
              onPress={() => openPassage(p)}
              activeOpacity={0.8}
              className={`h-[62px] flex-row items-center rounded-[16px] border border-sj-border bg-white px-[12px] ${i > 0 ? 'mt-[10px]' : ''}`}
            >
              <View className="h-[40px] w-[38px] items-center justify-center rounded-[11px] bg-sj-primary-light">
                <Text className="font-jakarta-extrabold text-[10.5px] text-sj-primary">PDF</Text>
              </View>
              <View className="ml-[11px] flex-1">
                <Text numberOfLines={1} className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">
                  {p.doc}
                </Text>
                <Text className="mt-[3px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">{`${p.space} • Page ${p.page}`}</Text>
              </View>
              <ChevronRight size={16} />
            </TouchableOpacity>
          ))
        )}

        {query.trim().length > 0 && (tab === 'passages' ? passages : documents).length === 0 ? (
          <Text className="mt-[24px] text-center font-jakarta text-[12px] text-sj-gray">Aucun résultat.</Text>
        ) : null}
      </ScrollView>
    </View>
  );
};
