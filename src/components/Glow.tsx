import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, RadialGradient, Stop } from 'react-native-svg';

/** Halo radial de la maquette (#2C87F0, opacité 0.22 → 0). CSS pour le plein-parent, Tailwind pour le centrage. */
const GlowBase: React.FC<{ diameter?: number }> = ({ diameter = 240 }) => (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} className="items-center justify-center">
        <Svg width={diameter} height={diameter} viewBox="0 0 100 100">
            <Defs>
                <RadialGradient id="sjdocGlow" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor="#2C87F0" stopOpacity={0.22} />
                    <Stop offset="1" stopColor="#2C87F0" stopOpacity={0} />
                </RadialGradient>
            </Defs>
            <Circle cx="50" cy="50" r="50" fill="url(#sjdocGlow)" />
        </Svg>
    </View>
);

export const Glow = React.memo(GlowBase);