import React, { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { CheckIcon } from './Icons';

interface Props {
  message: string | null;
  /** Distance entre le bas de l'écran et le bas du toast */
  bottom: number;
}

/** Toast « Réponse copiée » : 260 × 38, fond nuit, contour bleu 50 %, coche verte #6EE7B7. */
export const Toast: React.FC<Props> = ({ message, bottom }) => {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (message) {
      Animated.timing(anim, { toValue: 1, duration: 180, useNativeDriver: true }).start();
    } else {
      Animated.timing(anim, { toValue: 0, duration: 160, useNativeDriver: true }).start();
    }
  }, [message, anim]);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom,
        alignItems: 'center',
        opacity: anim,
        transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
      }}
    >
      <View
        className="h-[38px] w-[260px] flex-row items-center justify-center rounded-full bg-[#071522]"
        style={{ borderWidth: 1, borderColor: 'rgba(44,135,240,0.5)' }}
      >
        <CheckIcon size={14} color="#6EE7B7" />
        <Text className="ml-[8px] font-jakarta-bold text-[11.5px] text-white">{message ?? ''}</Text>
      </View>
    </Animated.View>
  );
};
