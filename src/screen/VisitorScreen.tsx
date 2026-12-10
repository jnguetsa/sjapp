import React, { useMemo, useState } from 'react';
import { ActivityIndicator, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { CheckIcon, DownloadIcon, GoogleIcon } from '@/components/Icons';
import { PrimaryButton } from '@/components/PrimaryButton';
import { SearchHeader } from '@/components/SearchHeader';
import { useDocuments } from '@/hooks/useDocuments';
import { useGoogleAuth } from '@/hooks/useGoogleAuth';
import { routeAfterLogin } from '@/services/auth';
import { RootStackParamList } from '@/navigation/AppNavigator';

type Props = NativeStackScreenProps<RootStackParamList, 'Visitor'>;

/** Écran 15 : documents publics, sans compte. */
export const VisitorScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const { docs: all, loading, error, progress, reload, download } = useDocuments(true);

  const { signIn, isLoading } = useGoogleAuth({
    onSuccess: () => {
      routeAfterLogin().then((route) => navigation.reset({ index: 0, routes: [{ name: route }] }));
    },
    onNoSpace: () => navigation.replace('NoSpace'),
  });

  const docs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? all.filter((d) => d.title.toLowerCase().includes(q)) : all;
  }, [all, query]);

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      <SearchHeader
        title="Documents publics"
        badge="Sans compte"
        placeholder="Rechercher un titre..."
        value={query}
        onChangeText={setQuery}
      />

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
              onPress={() => download(doc)}
              disabled={doc.available || progress[doc.id] !== undefined}
              activeOpacity={0.7}
              accessibilityLabel={`Télécharger ${doc.title}`}
              className="ml-[8px] h-[32px] w-[40px] items-center justify-center rounded-[11px] bg-sj-primary-light"
            >
              {progress[doc.id] !== undefined ? (
                <ActivityIndicator size="small" color="#2C87F0" />
              ) : doc.available ? (
                <CheckIcon size={14} />
              ) : (
                <DownloadIcon size={17} />
              )}
            </TouchableOpacity>
          </View>
        ))}

        {loading ? (
          <View className="mt-[24px] items-center">
            <ActivityIndicator color="#2C87F0" />
          </View>
        ) : error ? (
          <View className="mt-[24px] items-center">
            <Text className="text-center font-jakarta text-[12px] text-sj-gray">{error}</Text>
            <TouchableOpacity onPress={reload} activeOpacity={0.7} className="mt-[10px]">
              <Text className="font-jakarta-bold text-[12px] text-sj-primary">Réessayer</Text>
            </TouchableOpacity>
          </View>
        ) : docs.length === 0 ? (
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
