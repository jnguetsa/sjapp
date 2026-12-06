import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GradientFill } from '@/components/GradientFill';
import { DownloadIcon, GoogleIcon, SearchIcon } from '@/components/Icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Visitor'>;

interface PublicDoc {
  id: string;
  title: string;
  meta: string;
}

// TODO : remplacer par GET `${API_URL}/public/documents` (documents sans compte)
const PUBLIC_DOCS: PublicDoc[] = [
  { id: '1', title: 'Règlement intérieur 2026', meta: 'Public • 1,8 Mo • 12/11' },
  { id: '2', title: 'Emploi du temps S1', meta: 'Public • 0,6 Mo • 03/11' },
  { id: '3', title: 'Calendrier académique', meta: 'Public • 0,4 Mo • 01/09' },
  { id: '4', title: 'Présentation de l’école', meta: 'Public • 3,2 Mo • 15/08' },
  { id: '5', title: 'Frais de scolarité', meta: 'Public • 0,3 Mo • 15/08' },
];

/** Écran 15 : documents publics, sans compte. */
export const VisitorScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');

  const { signIn, isLoading } = useGoogleAuth({
    onSuccess: () => navigation.replace('Terms'), // TODO : Accueil si les conditions sont déjà acceptées
    onNoSpace: () => navigation.replace('NoSpace'),
  });

  const docs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? PUBLIC_DOCS.filter((d) => d.title.toLowerCase().includes(q)) : PUBLIC_DOCS;
  }, [query]);

  const onDownload = (doc: PublicDoc) => {
    // TODO : télécharger / ouvrir le PDF (expo-file-system + expo-sharing, ou Linking.openURL)
    Alert.alert(doc.title, 'Téléchargement à brancher.');
  };

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête dégradé : coins bas 26 ; hauteur = zone système + 98 (142 dans la maquette) */}
      <View
        className="overflow-hidden rounded-b-[26px] bg-sj-primary px-[18px]"
        style={{ paddingTop: insets.top + 3, paddingBottom: 18 }}
      >
        <GradientFill />
        <View className="h-[24px] flex-row items-center justify-between">
          <Text className="font-jakarta-extrabold text-[17px] text-white">Documents publics</Text>
          <View
            className="h-[24px] w-[96px] items-center justify-center rounded-full"
            style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
          >
            <Text className="font-jakarta-bold text-[10.5px] text-white">Sans compte</Text>
          </View>
        </View>

        <View className="mt-[13px] h-[40px] flex-row items-center rounded-[14px] bg-white px-[8px]">
          <SearchIcon size={16} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher un titre..."
            placeholderTextColor="#647482"
            returnKeyType="search"
            autoCorrect={false}
            className="ml-[10px] flex-1 font-jakarta text-[12px] text-sj-ink"
            style={{ paddingVertical: 0 }}
          />
        </View>
      </View>

      {/* Contenu défilant (la maquette tient sur 745, mais les petits écrans ont besoin du défilement) */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: Math.max(insets.bottom, 16) + 8 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View className="mt-[16px] flex-row items-center justify-between">
          <Text className="font-jakarta-extrabold text-[13.5px] leading-[18px] text-sj-ink">Saint Jean Ingénieur</Text>
          <Text className="font-jakarta-bold text-[11.5px] leading-[16px] text-sj-gray">
            {docs.length} {docs.length > 1 ? 'documents' : 'document'}
          </Text>
        </View>

        {docs.map((doc, i) => (
          <View
            key={doc.id}
            className={`h-[62px] flex-row items-center rounded-[16px] border border-sj-border bg-white px-[12px] ${
              i === 0 ? 'mt-[10px]' : 'mt-[8px]'
            }`}
          >
            <View className="h-[40px] w-[38px] items-center justify-center rounded-[11px] bg-sj-primary-light">
              <Text className="font-jakarta-extrabold text-[10.5px] text-sj-primary">PDF</Text>
            </View>
            <View className="ml-[11px] flex-1">
              <Text numberOfLines={1} className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">
                {doc.title}
              </Text>
              <Text className="mt-[3px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">{doc.meta}</Text>
            </View>
            <TouchableOpacity
              onPress={() => onDownload(doc)}
              activeOpacity={0.7}
              accessibilityLabel={`Télécharger ${doc.title}`}
              className="ml-[8px] h-[32px] w-[40px] items-center justify-center rounded-[11px] bg-sj-primary-light"
            >
              <DownloadIcon size={17} />
            </TouchableOpacity>
          </View>
        ))}

        {docs.length === 0 ? (
          <Text className="mt-[24px] text-center font-jakarta text-[12px] text-sj-gray">Aucun document trouvé.</Text>
        ) : null}

        {/* Carte sombre « Assistant IA » : 314 de large, rayon 20, fond nuit #071522 */}
        <View className="mt-[28px] rounded-[20px] bg-[#071522] p-[14px]">
          <View
            className="h-[20px] w-[96px] items-center justify-center rounded-full"
            style={{ backgroundColor: 'rgba(44,135,240,0.35)' }}
          >
            <Text className="font-jakarta-bold text-[9.5px] text-[#C6E1FF]">ASSISTANT IA</Text>
          </View>
          <Text className="mt-[13px] font-jakarta-bold text-[13.5px] leading-[18px] text-white">
            Réservé aux comptes de l’école
          </Text>
          <Text className="mt-[3px] font-jakarta text-[11px] leading-[15px] text-[#98C8FF]">
            Connectez-vous pour poser vos questions.
          </Text>
          <View className="mt-[12px]">
            <PrimaryButton compact onPress={signIn} loading={isLoading}>
              <View className="mr-[10px] h-[24px] w-[24px] items-center justify-center rounded-[8px] bg-white">
                <GoogleIcon size={16} />
              </View>
              <Text className="font-jakarta-bold text-[13.5px] text-white">Se connecter avec Google</Text>
            </PrimaryButton>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};
