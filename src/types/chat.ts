export interface SourceRef {
  id: string;
  /** Nom du document : « All about RAG.pdf » */
  doc: string;
  page: number;
  /** Identifiant du document côté API (pour ouvrir le fichier) */
  documentId?: string;
}

export interface AnswerSection {
  /** Titre de puce : « Recherche hybride ciblée » (absent pour une réponse simple) */
  title?: string;
  text: string;
  sources: SourceRef[];
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  /** « 09:10 » */
  time: string;
  text?: string;
  sections?: AnswerSection[];
  saved?: boolean;
  /** Question posée hors ligne, pas encore envoyée */
  queued?: boolean;
}

export interface Scope {
  id: string;
  label: string;
  /** Libellé court de l'en-tête */
  short: string;
  docs: number;
}

export const SCOPES: Scope[] = [
  { id: 'all', label: 'Tous mes espaces autorisés', short: 'Tous mes espaces', docs: 12 },
  { id: 'l4isi', label: 'Espace L4 ISI', short: 'Espace L4 ISI', docs: 8 },
  { id: 'public', label: 'Documents publics', short: 'Documents publics', docs: 4 },
];
