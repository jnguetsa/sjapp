import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StatusBar, Text, TouchableOpacity, View } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GradientFill } from '@/components/GradientFill';
import { ChevronRight, GlobeIcon, LogOutIcon, MoonIcon, SchoolIcon, ShieldIcon, DownloadIcon } from '@/components/Icons';
import { LanguageMenu, type Language } from '@/components/LanguageMenu';
import { LogoutDialog } from '@/components/LogoutDialog';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import type { MainTabParamList } from '@/navigation/MainTabs';
import { clearSession } from '@/services/session';
import { clearQueue, useQueue } from '@/state/offlineQueue';
import { useDocuments } from '@/hooks/useDocuments';
import { clearCurrentUser, initials, useCurrentUser } from '@/services/user';

type Props = BottomTabScreenProps<MainTabParamList, 'Profile'>;

const LANGUAGE_KEY = 'language';

/** Ligne d'une carte : tuile d'icône 26 (rayon 8), libellé 12,5 ; zone de droite libre. */
const Row: React.FC<{
  icon: React.ReactNode;
  label: string;
  right?: React.ReactNode;
  onPress?: () => void;
}> = ({ icon, label, right, onPress }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={!onPress}
    activeOpacity={0.7}
    className="h-[54px] flex-row items-center px-[14px]"
  >
    <View className="h-[26px] w-[26px] items-center justify-center rounded-[8px] bg-sj-primary-light">{icon}</View>
    <Text className="ml-[10px] flex-1 font-jakarta-semibold text-[12.5px] text-sj-ink">{label}</Text>
    {right}
  </TouchableOpacity>
);

const Separator = () => <View className="mx-[16px] h-[1px] bg-sj-bg" />;

const ValueLink: React.FC<{ children: string }> = ({ children }) => (
  <View className="flex-row items-center">
    <Text className="font-jakarta-bold text-[11.5px] text-sj-primary">{children}</Text>
    <ChevronRight size={12} />
  </View>
);

/** Interrupteur 42 × 24 (piste #DCE6F0 → bleue, pastille blanche de 18). */
const Switch: React.FC<{ value: boolean; onChange: (v: boolean) => void }> = ({ value, onChange }) => {
  const anim = useRef(new Animated.Value(value ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(anim, { toValue: value ? 1 : 0, duration: 160, useNativeDriver: false }).start();
  }, [value, anim]);

  return (
    <TouchableOpacity
      onPress={() => onChange(!value)}
      activeOpacity={0.8}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel="Mode sombre"
    >
      <Animated.View
        style={{
          width: 42,
          height: 24,
          borderRadius: 12,
          justifyContent: 'center',
          backgroundColor: anim.interpolate({ inputRange: [0, 1], outputRange: ['#DCE6F0', '#2C87F0'] }),
        }}
      >
        <Animated.View
          style={{
            width: 18,
            height: 18,
            borderRadius: 9,
            backgroundColor: '#FFFFFF',
            transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [3, 21] }) }],
          }}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

