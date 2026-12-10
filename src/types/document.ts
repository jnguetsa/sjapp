export type DocType = 'pdf' | 'img';

export interface DocItem {
  id: string;
  title: string;
  /** Ligne de détail dans la liste : « L4 ISI • 2,4 Mo • 24 pages » */
  meta: string;
  /** Ligne de détail dans la feuille d'options (avec la date), sinon `meta` */
  sheetMeta?: string;
  type: DocType;
  /** Téléchargé / disponible hors ligne */
  available: boolean;
  /** Nombre de pages (PDF) si connu */
  pages?: number;
  mime?: string;
  /** Document du corpus public (visible sans compte) */
  isPublic?: boolean;
  /** Espace : « L4 ISI », « Public »… */
  space?: string;
  /** Chemin du fichier téléchargé sur le téléphone (file://…) */
  localUri?: string;
}
