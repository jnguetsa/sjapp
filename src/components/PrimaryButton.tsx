import React from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity, View } from 'react-native';
import { GradientFill } from './GradientFill';

interface Props {
  onPress: () => void;
  children: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  /** Version compacte de la carte sombre de l'écran Visiteur : h 46, rayon 14 (au lieu de 52 / 16) */
  compact?: boolean;
}

/**
 * Bouton principal (maquette : h 52, rayon 16, dégradé diagonal).
 *
 * CSS (StyleSheet) volontairement, pas Tailwind, pour la base du bouton :
 *  - le fond bleu plein est garanti même si un token Tailwind ou le dégradé SVG ne charge pas
 *    (sinon : texte blanc sur feuille blanche = bouton « invisible ») ;
 *  - l'état « pressé » passe par TouchableOpacity (activeOpacity), pas par la variante `active:`.
 * Les marges se règlent avec un <View className="mx-[24px] mt-[16px]"> autour du bouton.
 */
export const PrimaryButton: React.FC<Props> = ({ onPress, children, loading, disabled, compact }) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={disabled || loading}
    activeOpacity={0.85}
    style={[styles.base, compact && styles.compact, (disabled || loading) && styles.dim]}
  >
    <GradientFill />
    <View className="flex-1 flex-row items-center justify-center">
      {loading ? <ActivityIndicator color="#FFFFFF" /> : children}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  base: {
    height: 52,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#2C87F0',
  },
  compact: { height: 46, borderRadius: 14 },
  dim: { opacity: 0.8 },
});
