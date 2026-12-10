import * as FileSystem from 'expo-file-system/legacy';
import { ApiError, API_BASE_URL, api, authHeader, isNetworkError } from './api';
import type { DocItem } from '@/types/document';

/** Forme renvoyée par GET /documents et GET /public/documents (voir docs/API_CONTRACT.md) */
interface ApiDocument {
  id: string;
  title: string;
  mimeType: string;
  sizeBytes: number;
  pages?: number;
  space: string;
  updatedAt: string;
  isPublic?: boolean;
}

const ROOT = `${FileSystem.documentDirectory}sjdoc/`;
const FILES = `${ROOT}files/`;
const cacheFile = (publicOnly: boolean) => `${ROOT}${publicOnly ? 'public' : 'documents'}.json`;
const RECENTS_FILE = `${ROOT}recents.json`;

async function ensureDirs() {
  const info = await FileSystem.getInfoAsync(FILES);
  if (!info.exists) await FileSystem.makeDirectoryAsync(FILES, { intermediates: true });
}

const extFor = (mime: string) => (mime === 'application/pdf' ? 'pdf' : mime === 'image/png' ? 'png' : mime.startsWith('image/') ? 'jpg' : 'bin');
export const localPathFor = (doc: Pick<DocItem, 'id' | 'mime'>) => `${FILES}${doc.id}.${extFor(doc.mime ?? 'application/pdf')}`;

const frDate = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const frSize = (bytes: number) => `${(bytes / 1048576).toFixed(1).replace('.', ',')} Mo`;

function toDocItem(d: ApiDocument, isPublicList: boolean): DocItem {
  const space = d.isPublic || isPublicList ? 'Public' : d.space;
  const tail = d.pages ? `${d.pages} pages` : frDate(d.updatedAt);
  return {
    id: d.id,
    title: d.title,
    type: d.mimeType.startsWith('image/') ? 'img' : 'pdf',
    mime: d.mimeType,
    pages: d.pages,
    isPublic: d.isPublic || isPublicList,
    space,
    meta: `${space} • ${frSize(d.sizeBytes)} • ${tail}`,
    sheetMeta: d.pages ? `${space} • ${frSize(d.sizeBytes)} • ${d.pages} pages • ${frDate(d.updatedAt)}` : undefined,
    available: false,
  };
}

async function readJson<T>(path: string): Promise<T | null> {
  try {
    const info = await FileSystem.getInfoAsync(path);
    if (!info.exists) return null;
    return JSON.parse(await FileSystem.readAsStringAsync(path)) as T;
  } catch {
    return null;
  }
}

/** Marque les documents déjà présents sur le téléphone (available + localUri). */
async function withLocalStatus(docs: DocItem[]): Promise<DocItem[]> {
  return Promise.all(
    docs.map(async (d) => {
      const path = localPathFor(d);
      const info = await FileSystem.getInfoAsync(path);
      return info.exists ? { ...d, available: true, localUri: path } : { ...d, available: false, localUri: undefined };
    }),
  );
}

/**
 * Liste des documents : réseau d'abord (puis copie en cache), cache si hors ligne.
 * `publicOnly` : corpus public, sans compte.
 */
export async function fetchDocuments(publicOnly = false): Promise<{ docs: DocItem[]; fromCache: boolean }> {
  await ensureDirs();
  try {
    const raw = await api<ApiDocument[]>(publicOnly ? '/public/documents' : '/documents', { auth: !publicOnly });
    FileSystem.writeAsStringAsync(cacheFile(publicOnly), JSON.stringify(raw)).catch(() => undefined);
    return { docs: await withLocalStatus(raw.map((d) => toDocItem(d, publicOnly))), fromCache: false };
  } catch (e) {
    if (!isNetworkError(e)) throw e;
    const cached = await readJson<ApiDocument[]>(cacheFile(publicOnly));
    if (!cached) throw e;
    return { docs: await withLocalStatus(cached.map((d) => toDocItem(d, publicOnly))), fromCache: true };
  }
}

/** Télécharge le fichier sur le téléphone ; renvoie son chemin. `onProgress` reçoit 0 → 1. */
export async function downloadDocument(
  doc: Pick<DocItem, 'id' | 'mime' | 'isPublic'>,
  onProgress?: (ratio: number) => void,
): Promise<string> {
  await ensureDirs();
  if (!API_BASE_URL) throw new ApiError(0, 'EXPO_PUBLIC_API_URL n’est pas définie.');
  const path = localPathFor(doc);
  const url = `${API_BASE_URL}/${doc.isPublic ? 'public/' : ''}documents/${doc.id}/file`;
  const headers = doc.isPublic ? {} : await authHeader();

  const task = FileSystem.createDownloadResumable(url, path, { headers }, (p) => {
    if (p.totalBytesExpectedToWrite > 0) onProgress?.(p.totalBytesWritten / p.totalBytesExpectedToWrite);
  });
  try {
    const result = await task.downloadAsync();
    if (!result || result.status !== 200) {
      await FileSystem.deleteAsync(path, { idempotent: true });
      throw new ApiError(result?.status ?? 0, 'Téléchargement impossible.');
    }
    return path;
  } catch (e) {
    await FileSystem.deleteAsync(path, { idempotent: true }).catch(() => undefined);
    if (e instanceof ApiError) throw e;
    throw new ApiError(0, 'Téléchargement impossible (réseau).');
  }
}

export async function deleteLocalCopy(doc: Pick<DocItem, 'id' | 'mime'>): Promise<void> {
  await FileSystem.deleteAsync(localPathFor(doc), { idempotent: true });
}

/* ───────────── Consultés récemment ───────────── */

export async function getRecents(): Promise<string[]> {
  return (await readJson<string[]>(RECENTS_FILE)) ?? [];
}

export async function recordOpened(id: string): Promise<void> {
  await ensureDirs();
  const next = [id, ...(await getRecents()).filter((x) => x !== id)].slice(0, 10);
  await FileSystem.writeAsStringAsync(RECENTS_FILE, JSON.stringify(next)).catch(() => undefined);
}

/** Chemin du fichier s'il est déjà sur le téléphone, sinon null. */
export async function localUriIfExists(doc: Pick<DocItem, 'id' | 'mime'>): Promise<string | null> {
  const path = localPathFor(doc);
  const info = await FileSystem.getInfoAsync(path);
  return info.exists ? path : null;
}
