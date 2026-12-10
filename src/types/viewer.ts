import type { DocItem } from './document';

/** Une preuve citée dans une réponse du chat : « Recherche hybride ciblée → All about RAG.pdf, page 12 » */
export interface ProofItem {
  id: string;
  /** Titre de la puce de la réponse */
  label: string;
  doc: string;
  page: number;
  docId?: string;
  isPublic?: boolean;
}

export interface ViewerParams {
  title: string;
  /** « L4 ISI » */
  space: string;
  page: number;
  totalPages: number;
  downloaded: boolean;
  /** Présentes seulement quand on arrive depuis le chat */
  proofs?: ProofItem[];
  proofIndex?: number;
  /** Document à afficher (absent = page de démonstration) */
  docId?: string;
  isPublic?: boolean;
  docType?: 'pdf' | 'img';
  mime?: string;
  localUri?: string;
}

/** Ouverture d'un document depuis la liste ou l'accueil (sans preuves) */
export const viewerParamsForDoc = (
  doc: Pick<DocItem, 'title' | 'meta' | 'available'> & Partial<Pick<DocItem, 'id' | 'pages' | 'isPublic' | 'type' | 'mime' | 'localUri' | 'space'>>,
): ViewerParams => ({
  title: doc.title,
  space: doc.space ?? doc.meta.split('•')[0].trim(),
  page: 1,
  totalPages: doc.pages ?? 1,
  downloaded: doc.available,
  docId: doc.id,
  isPublic: doc.isPublic,
  docType: doc.type,
  mime: doc.mime,
  localUri: doc.localUri,
});
