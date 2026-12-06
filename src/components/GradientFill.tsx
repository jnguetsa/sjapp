import React from 'react';
import { StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { colors } from '@/theme';

/** Dégradé #2C87F0 → #1771CB qui remplit son parent (diagonale ; `horizontal` pour la barre du Splash). */
 const GradientFillBase: React.FC<{ horizontal?: boolean }> = ({ horizontal }) => (
    <Svg pointerEvents="none" style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
            <LinearGradient id="sjdocPrimary" x1="0" y1="0" x2="1" y2={horizontal ? '0' : '1'}>
                <Stop offset="0" stopColor={colors.primary} />
                <Stop offset="1" stopColor={colors.primaryDark} />
            </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#sjdocPrimary)" />
    </Svg>
);

export const GradientFill = React.memo(GradientFillBase);