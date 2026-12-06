// Tokens extraits de la « Charte graphique SJDoc » de la maquette v6.

export const colors = {
    // Marque
    primary: '#2C87F0', // Bleu marque : icônes, liens, "Doc" du logo
    primaryDark: '#1771CB', // Fin du dégradé primaire
    primaryText: '#1468C4', // Texte sur fond bleu clair
    primaryLight: '#EAF3FD', // Pastilles, tuiles
    primaryBorder: 'rgba(44,135,240,0.35)', // Contour des pastilles
    logoBorder: 'rgba(44,135,240,0.25)', // Contour de la tuile du logo

    // Neutres
    night: '#071522',
    ink: '#0B1824', // Titres et texte
    gray: '#647482', // Légendes, métadonnées
    bg: '#F3F7FB', // Fond des écrans
    surface: '#FFFFFF', // Cartes, feuilles
    border: '#E4EDF5', // Contours 1 px
    borderStrong: '#DCE6F0', // Boutons secondaires, pastilles de pagination
    chip: '#EAF1F7', // Fond du bouton "Passer"

    // États
    success: '#10B981',
    white: '#FFFFFF',
} as const;

/** Dégradé primaire : diagonale haut-gauche → bas-droite (maquette : x1=0 y1=0 x2=100% y2=100%) */
export const gradientPrimary = {
    colors: [colors.primary, colors.primaryDark] as const,
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
};

/**
 * Plus Jakarta Sans via `@expo-google-fonts/plus-jakarta-sans`.
 * Si vos polices sont enregistrées sous d'autres noms, ne changez que ce fichier.
 */
export const fonts = {
    regular: 'PlusJakartaSans_400Regular',
    medium: 'PlusJakartaSans_500Medium',
    semibold: 'PlusJakartaSans_600SemiBold',
    bold: 'PlusJakartaSans_700Bold',
    extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

export const radius = {
    button: 16,
    pill: 13,
    logoTile: 30, // pour une tuile de 108 px
    sheet: 34,
} as const;