import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/AppNavigator';
import { setSessionExpiredHandler } from '@/services/api';
import { TabBar } from '@/components/TabBar';
import { HomeScreen } from '@/screen/HomeScreen';
import { DocumentsScreen } from '@/screen/DocumentsScreen';
import { ChatScreen } from '@/screen/ChatScreen';
import { ProfileScreen } from '@/screen/ProfileScreen';

export type MainTabParamList = {
  Home: undefined;
  Documents: undefined;
  /** `newChat` : horodatage → le chat repart d'une conversation vide (bouton « Nouvelle conversation ») */
  Chat: { newChat?: number } | undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabs = () => {
  const root = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  // Jeton définitivement refusé (refresh impossible) : retour à la connexion
  useEffect(() => {
    setSessionExpiredHandler(() => root.reset({ index: 0, routes: [{ name: 'Login' }] }));
    return () => setSessionExpiredHandler(null);
  }, [root]);

  return (
  <Tab.Navigator
    initialRouteName="Home"
    tabBar={(props) => <TabBar {...props} />}
    screenOptions={{ headerShown: false }}
  >
    <Tab.Screen name="Home" component={HomeScreen} />
    <Tab.Screen name="Documents" component={DocumentsScreen} />
    <Tab.Screen name="Chat" component={ChatScreen} />
    <Tab.Screen name="Profile" component={ProfileScreen} />
  </Tab.Navigator>
  );
};
