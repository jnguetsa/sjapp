import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

/** Icône « document » (maquette : trait 2, 16 px, #2C87F0) */
export const FileIcon: React.FC<IconProps> = ({ size = 16, color = '#2C87F0' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <Path d="M14 3v5h5" />
  </Svg>
);

/** Chevron « › » (la police n'a pas un glyphe fiable sur Android) */
export const ChevronRight: React.FC<IconProps> = ({ size = 16, color = '#2C87F0' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M9 6l6 6-6 6" />
  </Svg>
);

/** Coche verte de la liste « En bref » (trait 2.8, #059669) */
export const CheckIcon: React.FC<IconProps> = ({ size = 14, color = '#059669' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 12.5l4.5 4.5L19 7" />
  </Svg>
);

/** Coche blanche de la case cochée (trait 2.4) */
export const CheckboxTick: React.FC<{ size?: number }> = ({ size = 22 }) => (
  <Svg width={size} height={size} viewBox="0 0 22 22" fill="none" stroke="#FFFFFF" strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 11l4 4 8-8" />
  </Svg>
);

/** Dossier barré (écran « Aucun espace ») : maquette = 48 px, trait 1.6 en unités d'une grille de 24 */
export const FolderXIcon: React.FC<IconProps> = ({ size = 48, color = '#2C87F0' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <Path d="M10 11l4 4M14 11l-4 4" />
  </Svg>
);

/** Loupe de la barre de recherche (16 px, trait 2) */
export const SearchIcon: React.FC<IconProps> = ({ size = 16, color = '#2C87F0' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx={11} cy={11} r={7} />
    <Path d="M20 20l-4.2-4.2" />
  </Svg>
);

/** Télécharger (17 px, trait 2.2) */
export const DownloadIcon: React.FC<IconProps> = ({ size = 17, color = '#2C87F0' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
  </Svg>
);

/** « G » Google officiel (4 couleurs) */
export const GoogleIcon: React.FC<{ size?: number }> = ({ size = 18 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09Z" fill="#4285F4" />
    <Path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23Z" fill="#34A853" />
    <Path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62Z" fill="#FBBC05" />
    <Path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" fill="#EA4335" />
  </Svg>
);

/** Onglet Accueil (20 px, trait 2) */
export const HomeIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M3 11l9-8 9 8" />
    <Path d="M5 10v10h5v-6h4v6h5V10" />
  </Svg>
);

/** Onglet Documents */
export const DocsIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <Path d="M14 3v5h5" />
    <Path d="M9 13h6M9 17h6" />
  </Svg>
);

/** Onglet Chat IA */
export const ChatIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4z" />
    <Path d="M9 8h6M9 12h4" />
  </Svg>
);

/** Onglet Profil */
export const UserIcon: React.FC<IconProps> = ({ size = 20, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Circle cx={12} cy={8} r={4} />
    <Path d="M4 21a8 8 0 0 1 16 0" />
  </Svg>
);

/** Cloche de notifications (19 px, trait 2) */
export const BellIcon: React.FC<IconProps> = ({ size = 19, color = '#FFFFFF' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z" />
    <Path d="M10 21a2 2 0 0 0 4 0" />
  </Svg>
);

/** Trois points « ⋯ » (menu d'un document) */
export const DotsIcon: React.FC<IconProps> = ({ size = 18, color = '#647482' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M5 12h.01M12 12h.01M19 12h.01" />
  </Svg>
);

/** Croix de fermeture */
export const CloseIcon: React.FC<IconProps> = ({ size = 12, color = '#647482' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M6 6l12 12M18 6L6 18" />
  </Svg>
);

/** Livre ouvert (« Ouvrir et consulter ») */
export const BookIcon: React.FC<IconProps> = ({ size = 17, color = '#1468C4' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M2 5h6a4 4 0 0 1 4 4v11a3 3 0 0 0-3-3H2z" />
    <Path d="M22 5h-6a4 4 0 0 0-4 4v11a3 3 0 0 1 3-3h7z" />
  </Svg>
);

/** Lien (« Partager le lien interne ») */
export const LinkIcon: React.FC<IconProps> = ({ size = 17, color = '#1468C4' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <Path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
    <Path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>
);

const mk = (paths: React.ReactNode, defSize: number, defColor: string, sw = 2): React.FC<IconProps> =>
  ({ size = defSize, color = defColor }) => (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round">
      {paths}
    </Svg>
  );

/** Icônes du Chat IA */
export const ArrowLeftIcon = mk(<Path d="M19 12H5M12 5l-7 7 7 7" />, 18, '#FFFFFF');
export const ClockIcon = mk(<><Circle cx={12} cy={12} r={9} /><Path d="M12 7v5l3 2" /></>, 17, '#FFFFFF');
export const MicIcon = mk(<Path d="M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3" />, 17, '#647482');
export const SendIcon = mk(<Path d="M12 19V5M5 12l7-7 7 7" />, 18, '#FFFFFF', 2.4);
export const ArrowUpRightIcon = mk(<Path d="M7 17L17 7M8 7h9v9" />, 14, '#2C87F0', 2.4);
export const CopyIcon = mk(<><Rect x={9} y={9} width={12} height={12} rx={2} /><Path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1" /></>, 15, '#647482', 2.1);
export const RefreshIcon = mk(<><Path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><Path d="M21 3v5h-5" /></>, 15, '#647482', 2.1);
export const BookmarkIcon = mk(<Path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z" />, 15, '#647482', 2.1);
export const TrashIcon = mk(<Path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />, 16, '#E11D48', 2.1);
export const ChevronDownIcon = mk(<Path d="M5 9l7 7 7-7" />, 10, '#FFFFFF', 2.8);

/** Carré « Arrêter » (réponse en cours) */
export const StopIcon: React.FC<{ size?: number }> = ({ size = 12 }) => (
  <Svg width={size} height={size} viewBox="0 0 12 12">
    <Rect x={1} y={1} width={10} height={10} rx={2.5} fill="#FFFFFF" />
  </Svg>
);

/** Flèche « retour au chat » (corner-up-left) */
export const CornerUpLeftIcon = mk(<><Path d="M9 14L4 9l5-5" /><Path d="M4 9h10a6 6 0 0 1 6 6v5" /></>, 17, '#FFFFFF');
/** Chevron gauche (précédent) */
export const ChevronLeftIcon = mk(<Path d="M15 5l-7 7 7 7" />, 13, '#647482', 2.4);
/** Chevron droit à trait fin (suivant) */
export const ChevronRightThinIcon = mk(<Path d="M9 5l7 7-7 7" />, 13, '#647482', 2.4);

/** Icônes du Profil (trait 2,1 dans une tuile de 26 px) */
export const SchoolIcon = mk(<><Path d="M3 10l9-6 9 6" /><Path d="M5 10v10M19 10v10M9 20v-6h6v6M3 20h18" /></>, 16, '#2C87F0', 2.1);
export const GlobeIcon = mk(<><Circle cx={12} cy={12} r={9} /><Path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>, 16, '#2C87F0', 2.1);
export const MoonIcon = mk(<Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />, 16, '#2C87F0', 2.1);
export const ShieldIcon = mk(<Path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" />, 16, '#2C87F0', 2.1);
export const LogOutIcon = mk(<Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />, 16, '#E11D48');
export const AlertTriangleIcon = mk(<><Path d="M12 3L2.5 20h19z" /><Path d="M12 10v4M12 17h.01" /></>, 16, '#B45309');

/** Icônes de l'Historique */
export const MessageSquareIcon = mk(<Path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />, 22, '#2C87F0');
export const PlusIcon = mk(<Path d="M12 5v14M5 12h14" />, 24, '#FFFFFF', 2.4);

/** Étoile des conversations sauvegardées : pleine ambre #F59E0B, sinon contour gris #A9B8C6 */
export const StarIcon: React.FC<{ size?: number; filled?: boolean }> = ({ size = 20, filled = false }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill={filled ? '#F59E0B' : 'none'} stroke={filled ? '#F59E0B' : '#A9B8C6'} strokeWidth={2} strokeLinejoin="round">
    <Path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </Svg>
);

/** Sablier (question en file d'attente) */
export const HourglassIcon = mk(<Path d="M6 3h12M6 21h12M7 3c0 5 5 6 5 9s-5 4-5 9M17 3c0 5-5 6-5 9s5 4 5 9" />, 13, '#2C87F0');
