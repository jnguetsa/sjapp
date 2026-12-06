import React from 'react';
import { Text, View } from 'react-native';

interface Props {
    label: string;
    /** Largeur minimale de la maquette (ex. 144 pour « Saint Jean Ingénieur », 150 pour « Première connexion ») */
    minWidth?: number;
}

/** Pastille : h 26, rayon 13. Contour translucide en CSS (rgba) ; tailles en px exacts. */
export const Pill: React.FC<Props> = ({ label, minWidth }) => (
    <View
        className="h-[26px] items-center justify-center rounded-full bg-sj-primary-light px-[16px]"
        style={{ borderWidth: 1, borderColor: 'rgba(44,135,240,0.35)', minWidth }}
    >
        <Text className="font-jakarta-semibold text-[11px] text-sj-primary-text">{label}</Text>
    </View>
);