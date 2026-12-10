import React, { useState } from 'react';
import { Alert, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { ArrowRight } from '@/components/ArrowRight';
import { Glow } from '@/components/Glow';
import { GradientFill } from '@/components/GradientFill';
import { CheckIcon, CheckboxTick, ChevronRight, FileIcon } from '@/components/Icons';
import { Pill } from '@/components/Pill';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Sheet } from '@/components/Sheet';
import { SJDocLogo } from '@/components/SJDocLogo';
import { RootStackParamList } from '@/navigation/AppNavigator';
import { acceptTerms } from '@/services/auth';

type Props = NativeStackScreenProps<RootStackParamList, 'Terms'>;

const DOCS = [
  { id: 'terms', title: 'Conditions d’utilisation', meta: 'Version 1.0 • 4 min de lecture' },
  { id: 'privacy', title: 'Politique de confidentialité', meta: 'Version 1.0 • 5 min de lecture' },
] as const;

const BRIEF = [
  'Vos conversations restent privées.',
  'Un service d’IA externe traite vos questions.',
  'Vous pouvez faire supprimer vos données.',
];

export const TermsScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const [accepted, setAccepted] = useState(false);

  const openDoc = (id: (typeof DOCS)[number]['id']) => {
    // TODO : naviguer vers l'écran de lecture du document (ou ouvrir l'URL de la politique)
    Alert.alert(id === 'terms' ? 'Conditions d’utilisation' : 'Politique de confidentialité', 'Lecture du document à brancher.');
  };

  const [saving, setSaving] = useState(false);

  const onContinue = async () => {
    if (saving) return;
    setSaving(true);
    try {
      await acceptTerms(); // POST /me/terms puis profil local mis à jour
      navigation.reset({ index: 0, routes: [{ name: 'Main' }] });
    } catch {
      Alert.alert('Connexion requise', 'Impossible d’enregistrer votre acceptation. Vérifiez votre connexion et réessayez.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View className="flex-1 bg-sj-bg" style={{ paddingTop: insets.top }}>
      <StatusBar barStyle="dark-content" />

      {/* Hero : halo + tuile 88 + pastille « Première connexion » (150 × 26) */}
      <View className="flex-1 items-center justify-center">
        <Glow diameter={220} />
        <SJDocLogo size={88} />
        <View className="mt-[16px]">
          <Pill label="Première connexion" minWidth={150} />
        </View>
      </View>

      {/* Feuille blanche : hauteur dictée par le contenu ; 53 px sous le bouton comme la maquette */}
      <Sheet paddingTop={25} className="px-[24px]" style={{ paddingBottom: Math.max(insets.bottom, 24) + 19 }}>
        <Text className="font-jakarta-extrabold text-[20px] leading-[25px] text-sj-ink">Avant de commencer</Text>
        <Text className="mt-[4px] font-jakarta text-[13px] leading-[19px] text-sj-gray">
          Lisez et acceptez les règles de SJDoc.
        </Text>

        {/* Deux cartes : 302 × 54, rayon 16, écart 10 */}
        <View className="mt-[15px]">
          {DOCS.map((doc, i) => (
            <TouchableOpacity
              key={doc.id}
              onPress={() => openDoc(doc.id)}
              activeOpacity={0.7}
              className={`h-[54px] flex-row items-center rounded-[16px] border border-sj-border bg-white px-[12px] ${
                i > 0 ? 'mt-[10px]' : ''
              }`}
            >
              <View className="h-[30px] w-[30px] items-center justify-center rounded-[10px] bg-sj-primary-light">
                <FileIcon size={16} />
              </View>
              <View className="ml-[12px] flex-1">
                <Text className="font-jakarta-bold text-[12.5px] leading-[16px] text-sj-ink">{doc.title}</Text>
                <Text className="mt-[3px] font-jakarta text-[10.5px] leading-[14px] text-sj-gray">{doc.meta}</Text>
              </View>
              <ChevronRight size={16} />
            </TouchableOpacity>
          ))}
        </View>

        {/* EN BREF */}
        <Text
          className="mt-[25px] font-jakarta-extrabold text-[11px] leading-[14px] text-sj-gray"
          style={{ letterSpacing: 0.6 }}
        >
          EN BREF
        </Text>
        <View className="mt-[1px]">
          {BRIEF.map((line) => (
            <View key={line} className="h-[26px] flex-row items-center">
              <CheckIcon size={14} />
              <Text className="ml-[8px] font-jakarta text-[12px] text-[#2C3A47]">{line}</Text>
            </View>
          ))}
        </View>

        {/* Case à cocher : 22 × 22, rayon 7, dégradé une fois cochée */}
        <TouchableOpacity
          onPress={() => setAccepted((v) => !v)}
          activeOpacity={0.8}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: accepted }}
          className="mt-[20px] flex-row items-start"
        >
          <View
            className="h-[22px] w-[22px] items-center justify-center overflow-hidden rounded-[7px] bg-white"
            style={accepted ? undefined : { borderWidth: 1.5, borderColor: '#DCE6F0' }}
          >
            {accepted ? (
              <>
                <GradientFill />
                <CheckboxTick size={22} />
              </>
            ) : null}
          </View>
          <Text className="ml-[12px] flex-1 font-jakarta-semibold text-[12px] leading-[16px] text-sj-ink">
            {'J’accepte les conditions d’utilisation\net la politique de confidentialité.'}
          </Text>
        </TouchableOpacity>

        {/* Bouton : inactif tant que la case n'est pas cochée */}
        <View className="mt-[33px]" style={{ opacity: accepted ? 1 : 0.5 }}>
          <PrimaryButton onPress={onContinue} disabled={!accepted} loading={saving}>
            <Text className="font-jakarta-bold text-[14.5px] text-white">Continuer</Text>
            <View className="ml-[6px]">
              <ArrowRight size={16} />
            </View>
          </PrimaryButton>
        </View>
      </Sheet>
    </View>
  );
};
