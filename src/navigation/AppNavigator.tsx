import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {OnboardingScreen} from "@/screen/OnboardingScreen";
import {LoginScreen} from "@/screen/LoginScreen";
import {NoSpaceScreen} from "@/screen/NoSpaceScreen";
import {VisitorScreen} from "@/screen/VisitorScreen";
import {MainTabs} from "@/components/MainTabs";
import {TermsScreen} from "@/screen/TermsScreen";
import {SplashScreen} from "@/screen/SplashScreen";


export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  Login: undefined;
  Terms: undefined;
  NoSpace: undefined;
  Visitor: undefined;
  Main: undefined;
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
  </Stack.Navigator>
);
