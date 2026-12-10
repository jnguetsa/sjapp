import { useSyncExternalStore } from 'react';
import * as FileSystem from 'expo-file-system/legacy';

/** Une question posée hors ligne, en attente d'envoi. */
export interface QueuedQuestion {
  id: string;
  /** Message de l'utilisateur affiché dans le chat (peut ne plus exister après un redémarrage) */
  messageId: string;
  question: string;
  scopeId: string;
  time: string;
}

/**
 * File d'attente des questions hors ligne.
 * Gardée en mémoire et sauvegardée dans un fichier du téléphone : elle survit à la fermeture de l'app.
 * Partagée par le chat (envoi automatique) et le Profil (avertissement à la déconnexion).
 */
const FILE = `${FileSystem.documentDirectory}sjdoc-offline-queue.json`;

let queue: QueuedQuestion[] = [];
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

const persist = () => {
  FileSystem.writeAsStringAsync(FILE, JSON.stringify(queue)).catch(() => undefined);
};

/** À appeler au démarrage (écran Splash). */
export async function loadQueue(): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(FILE);
    if (!info.exists) return;
    const parsed = JSON.parse(await FileSystem.readAsStringAsync(FILE));
    if (Array.isArray(parsed)) {
      queue = parsed;
      emit();
    }
  } catch {
    // fichier absent ou corrompu : on repart d'une file vide
  }
}

export const getQueue = () => queue;

export const enqueue = (q: QueuedQuestion) => {
  queue = [...queue, q];
  emit();
  persist();
};

export const removeFromQueue = (id: string) => {
  queue = queue.filter((q) => q.id !== id);
  emit();
  persist();
};

export const clearQueue = () => {
  queue = [];
  emit();
  persist();
};

export const useQueue = () => useSyncExternalStore(subscribe, getQueue, getQueue);
