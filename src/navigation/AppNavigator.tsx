import React from 'react';
import type { NavigatorScreenParams } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SplashScreen } from '@/screen/SplashScreen';
import { OnboardingScreen } from '@/screen/OnboardingScreen';
import { LoginScreen } from '@/screen/LoginScreen';
import { TermsScreen } from '@/screen/TermsScreen';
import { NoSpaceScreen } from '@/screen/NoSpaceScreen';
import { VisitorScreen } from '@/screen/VisitorScreen';
import { MainTabs, type MainTabParamList } from '@/navigation/MainTabs';
import { SearchScreen } from '@/screen/SearchScreen';
import { HistoryScreen } from '@/screen/HistoryScreen';
import { ViewerScreen } from '@/screen/ViewerScreen';
import type { ViewerParams } from '@/types/viewer';

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Terms: undefined;
  NoSpace: undefined;
  Visitor: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Viewer: ViewerParams;
  Search: { initialQuery?: string } | undefined;
  History: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => (
  <Stack.Navigator
    initialRouteName="Splash"
    screenOptions={{
      headerShown: false,
      animation: 'fade',
      contentStyle: { backgroundColor: '#F3F7FB' }, // évite tout flash blanc entre écrans
    }}
  >
    <Stack.Screen name="Splash" component={SplashScreen} />
    <Stack.Screen name="Onboarding" component={OnboardingScreen} />
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Terms" component={TermsScreen} options={{ gestureEnabled: false }} />
    <Stack.Screen name="NoSpace" component={NoSpaceScreen} options={{ gestureEnabled: false }} />
    <Stack.Screen name="Visitor" component={VisitorScreen} />
    {/* Zone connectée : 4 onglets ; pas de retour vers l'entrée par geste */}
    <Stack.Screen name="Main" component={MainTabs} options={{ gestureEnabled: false }} />
    {/* Visualiseur de preuve (08) : ouvert depuis le chat, les documents ou l'accueil */}
    <Stack.Screen name="Viewer" component={ViewerScreen} options={{ animation: 'slide_from_right' }} />
    {/* Recherche hybride (11) et historique des conversations (12) : plein écran, sans barre d'onglets */}
    <Stack.Screen name="Search" component={SearchScreen} options={{ animation: 'slide_from_right' }} />
    <Stack.Screen name="History" component={HistoryScreen} options={{ animation: 'slide_from_right' }} />
  </Stack.Navigator>
);
