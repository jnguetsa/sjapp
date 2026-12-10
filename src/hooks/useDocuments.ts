import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { ApiError, isNetworkError } from '@/services/api';
import { downloadDocument, fetchDocuments } from '@/services/documents';
import type { DocItem } from '@/types/document';

/**
 * Liste des documents (de l'utilisateur ou publics) avec état de téléchargement.
 * Se recharge à chaque fois que l'écran reprend le focus (un téléchargement fait ailleurs apparaît donc).
 */
export function useDocuments(publicOnly = false) {
  const [docs, setDocs] = useState<DocItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);
  /** id → progression 0..1 des téléchargements en cours */
  const [progress, setProgress] = useState<Record<string, number>>({});
  const busy = useRef<Set<string>>(new Set());

  const load = useCallback(async () => {
    try {
      const res = await fetchDocuments(publicOnly);
      setDocs(res.docs);
      setFromCache(res.fromCache);
      setError(null);
    } catch (e) {
      setError(isNetworkError(e) ? 'Hors ligne : aucune copie locale de la liste.' : 'Impossible de charger les documents.');
    } finally {
      setLoading(false);
    }
  }, [publicOnly]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const download = useCallback(async (doc: DocItem) => {
    if (busy.current.has(doc.id)) return;
    busy.current.add(doc.id);
    setProgress((p) => ({ ...p, [doc.id]: 0 }));
    try {
      const uri = await downloadDocument(doc, (r) => setProgress((p) => ({ ...p, [doc.id]: r })));
      setDocs((all) => all.map((d) => (d.id === doc.id ? { ...d, available: true, localUri: uri } : d)));
    } catch (e) {
      Alert.alert(
        'Téléchargement impossible',
        e instanceof ApiError && e.status === 0 ? 'Pas de connexion. Réessayez une fois en ligne.' : 'Le fichier n’a pas pu être téléchargé.',
      );
    } finally {
      busy.current.delete(doc.id);
      setProgress((p) => {
        const { [doc.id]: _done, ...rest } = p;
        return rest;
      });
    }
  }, []);

  return { docs, loading, error, fromCache, progress, reload: load, download };
}
