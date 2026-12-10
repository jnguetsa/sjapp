import React from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChatIcon, DocsIcon, HomeIcon, UserIcon } from './Icons';

const INACTIVE = 'rgba(255,255,255,0.6)';

const TABS: Record<string, { label: string; Icon: React.FC<{ size?: number; color?: string }> }> = {
  Home: { label: 'Accueil', Icon: HomeIcon },
  Documents: { label: 'Documents', Icon: DocsIcon },
  Chat: { label: 'Chat IA', Icon: ChatIcon },
  Profile: { label: 'Profil', Icon: UserIcon },
};

/**
 * Barre d'onglets de la maquette : fond nuit #071522, filet blanc 8 %,
 * onglet actif = pastille bleue 76 × 46 (rayon 14), icône 20 px, libellé 10 px.
 */
export const TabBar: React.FC<BottomTabBarProps> = ({ state, navigation }) => {
  const insets = useSafeAreaInsets();

  // Le chat (écrans 06/07) occupe tout l'écran : pas de barre d'onglets
  if (state.routes[state.index]?.name === 'Chat') return null;

  return (
    <View
      className="flex-row bg-[#071522] px-[11px] pt-[10px]"
      style={{
        paddingBottom: Math.max(insets.bottom - 8, 12),
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.08)',
      }}
    >
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const tab = TABS[route.name];
        if (!tab) return null;
        const { Icon, label } = tab;

        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name as never);
        };

        return (
          <TouchableOpacity
            key={route.key}
            onPress={onPress}
            activeOpacity={0.8}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: focused }}
            className="flex-1 items-center"
          >
            <View
              className="h-[46px] w-[76px] items-center rounded-[14px] pt-[4px]"
              style={focused ? { backgroundColor: '#2C87F0' } : undefined}
            >
              <Icon size={20} color={focused ? '#FFFFFF' : INACTIVE} />
              <Text
                className={`mt-[4px] text-[10px] leading-[12px] ${
                  focused ? 'font-jakarta-bold text-white' : 'font-jakarta-semibold'
                }`}
                style={focused ? undefined : { color: INACTIVE }}
              >
                {label}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};
