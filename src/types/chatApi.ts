import type { AnswerSection } from '@/types/chat';

export const formatTime = (d = new Date()) =>
  `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/**
 * MOCK : simule la réponse de l'IA. À remplacer par l'appel à votre backend, par exemple :
 *   POST `${API_URL}/chat`  { question, scopeId }  →  { sections: AnswerSection[] }
 * avec l'en-tête `Authorization: Bearer <accessToken>` (voir services/session.ts).
 * Le `signal` permet d'interrompre la requête (bouton « Arrêter »).
 */
export function askQuestion(question: string, scopeId: string, signal?: AbortSignal): Promise<AnswerSection[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      if (/connexion|hors ligne/i.test(question)) {
        resolve([
          {
            text: 'Oui, si vous l’avez téléchargé.',
            sources: [{ id: 's6', doc: 'Cahier_Charges.pdf', page: 6 }],
          },
        ]);
        return;
      }
      resolve([
        {
          title: 'Recherche hybride ciblée',
          text: 'Le moteur combine recherche lexicale et\nvectorielle dans vos espaces autorisés.',
          sources: [{ id: 's1', doc: 'All about RAG.pdf', page: 12 }],
        },
        {
          title: 'Vérification directe des preuves',
          text: 'Chaque passage cité renvoie vers sa page\net reste lisible hors ligne en local.',
          sources: [
            { id: 's2', doc: 'Cahier_Charges.pdf', page: 2 },
            { id: 's3', doc: 'Guide_SQLite.pdf', page: 7 },
          ],
        },
      ]);
    }, 1400);

    signal?.addEventListener('abort', () => {
      clearTimeout(timer);
      const err = new Error('Aborted');
      err.name = 'AbortError';
      reject(err);
    });
  });
}
