import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, Share, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import Pdf from 'react-native-pdf';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { GradientFill } from '@/components/GradientFill';
import {
  ArrowLeftIcon,
  ArrowUpRightIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightThinIcon,
  CornerUpLeftIcon,
  DocsIcon,
} from '@/components/Icons';
import { ProofSheet } from '@/components/ProofSheet';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import { downloadDocument, localUriIfExists } from '@/services/documents';

type Props = NativeStackScreenProps<RootStackParamList, 'Viewer'>;

/**
 * Page de démonstration (texte factice + lignes grises) : affichée seulement quand aucun document
 * réel n'est associé (`docId` absent), par exemple avec EXPO_PUBLIC_USE_MOCK=1.
 */
const SAMPLE = {
  heading: '3.2 Pipeline de Récupération RAG',
  p1: 'Les systèmes documentaires traditionnels\npeinent à répondre avec précision aux\nquestions formulées en langage naturel.',
  p2: 'Lors d’une question, le moteur combine\nrecherche lexicale et base vectorielle\nafin de récupérer les passages exacts.',
  p3: 'L’utilisateur peut vérifier chaque réponse\nen ouvrant la page exacte, y compris hors\nconnexion après synchronisation.',
};

const Line: React.FC<{ w: number; mt: number; h?: number; dark?: boolean }> = ({ w, mt, h = 6, dark }) => (
  <View style={{ width: w, height: h, marginTop: mt, borderRadius: h / 2, backgroundColor: dark ? '#DCE6F0' : '#EAF1F7' }} />
);