/** Écran 09 : Profil (+ overlay 07 langue et overlay 08 déconnexion). */
export const ProfileScreen: React.FC<Props> = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const root = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const user = useCurrentUser();
  const { docs } = useDocuments();
  const downloadedCount = docs.filter((d) => d.available).length;
  const pendingQuestions = useQueue().length; // questions posées hors ligne, pas encore parties

  const langRowRef = useRef<View>(null);
  const [language, setLanguage] = useState<Language>('fr');
  const [langMenu, setLangMenu] = useState<{ open: boolean; top: number }>({ open: false, top: 0 });
  const [darkMode, setDarkMode] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    SecureStore.getItemAsync(LANGUAGE_KEY)
      .then((v) => {
        if (v === 'fr' || v === 'en') setLanguage(v);
      })
      .catch(() => undefined);
  }, []);

  const openLanguageMenu = () => {
    langRowRef.current?.measureInWindow((_x, y, _w, h) => setLangMenu({ open: true, top: y + h + 4 }));
  };

  const selectLanguage = (lang: Language) => {
    setLanguage(lang);
    SecureStore.setItemAsync(LANGUAGE_KEY, lang).catch(() => undefined);
    // TODO : appliquer la langue à l'interface (i18n) et l'envoyer au backend pour les réponses IA
  };

  const logout = async () => {
    setLoggingOut(true);
    await clearSession(); // jetons + compte Google
    clearQueue(); // les questions en attente sont perdues (la popup l'a annoncé)
    clearCurrentUser();
    // TODO : effacer aussi les conversations locales (SQLite)
    setLoggingOut(false);
    setLogoutOpen(false);
    root.reset({ index: 0, routes: [{ name: 'Login' }] });
  };

  return (
    <View className="flex-1 bg-sj-bg">
      <StatusBar barStyle="light-content" />

      {/* En-tête : coins bas 30 ; avatar 68 (rayon 22) ; hauteur = zone système + 171 (215 dans la maquette) */}
      <View
        className="items-center overflow-hidden rounded-b-[30px] bg-sj-primary"
        style={{ paddingTop: insets.top + 4, paddingBottom: 23 }}
      >
        <GradientFill />
        <View
          className="h-[68px] w-[68px] items-center justify-center rounded-[22px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 2, borderColor: 'rgba(255,255,255,0.6)' }}
        >
          <Text className="font-jakarta-extrabold text-[22px] text-white">{initials(user)}</Text>
        </View>
        <Text className="mt-[6px] font-jakarta-extrabold text-[17px] leading-[22px] text-white">{user.name}</Text>
        <Text className="font-jakarta text-[11.5px] leading-[16px]" style={{ color: 'rgba(255,255,255,0.88)' }}>
          {user.email}
        </Text>
        <View
          className="mt-[8px] h-[24px] min-w-[100px] items-center justify-center rounded-full px-[14px]"
          style={{ backgroundColor: 'rgba(255,255,255,0.2)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.25)' }}
        >
          <Text className="font-jakarta-semibold text-[11px]" style={{ color: 'rgba(255,255,255,0.92)' }}>
            {user.space}
          </Text>
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 18, paddingTop: 17, paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* École rattachée */}
        <View className="rounded-[18px] border border-sj-border bg-white">
          <Row
            icon={<SchoolIcon size={16} />}
            label="École rattachée"
            onPress={() => undefined}
            right={<ValueLink>{user.school}</ValueLink>}
          />
        </View>

        {/* Préférences : langue, téléchargés, mode sombre */}
        <View className="mt-[12px] rounded-[20px] border border-sj-border bg-white">
          <View ref={langRowRef} collapsable={false}>
            <Row
              icon={<GlobeIcon size={16} />}
              label="Langue"
              onPress={openLanguageMenu}
              right={<ValueLink>{language === 'fr' ? 'Français' : 'English'}</ValueLink>}
            />
          </View>
          <Separator />
          <Row
            icon={<DownloadIcon size={16} />}
            label="Documents téléchargés"
            onPress={() => navigation.navigate('Documents')} // TODO : ouvrir avec le filtre « Téléchargés »
            right={
              <Text className="font-jakarta-bold text-[11.5px] text-[#059669]">
                {`${downloadedCount} ${downloadedCount > 1 ? 'fichiers' : 'fichier'}`}
              </Text>
            }
          />
          <Separator />
          <Row
            icon={<MoonIcon size={16} />}
            label="Mode sombre"
            // TODO : le thème sombre (écran 14) n'est pas encore appliqué ; l'état est seulement mémorisé ici
            right={<Switch value={darkMode} onChange={setDarkMode} />}
          />
        </View>

        {/* Confidentialité et conditions */}
        <View className="mt-[16px] rounded-[18px] border border-sj-border bg-white">
          <Row
            icon={<ShieldIcon size={16} />}
            label="Confidentialité et conditions"
            onPress={() => undefined} // TODO : lecture des conditions (écran 16 en mode consultation)
            right={<ChevronRight size={14} />}
          />
        </View>

        {/* Se déconnecter */}
        <TouchableOpacity
          onPress={() => setLogoutOpen(true)}
          activeOpacity={0.8}
          className="mt-[12px] h-[46px] flex-row items-center justify-center rounded-[16px] border border-[#FECDD3] bg-[#FFF1F2]"
        >
          <LogOutIcon size={16} />
          <Text className="ml-[8px] font-jakarta-bold text-[13px] text-[#E11D48]">Se déconnecter</Text>
        </TouchableOpacity>

        <Text className="mt-[40px] text-center font-jakarta text-[10.5px] leading-[14px] text-[#8D9FB0]">
          {`SJDoc v1.0 • ${user.school}`}
        </Text>
      </ScrollView>

      <LanguageMenu
        visible={langMenu.open}
        value={language}
        top={langMenu.top}
        onClose={() => setLangMenu((m) => ({ ...m, open: false }))}
        onSelect={selectLanguage}
      />

      <LogoutDialog
        visible={logoutOpen}
        pendingQuestions={pendingQuestions}
        loading={loggingOut}
        onCancel={() => setLogoutOpen(false)}
        onConfirm={logout}
      />
    </View>
  );
};
