import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface Props {
    children: React.ReactNode;
    /** Espace au-dessus du contenu (27 en onboarding, 29 en connexion : valeurs de la maquette) */
    paddingTop?: number;
    /** Classes Tailwind. Mettre ici la hauteur minimale de la maquette : `min-h-[304px]`, `min-h-[324px]`… */
    className?: string;
    style?: StyleProp<ViewStyle>;
}

/**
 * Feuille blanche du bas (coins 34, bordure 1 px).
 * Le texte étant aligné en haut de la feuille et la feuille ancrée en bas de l'écran,
 * fixer `min-h-[…]` place le texte à la même hauteur que la maquette sur TOUS les téléphones,
 * au lieu de dépendre de la taille du contenu.
 */
export const Sheet: React.FC<Props> = ({ children, paddingTop = 28, className = '', style }) => {
    const insets = useSafeAreaInsets();
    return (
        <View
            className={`rounded-t-[34px] border border-b-0 border-sj-border bg-white ${className}`}
            style={[{ paddingTop, paddingBottom: Math.max(insets.bottom, 24) }, style]}
        >
            {children}
        </View>
    );
};