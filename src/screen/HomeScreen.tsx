import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ArrowRight } from '@/components/ArrowRight';
import { GradientFill } from '@/components/GradientFill';
import { BellIcon, CheckIcon, ChevronRight, DownloadIcon, SearchIcon } from '@/components/Icons';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import type { MainTabParamList } from '@/navigation/MainTabs';
import { useDocuments } from '@/hooks/useDocuments';
import { getRecents, recordOpened } from '@/services/documents';
import { firstName, useCurrentUser } from '@/services/user';
import type { DocItem } from '@/types/document';
import { viewerParamsForDoc } from '@/types/viewer';

type Props = BottomTabScreenProps<MainTabParamList, 'Home'>;

/** Écran 04 : Accueil « bento ». */
export const HomeScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const root = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useCurrentUser();
  const { docs, progress, download } = useDocuments();
  const [recentIds, setRecentIds] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      getRecents().then(setRecentIds);
    }, []),
  );

  // Consultés récemment : derniers ouverts ; à défaut, les premiers documents de la liste
  const recent = useMemo(() => {
    const opened = recentIds.map((id) => docs.find((d) => d.id === id)).filter((d): d is DocItem => !!d);
    return (opened.length > 0 ? opened : docs).slice(0, 3);
  }, [recentIds, docs]);
  const downloadedCount = docs.filter((d) => d.available).length;

  const openDoc = (doc: DocItem) => {
    recordOpened(doc.id);
    root.navigate('Viewer', viewerParamsForDoc(doc));
  };

  const goChat = () => navigation.navigate('Chat');
  const goDocuments = () => navigation.navigate('Documents');
  const todo = (what: string) => Alert.alert(what, 'À brancher.');

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête dégradé : coins bas 26 ; hauteur = zone système + 126 (170 dans la maquette) */}
      <View
        className="overflow-hidden rounded-b-[26px] bg-sj-primary px-[18px]"
        style={{ paddingTop: insets.top + 5, paddingBottom: 22 }}
      >
        <GradientFill />

        <View className="flex-row items-center justify-between">
          <View>
            <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-white">
              Bonjour, {firstName(user)}
            </Text>
            <View className="mt-[2px] flex-row items-center">
              <View className="h-[7px] w-[7px] rounded-full bg-[#6EE7B7]" />
              <Text
                className="ml-[6px] font-jakarta text-[11.5px] leading-[16px]"
                style={{ color: 'rgba(255,255,255,0.9)' }}
              >
                {user.school} • En ligne
              </Text>
            </View>
          </View>

          <TouchableOpacity
            onPress={() => todo('Notifications')}
            activeOpacity={0.7}
            accessibilityLabel="Notifications"
            className="h-[38px] w-[38px] items-center justify-center rounded-[13px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
          >
            <BellIcon size={19} />
            <View
              className="absolute right-[3px] top-[2px] h-[13px] w-[13px] rounded-full bg-[#F43F5E]"
              style={{ borderWidth: 2, borderColor: '#2C87F0' }}
            />
          </TouchableOpacity>
        </View>

        {/* Fausse barre : ouvre la recherche hybride (écran 11) */}
        <TouchableOpacity
          onPress={() => root.navigate('Search')}
          activeOpacity={0.9}
          className="mt-[14px] h-[42px] flex-row items-center rounded-[14px] bg-white px-[9px]"
        >
          <SearchIcon size={16} />
          <Text className="ml-[9px] font-jakarta-medium text-[12.5px] text-sj-gray">
            Rechercher un document ou sujet...
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Bento : carte sombre 174 × 122 + deux cartes 56 de haut, écart 10 */}
        <View className="flex-row gap-[10px]">
          <TouchableOpacity
            onPress={goChat}
            activeOpacity={0.85}
            className="h-[122px] w-[174px] justify-between rounded-[20px] bg-[#071522] p-[14px]"
          >
            <View>
              <View
                className="h-[20px] w-[90px] items-center justify-center rounded-full"
                style={{ backgroundColor: 'rgba(44,135,240,0.35)' }}
              >
                <Text className="font-jakarta-bold text-[9.5px] text-[#C6E1FF]">ASSISTANT RAG</Text>
              </View>
              <Text className="mt-[17px] font-jakarta-bold text-[13.5px] leading-[18px] text-white">
                {'Poser une question\nà vos sources'}
              </Text>
            </View>
            <View className="flex-row items-center">
              <Text className="font-jakarta-semibold text-[11px] leading-[15px] text-[#98C8FF]">Démarrer un chat</Text>
              <View className="ml-[4px]">
                <ArrowRight size={11} color="#98C8FF" />
              </View>
            </View>
          </TouchableOpacity>

          <View className="flex-1 gap-[10px]">
            <TouchableOpacity
              onPress={goDocuments}
              activeOpacity={0.8}
              className="h-[56px] flex-row items-center justify-between rounded-[16px] border border-sj-border bg-white px-[14px]"
            >
              <View>
                <Text className="font-jakarta-extrabold text-[16px] leading-[20px] text-sj-primary">{docs.length}</Text>
                <Text className="mt-[2px] font-jakarta-semibold text-[10.5px] leading-[14px] text-sj-gray">Documents</Text>
              </View>
              <ChevronRight size={16} />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => todo('Téléchargés')}
              activeOpacity={0.8}
              className="h-[56px] flex-row items-center justify-between rounded-[16px] border border-sj-border bg-white px-[14px]"
            >
              <View>
                <Text className="font-jakarta-extrabold text-[16px] leading-[20px] text-sj-primary">
                  {downloadedCount}
                </Text>
                <Text className="mt-[2px] font-jakarta-semibold text-[10.5px] leading-[14px] text-sj-gray">Téléchargés</Text>
              </View>
              <CheckIcon size={14} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Consultés récemment */}
        <View className="mt-[18px] flex-row items-center justify-between">
          <Text className="font-jakarta-extrabold text-[13.5px] leading-[18px] text-sj-ink">Consultés récemment</Text>
          <TouchableOpacity onPress={goDocuments} activeOpacity={0.7} className="flex-row items-center">
            <Text className="font-jakarta-bold text-[11.5px] leading-[16px] text-sj-primary">Tout voir</Text>
            <ChevronRight size={12} />
          </TouchableOpacity>
        </View>

        {recent.map((doc) => (
          <TouchableOpacity
            key={doc.id}
            onPress={() => openDoc(doc)}
            activeOpacity={0.8}
            className="mt-[10px] h-[62px] flex-row items-center rounded-[16px] border border-sj-border bg-white px-[12px]"
          >
            <View className="h-[40px] w-[38px] items-center justify-center rounded-[11px] bg-sj-primary-light">
              <Text className="font-jakarta-extrabold text-[10.5px] text-sj-primary">PDF</Text>
            </View>
            <View className="ml-[11px] flex-1">
              <Text numberOfLines={1} className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">
                {doc.title}
              </Text>
              <Text numberOfLines={1} className="mt-[3px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">
                {doc.meta}
              </Text>
            </View>

            {doc.available ? (
              <View className="ml-[8px] h-[24px] w-[54px] flex-row items-center justify-center rounded-[10px] bg-[#ECFDF5]">
                <CheckIcon size={10} />
                <Text className="ml-[3px] font-jakarta-bold text-[10px] text-[#059669]">Dispo</Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => download(doc)}
                disabled={progress[doc.id] !== undefined}
                activeOpacity={0.7}
                accessibilityLabel={`Télécharger ${doc.title}`}
                className="ml-[8px] h-[32px] w-[40px] items-center justify-center rounded-[11px] bg-sj-primary-light"
              >
                {progress[doc.id] !== undefined ? <ActivityIndicator size="small" color="#2C87F0" /> : <DownloadIcon size={17} />}
              </TouchableOpacity>
            )}
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};
