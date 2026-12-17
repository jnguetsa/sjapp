-- =====================================================================================
-- SJDOC — base SQLite de l'application mobile (React Native : expo-sqlite ou op-sqlite)
-- Schéma v1  ·  PRAGMA user_version = 1
--
-- Rôle de cette base : un CACHE du serveur, jamais la source de vérité.
--   • historique des conversations (lisible hors ligne), synchronisé par curseur (GET /sync)
--   • questions envoyées hors ligne (file d'attente rejouée au retour du réseau)
--   • catalogue des documents visibles et fichiers téléchargés sur le téléphone
--   • espaces de l'utilisateur (affichage hors ligne)
--
-- Ce qui N'Y VA PAS :
--   • les jetons (accessToken, refreshToken) → stockage sécurisé du système
--     (expo-secure-store / react-native-keychain : Keychain iOS, Keystore Android) ;
--   • le contenu des documents → fichiers sur le disque, seul leur chemin est ici.
--
-- Choix d'optimisation :
--   • dates en INTEGER (millisecondes epoch) : compactes, tri et index rapides ;
--   • booléens en INTEGER 0/1 avec CHECK ;
--   • citations en JSON dans la ligne du message : toujours lues avec lui, jamais filtrées
--     → pas de table ni de jointure en plus ;
--   • user_id partout : plusieurs comptes sur un même téléphone, et effacement propre
--     à la déconnexion (DELETE … WHERE user_id = ?) ;
--   • STRICT : types vérifiés par SQLite (3.37+, inclus dans expo-sqlite et op-sqlite).
-- =====================================================================================

PRAGMA journal_mode = WAL;        -- lectures pendant une écriture (synchro en tâche de fond)
PRAGMA synchronous = NORMAL;      -- sûr avec WAL, nettement plus rapide que FULL
PRAGMA foreign_keys = ON;         -- À RÉACTIVER À CHAQUE OUVERTURE de la base (réglage par connexion)
PRAGMA temp_store = MEMORY;

-- -------------------------------------------------------------------------------------
-- 1. Synchronisation : un curseur par compte
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sync_state (
  user_id        INTEGER PRIMARY KEY,                -- sub du JWT SJDOC
  cursor         INTEGER NOT NULL DEFAULT 0,         -- à renvoyer comme ?since= ; 0 = tout
  last_sync_at   INTEGER                             -- dernière synchro réussie (ms)
) STRICT;

-- -------------------------------------------------------------------------------------
-- 2. Conversations (miroir de ConversationView)
--    deleted: true reçu du serveur → on SUPPRIME la ligne (les messages suivent : CASCADE)
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS conversations (
  id                TEXT    PRIMARY KEY,             -- UUID (généré par le client à la création)
  user_id           INTEGER NOT NULL,
  title             TEXT    NOT NULL DEFAULT '',
  saved             INTEGER NOT NULL DEFAULT 0 CHECK (saved IN (0, 1)),   -- ★
  context_reset_at  INTEGER,                         -- « Réinitialiser le contexte »
  created_at        INTEGER NOT NULL,
  updated_at        INTEGER NOT NULL,
  version           INTEGER NOT NULL DEFAULT 0       -- version serveur : ignorer une version plus ancienne
) STRICT;

-- Liste « récentes » et onglet « ★ enregistrées »
CREATE INDEX IF NOT EXISTS conv_par_date   ON conversations (user_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS conv_enregistre ON conversations (user_id, updated_at DESC) WHERE saved = 1;

-- -------------------------------------------------------------------------------------
-- 3. Messages (miroir de MessageView)
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
  id               TEXT    PRIMARY KEY,              -- UUID ; pour une question, généré par le client
  conversation_id  TEXT    NOT NULL REFERENCES conversations (id) ON DELETE CASCADE,
  user_id          INTEGER NOT NULL,
  role             TEXT    NOT NULL CHECK (role IN ('user', 'assistant')),
  reply_to         TEXT,                             -- pour une réponse : id de la question
  content          TEXT    NOT NULL DEFAULT '',
  status           TEXT    NOT NULL DEFAULT 'complete'
                   CHECK (status IN ('complete', 'generating', 'stopped', 'failed')),
  refused          INTEGER NOT NULL DEFAULT 0 CHECK (refused IN (0, 1)),
  citations_json   TEXT    NOT NULL DEFAULT '[]'     -- [{label, page, section, document_id, space_id}]
                   CHECK (json_valid(citations_json)),
  created_at       INTEGER NOT NULL,
  version          INTEGER NOT NULL DEFAULT 0
) STRICT;

-- Affichage d'une conversation dans l'ordre
CREATE INDEX IF NOT EXISTS msg_par_conv ON messages (conversation_id, created_at);

-- -------------------------------------------------------------------------------------
-- 4. File d'attente : questions écrites hors ligne
--    Rejouées avec le MÊME id : le serveur est idempotent (ni doublon, ni seconde réponse).
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS outbox (
  message_id       TEXT    PRIMARY KEY,              -- = id de la question (MessageIn.id)
  conversation_id  TEXT    NOT NULL,
  user_id          INTEGER NOT NULL,
  payload_json     TEXT    NOT NULL CHECK (json_valid(payload_json)),   -- corps de la requête
  attempts         INTEGER NOT NULL DEFAULT 0,
  next_attempt_at  INTEGER NOT NULL,                 -- reprise espacée (1 s, 2 s, 4 s … 5 min max)
  last_error       TEXT,
  created_at       INTEGER NOT NULL
) STRICT;

CREATE INDEX IF NOT EXISTS outbox_a_envoyer ON outbox (user_id, next_attempt_at);

-- -------------------------------------------------------------------------------------
-- 5. Espaces de l'utilisateur (GET /sjdoc/rbac/me/espaces) : affichage hors ligne
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS espaces (
  user_id      INTEGER NOT NULL,
  id_espace    INTEGER NOT NULL,                     -- 0 = corpus commun
  name         TEXT    NOT NULL,
  parent_id    INTEGER,
  active       INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  roles_json   TEXT    NOT NULL DEFAULT '[]' CHECK (json_valid(roles_json)),
  fetched_at   INTEGER NOT NULL,
  PRIMARY KEY (user_id, id_espace)
) STRICT, WITHOUT ROWID;

-- -------------------------------------------------------------------------------------
-- 6. Catalogue des documents visibles (GET /api/v1/documents, /public/documents)
--    Par compte : deux comptes ne voient pas les mêmes documents.
--    user_id = 0 : visiteur sans compte (corpus commun seulement).
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS documents (
  user_id      INTEGER NOT NULL,
  id           TEXT    NOT NULL,                     -- UUID du document
  source       TEXT    NOT NULL,                     -- nom affiché
  media_type   TEXT    NOT NULL,
  space_id     INTEGER NOT NULL,
  public       INTEGER NOT NULL DEFAULT 0 CHECK (public IN (0, 1)),
  size_bytes   INTEGER,
  updated_at   INTEGER NOT NULL,                     -- date serveur : détecte une nouvelle version
  fetched_at   INTEGER NOT NULL,
  PRIMARY KEY (user_id, id)
) STRICT, WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS doc_par_espace ON documents (user_id, space_id, source);

-- -------------------------------------------------------------------------------------
-- 7. Fichiers téléchargés sur le téléphone
--    Le fichier est sur le disque (expo-file-system) ; ici seulement son chemin et son état.
--    bytes_done : reprise d'un téléchargement coupé (en-tête Range accepté par le RAG).
-- -------------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS downloads (
  user_id              INTEGER NOT NULL,
  document_id          TEXT    NOT NULL,
  local_uri            TEXT    NOT NULL,             -- file://… dans le dossier de l'application
  state                TEXT    NOT NULL DEFAULT 'partial' CHECK (state IN ('partial', 'complete')),
  bytes_done           INTEGER NOT NULL DEFAULT 0,
  size_bytes           INTEGER,
  document_updated_at  INTEGER NOT NULL,             -- si documents.updated_at est plus récent : « mise à jour disponible »
  downloaded_at        INTEGER,
  PRIMARY KEY (user_id, document_id)
) STRICT, WITHOUT ROWID;

PRAGMA user_version = 1;


-- =====================================================================================
-- REQUÊTES TYPES (à mettre dans le code, avec des paramètres liés « ? »)
-- =====================================================================================

-- A. Appliquer un lot de GET /sync — dans UNE transaction (BEGIN … COMMIT) : rapide et atomique.
--    Le WHERE sur version ignore une donnée plus ancienne arrivée en retard.
--
-- INSERT INTO conversations (id, user_id, title, saved, context_reset_at, created_at, updated_at, version)
-- VALUES (?, ?, ?, ?, ?, ?, ?, ?)
-- ON CONFLICT (id) DO UPDATE SET
--   title = excluded.title, saved = excluded.saved, context_reset_at = excluded.context_reset_at,
--   updated_at = excluded.updated_at, version = excluded.version
-- WHERE excluded.version >= conversations.version;
--
-- (deleted = true)  DELETE FROM conversations WHERE id = ? AND user_id = ?;   -- messages : CASCADE
--
-- INSERT INTO messages (id, conversation_id, user_id, role, reply_to, content, status, refused,
--                       citations_json, created_at, version)
-- VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
-- ON CONFLICT (id) DO UPDATE SET
--   content = excluded.content, status = excluded.status, refused = excluded.refused,
--   citations_json = excluded.citations_json, version = excluded.version
-- WHERE excluded.version >= messages.version;
--
-- UPDATE sync_state SET cursor = ?, last_sync_at = ? WHERE user_id = ?;
-- (has_more = true → rappeler GET /sync?since=<nouveau curseur> tout de suite)

-- B. Écran « historique »
-- SELECT id, title, saved, updated_at FROM conversations
-- WHERE user_id = ? ORDER BY updated_at DESC LIMIT 30 OFFSET ?;

-- C. Ouvrir une conversation
-- SELECT id, role, content, status, refused, citations_json, created_at FROM messages
-- WHERE conversation_id = ? ORDER BY created_at;

-- D. Question hors ligne : insérer le message (status 'generating' côté affichage) ET la ligne outbox
--    dans la même transaction ; au retour du réseau :
-- SELECT message_id, conversation_id, payload_json FROM outbox
-- WHERE user_id = ? AND next_attempt_at <= ? ORDER BY created_at LIMIT 10;
--    succès → DELETE FROM outbox WHERE message_id = ?;
--    échec  → UPDATE outbox SET attempts = attempts + 1, next_attempt_at = ?, last_error = ? WHERE message_id = ?;

-- E. Déconnexion (téléphone partagé) : tout effacer pour ce compte + supprimer les fichiers de downloads
-- DELETE FROM conversations WHERE user_id = ?;   -- messages : CASCADE
-- DELETE FROM outbox     WHERE user_id = ?;
-- DELETE FROM espaces    WHERE user_id = ?;
-- DELETE FROM documents  WHERE user_id = ?;
-- DELETE FROM downloads  WHERE user_id = ?;      -- après avoir effacé les fichiers local_uri
-- DELETE FROM sync_state WHERE user_id = ?;

-- F. Place libérée après de grosses suppressions (à lancer rarement, p. ex. au démarrage)
-- PRAGMA optimize;
