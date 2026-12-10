import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, RefreshControl, ScrollView, Share, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { DocumentActionsSheet } from '@/components/DocumentActionsSheet';
import { CheckIcon, DotsIcon, DownloadIcon } from '@/components/Icons';
import { SearchHeader } from '@/components/SearchHeader';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import type { MainTabParamList } from '@/navigation/MainTabs';
import { useDocuments } from '@/hooks/useDocuments';
import { recordOpened } from '@/services/documents';
import type { DocItem } from '@/types/document';
import { viewerParamsForDoc } from '@/types/viewer';

type Props = BottomTabScreenProps<MainTabParamList, 'Documents'>;

type FilterKey = 'all' | 'pdf' | 'img' | 'downloaded';

/** Écran 05 : Mes Documents (recherche, filtres, liste, menu « ⋯ »). */
export const DocumentsScreen: React.FC<Props> = ({ navigation }) => {
  const root = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');
  const { docs: all, loading, error, fromCache, progress, reload, download } = useDocuments();
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<DocItem | null>(null);
  const [sheetVisible, setSheetVisible] = useState(false);

  const downloadedCount = all.filter((d) => d.available).length;

  const docs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter((d) => {
      if (filter === 'pdf' && d.type !== 'pdf') return false;
      if (filter === 'img' && d.type !== 'img') return false;
      if (filter === 'downloaded' && !d.available) return false;
      return q ? d.title.toLowerCase().includes(q) : true;
    });
  }, [all, query, filter]);

  const chips: { key: FilterKey; label: string }[] = [
    { key: 'all', label: `Tous (${all.length})` },
    { key: 'pdf', label: 'PDF' },
    { key: 'img', label: 'Images' },
    { key: 'downloaded', label: 'Téléchargés' },
  ];

  const openMenu = (doc: DocItem) => {
    setSelected(doc);
    setSheetVisible(true);
  };
  const closeMenu = () => setSheetVisible(false);

  const openViewer = (doc: DocItem) => {
    recordOpened(doc.id);
    root.navigate('Viewer', viewerParamsForDoc(doc));
  };
  const onRefresh = async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  };

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      <SearchHeader
        title="Mes Documents"
        badge={`${downloadedCount} ${downloadedCount > 1 ? 'téléchargés' : 'téléchargé'}`}
        placeholder="Rechercher un titre ou un mot-clé..."
        value={query}
        onChangeText={setQuery}
      />

      {/* Filtres : 28 de haut, écart 7 */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ flexGrow: 0, marginTop: 14 }}
        contentContainerStyle={{ paddingHorizontal: 18, gap: 7 }}
        keyboardShouldPersistTaps="handled"
      >
        {chips.map((c) => {
          const active = filter === c.key;
          return (
            <TouchableOpacity
              key={c.key}
              onPress={() => setFilter(c.key)}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              className={`h-[28px] items-center justify-center rounded-full px-[12px] ${
                active ? 'bg-sj-primary' : 'border border-sj-border bg-white'
              }`}
            >
              <Text className={`font-jakarta-bold text-[11.5px] ${active ? 'text-white' : 'text-sj-gray'}`}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <FlatList
        data={docs}
        keyExtractor={(d) => d.id}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16 }}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View className="h-[10px]" />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#2C87F0" colors={['#2C87F0']} />}
        ListHeaderComponent={
          fromCache ? (
            <Text className="mb-[10px] text-center font-jakarta-semibold text-[10.5px] text-[#B45309]">
              Hors ligne : liste enregistrée sur le téléphone
            </Text>
          ) : null
        }
        ListEmptyComponent={
          loading ? (
            <View className="mt-[32px] items-center">
              <ActivityIndicator color="#2C87F0" />
            </View>
          ) : error ? (
            <View className="mt-[24px] items-center">
              <Text className="text-center font-jakarta text-[12px] text-sj-gray">{error}</Text>
              <TouchableOpacity onPress={onRefresh} activeOpacity={0.7} className="mt-[10px]">
                <Text className="font-jakarta-bold text-[12px] text-sj-primary">Réessayer</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <Text className="mt-[24px] text-center font-jakarta text-[12px] text-sj-gray">Aucun document trouvé.</Text>
          )
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() => openViewer(item)}
            activeOpacity={0.8}
            className="h-[62px] flex-row items-center rounded-[16px] border border-sj-border bg-white pl-[12px]"
          >
            <View className="h-[40px] w-[38px] items-center justify-center rounded-[11px] bg-sj-primary-light">
              <Text className="font-jakarta-extrabold text-[10.5px] text-sj-primary">
                {item.type === 'pdf' ? 'PDF' : 'IMG'}
              </Text>
            </View>

            <View className="ml-[11px] flex-1">
              <Text numberOfLines={1} className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">
                {item.title}
              </Text>
              <Text numberOfLines={1} className="mt-[3px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">
                {item.meta}
              </Text>
            </View>

            {item.available ? (
              <View className="ml-[8px] h-[24px] w-[54px] flex-row items-center justify-center rounded-[10px] bg-[#ECFDF5]">
                <CheckIcon size={10} />
                <Text className="ml-[3px] font-jakarta-bold text-[10px] text-[#059669]">Dispo</Text>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => download(item)}
                disabled={progress[item.id] !== undefined}
                activeOpacity={0.7}
                accessibilityLabel={`Télécharger ${item.title}`}
                className="ml-[8px] h-[32px] w-[40px] items-center justify-center rounded-[11px] bg-sj-primary-light"
              >
                {progress[item.id] !== undefined ? <ActivityIndicator size="small" color="#2C87F0" /> : <DownloadIcon size={17} />}
              </TouchableOpacity>
            )}

            {/* « ⋯ » : zone tactile pleine hauteur, glyphe centré à 12 px du bord comme la maquette */}
            <TouchableOpacity
              onPress={() => openMenu(item)}
              activeOpacity={0.6}
              accessibilityLabel={`Options de ${item.title}`}
              className="ml-[3px] h-[62px] w-[24px] items-center justify-center"
            >
              <DotsIcon size={18} />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <DocumentActionsSheet
        doc={selected}
        visible={sheetVisible}
        onClose={closeMenu}
        onAsk={() => {
          closeMenu();
          // TODO : ouvrir le chat limité à ce document (écran 06/07, périmètre = doc.id)
          navigation.navigate('Chat');
        }}
        onOpen={(doc) => {
          closeMenu();
          openViewer(doc);
        }}
        onDownload={(doc) => {
          closeMenu();
          if (!doc.available) download(doc);
          else Alert.alert(doc.title, 'Déjà téléchargé sur ce téléphone.');
        }}
        onShare={async (doc) => {
          closeMenu();
          try {
            // TODO : vrai lien profond une fois le schéma d'URL de l'app défini
            await Share.share({ message: `${doc.title}\nsjdoc://documents/${doc.id}` });
          } catch {
            // partage annulé : rien à faire
          }
        }}
      />
    </View>
  );
};
