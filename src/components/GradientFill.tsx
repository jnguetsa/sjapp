import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/**
 * CSS : le SVG n'accepte pas `className`, donc `style`.
 * Dégradé #2C87F0 → #1771CB qui remplit son parent (diagonale ; `horizontal` pour la barre du Splash).
 */
export const GradientFill: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => (
  <Svg
    pointerEvents="none"
    style={StyleSheet.absoluteFill}
    width="100%"
    height="100%"
    preserveAspectRatio="none"
  >
    <Defs>
      <LinearGradient id="sjdocPrimary" x1="0" y1="0" x2="1" y2={horizontal ? '0' : '1'}>
        <Stop offset="0" stopColor="#2C87F0" />
        <Stop offset="1" stopColor="#1771CB" />
      </LinearGradient>
    </Defs>
    <Rect width="100%" height="100%" fill="url(#sjdocPrimary)" />
  </Svg>
);
