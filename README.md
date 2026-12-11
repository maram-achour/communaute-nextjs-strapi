# Communauté Le Revenu — Test technique Full Stack

Espace communautaire (discussions, réponses) : **Next.js 15 (App Router) + React 19 + TypeScript + Tailwind 4** pour le frontend, **Strapi v5 + PostgreSQL** pour le backend (API REST).

```
backend/    Strapi v5 (TypeScript) — Content Types, controllers, services, policies, permissions, seed, tests Jest
frontend/   Next.js — pages, composants, client API typé, Server Actions, tests Vitest
docker-compose.yml   PostgreSQL + Strapi + Next.js
```

## Lancement

### Option A — Docker (le plus simple)
```bash
cp .env.example .env        # puis remplacer les « changeme » (openssl rand -base64 32)
docker compose up --build
```
Frontend : http://localhost:3000 · Admin Strapi : http://localhost:1337/admin (créer le 1er administrateur).

### Option B — Local (Node 20 ou 22)
```bash
# 1) Backend — PostgreSQL local OU SQLite (rien à installer)
cd backend
cp .env.example .env         # remplacer les « changeme »
#   SQLite : mettre DATABASE_CLIENT=sqlite dans .env
npm install
npm run develop              # http://localhost:1337

# 2) Frontend (autre terminal)
cd frontend
cp .env.example .env.local
npm install
npm run dev                  # http://localhost:3000
```
> Le sujet impose **PostgreSQL** ; **SQLite** reste possible (même code, une variable d'environnement) pour un test rapide.

### Données de démonstration
Avec `SEED_DEMO_DATA=true` (défaut de `.env.example`), Strapi crée au démarrage 11 catégories (celles de la maquette), 5 utilisateurs, 8 discussions et leurs réponses. Le seed est **idempotent** (il ne fait rien si des catégories existent déjà).
Comptes : `marie.l`, `thomas.b`, `sophie.d`, `karim.m`, `redaction` — mot de passe `Demo1234!` (menu « Se connecter »).

### Tests
```bash
cd backend  && npm test          # 13 tests d'intégration (Strapi réel + SQLite jetable)
cd frontend && npm test          # 15 tests (validation, composants, Server Actions)
cd frontend && npm run typecheck
```
Couverts : validation d'une discussion (limites 9/10 caractères), refus de publication non authentifiée, protection contre l'usurpation d'auteur (discussion **et** réponse), absence de fuite d'e-mail, pagination/filtre/404, affichage des discussions.

## Fonctionnalités
- **Accueil** : discussions issues de l'API (titre, auteur, catégorie, nb de réponses, date), filtre par catégorie, tri par date, pagination, recherche, lien vers le détail.
- **Détail** `/discussions/[slug]` : URL propre (`titre-normalise-a1b2c3`), contenu, auteur, date, catégorie, réponses, formulaire de réponse.
- **Création** `/discussions/new` : titre ≥ 10 caractères, contenu obligatoire, catégorie, type question/discussion ; erreurs affichées ; redirection vers la nouvelle discussion.
- **Utilisateurs / permissions** : plugin Users & Permissions, JWT.

## Architecture backend (Strapi)
| Entité | Champs / relations |
|---|---|
| `Category` | name (unique), slug (uid), description, color, `discussions` (1-N) |
| `Discussion` | title (min 10), slug (uid), content, type (enum), `author` → User, `category` → Category, `replies` (1-N) |
| `Reply` | content, `author` → User, `discussion` → Discussion |

- **Routes** : `GET /api/categories`, `GET /api/discussions` (`pagination[page|pageSize]`, `sort=createdAt:asc|desc`, `category`, `search`), `GET /api/discussions/:slug`, `POST /api/discussions`, `POST /api/discussions/:slug/replies`. Aucune route de modification/suppression n'est exposée.
- **Controllers/services personnalisés** (Document Service API) : pagination, tri et filtre en base ; `populate` **explicite et minimal** (auteur = `username` uniquement, jamais d'e-mail) ; réponse sous forme de **DTO** maîtrisé et non d'entité brute ; nombre de réponses via `populate[replies][count]` (pas de N+1).
- **Validation métier côté Strapi** (`src/utils/rules.ts`), indépendante du frontend → `ValidationError` HTTP 400 au format `details.errors[{path,message}]`, doublée par les contraintes du schéma.
- **Autorisation à trois niveaux** : (1) permissions Users & Permissions **versionnées dans le code** (`src/seed/permissions.ts`, idempotent) : Public = lecture, Authenticated = lecture + création ; (2) policy `global::is-authenticated` sur les routes d'écriture ; (3) controller : `author` est **toujours** `ctx.state.user`, tout `author` envoyé est ignoré.
- Erreurs HTTP cohérentes : 400 validation, 401/403 authentification, 404 slug inconnu.
- `draftAndPublish` désactivé : une discussion est publiée dès sa création ; la « date de publication » est `createdAt`.

## Architecture frontend (Next.js)
- **Server Components par défaut** (pages, liste, cartes, fil de réponses) : données chargées côté serveur, HTML complet pour le SEO, peu de JS. **Client Components** uniquement pour l'interaction : `DiscussionForm`, `ReplyForm`, `AccountMenu`.
- **Appels à Strapi centralisés et typés** dans `src/lib/strapi.ts` (+ `types.ts`) ; l'URL de Strapi n'est lue que côté serveur.
- **Mutations par Server Actions** (`src/app/actions.ts`) : validation UX → appel Strapi avec le JWT → mapping des erreurs Strapi vers les champs. Le **JWT est stocké dans un cookie httpOnly**, illisible par le JavaScript du navigateur. Même si le frontend était contourné, Strapi refuse (voir tests).
- **Rendu et actualisation** : les lectures publiques passent par le Data Cache de `fetch` (`revalidate` 30 s pour les discussions, 1 h pour les catégories) avec des **tags** (`discussions`, `discussion:<slug>`, `categories`). Après une publication, la Server Action appelle `revalidateTag` : liste et compteur de réponses sont à jour immédiatement, sans polling. Les requêtes authentifiées ne sont jamais mises en cache.
- États : `loading.tsx` (squelettes), `error.tsx` (réessayer), `not-found.tsx`, état vide de la liste.
- Interface fidèle à la maquette : fond `#f5f5f7`, cartes arrondies, rouge `#EB0F0F`, Playfair Display + Inter, 3 colonnes sur desktop, catégories défilantes sur mobile.
- **Aucune bibliothèque d'UI ajoutée** (Tailwind + composants maison). Dépendances de test uniquement : Vitest, Testing Library, jsdom.

## Limites connues / pistes d'évolution
- Pas d'inscription ni de mot de passe oublié (hors périmètre) : comptes de démo uniquement. En production, désactiver l'inscription publique de Users & Permissions.
- Pas de rate limiting ni d'anti-spam ; contenu en texte brut (pas de mise en forme, mais pas de risque XSS).
- Index DB supplémentaires (`createdAt`, `category_id`) à ajouter par migration si le volume augmente.
- Bonus non réalisés : votes « Utile », meilleure réponse, profil, Playwright. Mode sombre de la maquette non repris.
- Les polices viennent de Google Fonts (`next/font`) : le build nécessite un accès à fonts.googleapis.com.
- Un slug inconnu affiche la page 404 avec un statut HTTP 200 (effet du streaming avec `loading.tsx`) ; la page est marquée `noindex`.
