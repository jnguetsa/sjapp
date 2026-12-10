# Contrat d'API attendu par l'app mobile SJDoc

L'app appelle votre backend NestJS (`EXPO_PUBLIC_API_URL`). **Ce contrat est celui que j'ai supposé** : adaptez le
backend à ces routes, ou ajustez les services (`src/services/*.ts`) à vos routes existantes. Tout est en JSON,
sauf les fichiers. Les routes protégées reçoivent `Authorization: Bearer <accessToken>`.

## Authentification

| Route | Corps | Réponse |
|---|---|---|
| `POST /auth/mobile/google` | `{ "idToken": "…" }` | `200 { accessToken, refreshToken }` |
| | | `403` ou `{ code: "AUCUN_ESPACE" }` → l'app affiche l'écran « Aucun espace attribué » |
| `POST /auth/refresh` | `{ "refreshToken": "…" }` | `200 { accessToken, refreshToken? }` ; `401` si refusé |

Sur un `401` d'une route protégée, l'app tente **une** fois `/auth/refresh` puis rejoue la requête ; si le
renouvellement échoue, la session est effacée et l'utilisateur revient à l'écran de connexion.

## Profil

| Route | Réponse |
|---|---|
| `GET /me` | `{ id, name, email, space, school, termsAcceptedVersion: "1.0" \| null }` |
| `POST /me/terms` `{ "version": "1.0" }` | `204` |

`termsAcceptedVersion` doit valoir `"1.0"` (constante `TERMS_VERSION` dans `src/services/auth.ts`) pour que l'app
saute l'écran « Conditions ».

## Documents

| Route | Réponse |
|---|---|
| `GET /documents` | `Document[]` (documents des espaces de l'utilisateur) |
| `GET /public/documents` | `Document[]` — **sans authentification** (corpus public) |
| `GET /documents/:id/file` | le fichier (PDF ou image), `Content-Type` correspondant |
| `GET /public/documents/:id/file` | idem, sans authentification |

```json
{
  "id": "doc_123",
  "title": "All about RAG.pdf",
  "mimeType": "application/pdf",
  "sizeBytes": 2516582,
  "pages": 24,
  "space": "L4 ISI",
  "updatedAt": "2026-11-12T08:30:00Z",
  "isPublic": false
}
```

## Chat (RAG)

`POST /chat` `{ "question": "…", "scopeId": "all" | "l4isi" | "public" }` →

```json
{
  "sections": [
    {
      "title": "Recherche hybride ciblée",
      "text": "Le moteur combine recherche lexicale et\nvectorielle dans vos espaces autorisés.",
      "sources": [
        { "id": "s1", "doc": "All about RAG.pdf", "page": 12, "documentId": "doc_123" }
      ]
    }
  ]
}
```

- `documentId` est **indispensable** : c'est lui qui permet au visualiseur d'ouvrir le bon fichier à la bonne page.
- Une réponse simple = une seule section sans `title`.
- Les identifiants de périmètre (`scopeId`) sont ceux de `src/types/chat.ts` (`SCOPES`) ; à remplacer par une route
  `GET /scopes` quand vous voudrez les piloter côté serveur.

## Pas encore branché (données de démonstration)

- Historique des conversations (`GET /conversations`) — écran 12.
- Recherche hybride (`GET /search?q=…&scope=…`) — écran 11.
- Notifications — écran 04.