/** Écran 08 : visualiseur de preuve + feuille de preuves (compteur 1/3). */
export const ViewerScreen: React.FC<Props> = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const p = route.params;
  const proofs = p.proofs ?? [];
  const hasProofs = proofs.length > 0;

  const [index, setIndex] = useState(p.proofIndex ?? 0);
  const [sheet, setSheet] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  const current = hasProofs ? proofs[Math.min(index, proofs.length - 1)] : null;
  const title = current ? current.doc : p.title;
  const page = current ? current.page : p.page;

  const docId = current?.docId ?? p.docId;
  const docType = p.docType ?? 'pdf';
  const mime = p.mime ?? (docType === 'img' ? 'image/jpeg' : 'application/pdf');

  const [fileState, setFileState] = useState<'none' | 'loading' | 'ready' | 'error'>(docId ? 'loading' : 'none');
  const [fileUri, setFileUri] = useState<string | null>(p.localUri ?? null);
  const [pageNo, setPageNo] = useState(page);
  const [total, setTotal] = useState(p.totalPages);
  const [retry, setRetry] = useState(0);

  // Quand on saute à une autre preuve, on se replace sur sa page
  useEffect(() => {
    setPageNo(page);
  }, [page, index]);

  // Ouvre le fichier : copie locale si elle existe, sinon téléchargement (puis lecture hors ligne possible)
  useEffect(() => {
    let alive = true;
    if (!docId) {
      setFileState('none');
      setFileUri(null);
      return;
    }
    setFileState('loading');
    (async () => {
      const ref = { id: docId, mime, isPublic: p.isPublic };
      let uri = await localUriIfExists(ref);
      if (!uri) {
        try {
          uri = await downloadDocument(ref);
        } catch {
          uri = null;
        }
      }
      if (!alive) return;
      setFileUri(uri);
      setFileState(uri ? 'ready' : 'error');
    })();
    return () => {
      alive = false;
    };
  }, [docId, mime, p.isPublic, retry]);

  const downloaded = p.downloaded || fileState === 'ready';

  const go = (i: number) => setIndex(Math.max(0, Math.min(proofs.length - 1, i)));

  const share = async () => {
    try {
      // TODO : vrai lien profond une fois le schéma d'URL défini
      await Share.share({ message: `${title} • page ${page}\nsjdoc://documents?title=${encodeURIComponent(title)}&page=${page}` });
    } catch {
      // partage annulé
    }
  };

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête : retour 34, titre 13,5, pastille « Téléchargé » 84 × 24 */}
      <View
        className="overflow-hidden rounded-b-[24px] bg-sj-primary px-[16px]"
        style={{ paddingTop: insets.top + 2, paddingBottom: 22 }}
      >
        <GradientFill />
        <View className="h-[38px] flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            activeOpacity={0.7}
            accessibilityLabel="Retour"
            className="h-[34px] w-[34px] items-center justify-center rounded-[11px]"
            style={{ backgroundColor: 'rgba(255,255,255,0.18)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
          >
            <ArrowLeftIcon size={18} />
          </TouchableOpacity>

          <View className="ml-[10px] flex-1">
            <Text numberOfLines={1} className="font-jakarta-bold text-[13.5px] leading-[18px] text-white">
              {title}
            </Text>
            <Text numberOfLines={1} className="font-jakarta text-[10.5px] leading-[14px]" style={{ color: 'rgba(255,255,255,0.88)' }}>
              {`${p.space} • page ${pageNo} sur ${total}`}
            </Text>
          </View>

          <View
            className={`ml-[10px] h-[24px] min-w-[84px] items-center justify-center rounded-full px-[10px] ${
              downloaded ? 'bg-[#ECFDF5]' : 'bg-sj-primary-light'
            }`}
          >
            <Text
              className={`font-jakarta-bold text-[10.5px] ${downloaded ? 'text-[#059669]' : 'text-sj-primary-text'}`}
            >
              {downloaded ? '✓ Téléchargé' : 'En ligne'}
            </Text>
          </View>
        </View>
      </View>

      {/* Bandeau de contexte (uniquement depuis le chat) : « Cité dans la réponse » + navigation 1/3 */}
      {current ? (
        <View className="mx-[14px] mt-[12px] h-[48px] flex-row items-center rounded-[16px] border border-sj-border bg-white pl-[11px] pr-[2px]">
          <TouchableOpacity onPress={() => setSheet(true)} activeOpacity={0.7} className="flex-1 flex-row items-center">
            <View className="h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-sj-primary-light">
              <DocsIcon size={16} color="#2C87F0" />
            </View>
            <View className="ml-[10px] flex-1">
              <Text className="font-jakarta-semibold text-[10px] leading-[13px] text-sj-gray">Cité dans la réponse</Text>
              <Text numberOfLines={1} className="font-jakarta-bold text-[12px] leading-[16px] text-sj-ink">
                {current.label}
              </Text>
            </View>
          </TouchableOpacity>

          <View className="flex-row items-center">
            <TouchableOpacity
              onPress={() => go(index - 1)}
              disabled={index === 0}
              activeOpacity={0.6}
              accessibilityLabel="Preuve précédente"
              className="h-[44px] w-[24px] items-center justify-center"
              style={{ opacity: index === 0 ? 0.35 : 1 }}
            >
              <ChevronLeftIcon size={13} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setSheet(true)} activeOpacity={0.7} className="h-[44px] w-[26px] items-center justify-center">
              <Text className="font-jakarta-bold text-[11px] text-sj-gray">{`${index + 1}/${proofs.length}`}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => go(index + 1)}
              disabled={index === proofs.length - 1}
              activeOpacity={0.6}
              accessibilityLabel="Preuve suivante"
              className="h-[44px] w-[24px] items-center justify-center"
              style={{ opacity: index === proofs.length - 1 ? 0.35 : 1 }}
            >
              <ChevronRightThinIcon size={13} />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* Page du document : 322 de large, rayon 18 */}
      <View className="mx-[14px] mb-[14px] mt-[12px] flex-1 overflow-hidden rounded-[18px] border border-sj-border bg-white">
        {fileState === 'loading' ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#2C87F0" />
            <Text className="mt-[10px] font-jakarta text-[11.5px] text-sj-gray">Ouverture du document…</Text>
          </View>
        ) : fileState === 'error' ? (
          <View className="flex-1 items-center justify-center px-[24px]">
            <Text className="text-center font-jakarta-bold text-[13px] text-sj-ink">Document indisponible</Text>
            <Text className="mt-[4px] text-center font-jakarta text-[11.5px] leading-[17px] text-sj-gray">
              Il n’est pas encore sur ce téléphone et la connexion a échoué.
            </Text>
            <TouchableOpacity onPress={() => setRetry((n) => n + 1)} activeOpacity={0.7} className="mt-[12px]">
              <Text className="font-jakarta-bold text-[12px] text-sj-primary">Réessayer</Text>
            </TouchableOpacity>
          </View>
        ) : fileState === 'ready' && fileUri && docType === 'pdf' ? (
          <Pdf
            key={`${fileUri}-${current?.id ?? 'doc'}`}
            source={{ uri: fileUri }}
            page={page}
            style={{ flex: 1, backgroundColor: '#FFFFFF' }}
            onLoadComplete={(n) => setTotal(n)}
            onPageChanged={(pg) => setPageNo(pg)}
            onError={() => setFileState('error')}
          />
        ) : fileState === 'ready' && fileUri ? (
          <Image source={{ uri: fileUri }} resizeMode="contain" style={{ flex: 1 }} />
        ) : (
          <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 20, paddingBottom: 36 }} showsVerticalScrollIndicator={false}>
            <Text className="font-jakarta-extrabold text-[13px] leading-[18px] text-sj-ink">{SAMPLE.heading}</Text>
            <Text className="mt-[8px] font-jakarta text-[11.5px] leading-[18px] text-sj-gray">{SAMPLE.p1}</Text>

            <View className="mt-[25px] h-[18px] w-[96px] items-center justify-center rounded-[5px] bg-sj-primary-light">
              <Text className="font-jakarta-extrabold text-[9px] text-sj-primary-text">{`Page citée • p. ${page}`}</Text>
            </View>
            <Text className="mt-[4px] font-jakarta text-[11.5px] leading-[18px] text-sj-gray">{SAMPLE.p2}</Text>
            <Text className="mt-[34px] font-jakarta text-[11.5px] leading-[18px] text-sj-gray">{SAMPLE.p3}</Text>

            <Line w={282} mt={21} />
            <Line w={262} mt={10} />
            <Line w={282} mt={10} />
            <Line w={170} mt={10} />
            <Line w={130} mt={26} h={8} dark />
            <Line w={282} mt={14} />
            <Line w={240} mt={10} />
          </ScrollView>
        )}

        {/* Pastille « Page citée » sur le vrai PDF, tant que la page affichée est celle de la preuve */}
        {fileState === 'ready' && docType === 'pdf' && current && pageNo === page ? (
          <View className="absolute right-[10px] top-[10px] h-[18px] items-center justify-center rounded-[5px] bg-sj-primary-light px-[8px]">
            <Text className="font-jakarta-extrabold text-[9px] text-sj-primary-text">{`Page citée • p. ${page}`}</Text>
          </View>
        ) : null}

        {fileState === 'ready' || fileState === 'none' ? (
          <View pointerEvents="none" className="absolute bottom-[10px] left-0 right-0 items-center">
            <View className="rounded-full bg-white px-[10px] py-[2px]" style={{ opacity: 0.92 }}>
              <Text className="font-jakarta-semibold text-[10px] text-[#8FA1B3]">{`${pageNo} / ${total}`}</Text>
            </View>
          </View>
        ) : null}
      </View>

      {/* Dock : 322 × 62, rayon 24, fond nuit ; bouton principal 48 de haut, rayon 18 */}
      <View
        className="mx-[14px] h-[62px] flex-row items-center rounded-[24px] bg-[#071522] pl-[9px] pr-[8px]"
        style={{ marginBottom: Math.max(insets.bottom - 13, 12) }}
      >
        <TouchableOpacity onPress={share} activeOpacity={0.6} accessibilityLabel="Partager" className="h-[48px] w-[42px] items-center justify-center">
          <ArrowUpRightIcon size={19} color="#B8D0E6" />
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setBookmarked((v) => !v)}
          activeOpacity={0.6}
          accessibilityLabel="Marquer la page"
          className="h-[48px] w-[42px] items-center justify-center"
        >
          <BookmarkIcon size={19} color={bookmarked ? '#6EE7B7' : '#B8D0E6'} />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.goBack()}
          activeOpacity={0.85}
          className="ml-[7px] h-[48px] flex-1 flex-row items-center justify-center"
          style={{ borderRadius: 18, overflow: 'hidden', backgroundColor: '#2C87F0' }}
        >
          <GradientFill />
          <CornerUpLeftIcon size={17} />
          <Text className="ml-[8px] font-jakarta-bold text-[13.5px] text-white">{hasProofs ? 'Retour au chat' : 'Retour'}</Text>
        </TouchableOpacity>
      </View>

      <ProofSheet
        visible={sheet}
        proofs={proofs}
        current={index}
        onClose={() => setSheet(false)}
        onSelect={(i) => {
          go(i);
          setSheet(false);
        }}
        onSearchInPdf={() => {
          setSheet(false);
          Alert.alert('Recherche dans le PDF', 'À brancher avec le moteur de rendu PDF.');
        }}
      />
    </View>
  );
};
