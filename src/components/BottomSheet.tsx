import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
  visible: boolean;
  onClose: () => void;
  /** Hauteur minimale de la feuille (390 pour les options d'un document) */
  minHeight?: number;
  children: React.ReactNode;
}

/**
 * Feuille modale du bas (maquette « Overlay ») : fond assombri #071522 à 55 %, coins hauts 30,
 * poignée 42 × 4,5. Glisse depuis le bas ; toucher le fond ou le bouton retour Android la ferme.
 */
export const BottomSheet: React.FC<Props> = ({ visible, onClose, minHeight = 0, children }) => {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const progress = useRef(new Animated.Value(0)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.timing(progress, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: 200,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) setMounted(false);
      });
    }
  }, [visible, progress]);

  if (!mounted) return null;

  const translateY = progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] });

  return (
    <Modal transparent visible animationType="none" statusBarTranslucent onRequestClose={onClose}>
      <View className="flex-1 justify-end">
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(7,21,34,0.55)', opacity: progress }]}
        >
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Fermer" />
        </Animated.View>

        <Animated.View style={{ transform: [{ translateY }] }}>
          <View
            className="rounded-t-[30px] border border-b-0 border-sj-border bg-white"
            style={{ minHeight, paddingBottom: Math.max(insets.bottom, 24) }}
          >
            <View className="mt-[12px] h-[4.5px] w-[42px] self-center rounded-full bg-sj-border-strong" />
            {children}
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};
