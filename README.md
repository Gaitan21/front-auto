# 🛠️ Autori-Cambi — Marketplace de pièces automobiles

**Marketplace e-commerce** dédié à la vente de pièces auto neuves et d'occasion entre particuliers / professionnels (vendeurs). Plateforme fullstack **Next.js 13 (App Router) + TypeScript + Tailwind**, back-end **Spring Boot 3 + PostgreSQL** (hébergé sur Render), avec **double compatibilité Supabase**.

- 🏷️ **Catalogage** : Pièces → Catégories → Marques → Véhicules (compatibilités)
- 👥 **3 rôles utilisateurs** : Acheteur, Vendeur, Admin
- 🔐 **Sécurité JWT** via Spring Security (Bearer Token)
- 💳 **Paiement Stripe** (compte Connect vendeur)
- 🚚 **Suivi livraison**, messagerie interne, wishlist

---

## 📦 Stack technique

### Frontend (ce repo `front/`)
| Catégorie | Technologie |
|---|---|
| **Framework** | Next.js **13.5** (App Router, Server Components + `"use client"`) |
| **Langage** | TypeScript 5.2 |
| **Styling** | Tailwind CSS 3.3 + `tailwind-animate` + `class-variance-authority` (shadcn style) |
| **UI primitives** | Radix UI (Dropdown, Tabs, Dialog, Toasts…) |
| **Icons** | `lucide-react` |
| **Forms & validation** | `react-hook-form` + `zod` |
| **Charts** | `recharts` (stats admin / vendeur) |
| **Notifications** | `sonner` (toast) |
| **Autres dépendances** | `@supabase/supabase-js` (mode fallback), `date-fns`, `embla-carousel-react`, `vaul`, `cmdk`, `next-themes` |

### Backend (repo séparé, Java)
- **Spring Boot 3 + Java 17** (contrôles REST : `/api/*`)
- **Spring Security 6 + JWT** (`@PreAuthorize` sur les routes admin)
- **Spring Data JPA** + **PostgreSQL**
- **Stripe** Connect + Payment Intents
- **Lombok** + DTO pattern (`SellerDto`, `UserDto`…)

### Base de données
- **PostgreSQL** (hébergée par Supabase *et/ou* instance liée au Spring Boot Render)
- 13 tables SQL documentées dans [lib/types/database.ts](file:///c:/Users/dell/Music/front/lib/types/database.ts)

---

## ⚙️ Installation et variables d'environnement

```bash
# 1. Installer les dépendances (Node 18+)
npm.cmd install   # PowerShell Windows : prefer .cmd pour éviter PsScript blocking

# 2. Configurer les variables d'environnement → copier le .env.example
cp .env.example .env.local
# Puis remplir les clés
```

### `.env.local` (obligatoire)
```dotenv
# =============== BACKEND ===============
# Mode du backend : "springboot" (API Java Spring) OU "supabase" (BD directe via client JS)
NEXT_PUBLIC_BACKEND_TYPE=springboot

# URL de l'API Spring Boot (utilisée EN PREMIER, contourne le proxy Next)
NEXT_PUBLIC_SPRING_BOOT_API_URL=https://franky-api.onrender.com

# URL du front (pour le proxy /api/proxy en fallback CORS)
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> ℹ️ **Stratégie d'appel API Spring Boot** : Le front tente d'abord un **appel HTTP DIRECT** vers `NEXT_PUBLIC_SPRING_BOOT_API_URL` (comme dans Swagger). Si CORS bloque → fallback automatique vers **le proxy Next `/api/proxy/...`** qui, lui, stream la requête depuis le serveur Next (pas de CORS). Voir [springBootRequest](file:///c:/Users/dell/Music/front/lib/client-data-access.ts#L4-L62).

### Variables Spring Security (requises côté backend Java, *pas dans le front*)
```dotenv
# Backend Spring Boot (fichier application.properties application.yml du repo Java)
spring.security.jwt.secret-key=...
stripe.secret-key=sk_test_xxx
stripe.webhook-secret-key=whsec_xxx
```

---

## 🚀 Scripts NPM disponibles

| Commande | Description |
|---|---|
| `npm run dev` | Lance le serveur développement Next sur **http://localhost:3000** (HMR activé) |
| `npm run build` | Build production → dossier `.next/standalone` (output standalone pour déploiement facile) |
| `npm start` | Démarre le serveur buildé en mode production |
| `npm run lint` | Exec `next lint` (ESLint preset Next, warnings non bloquants en build) |
| `npm run typecheck` | Vérif TypeScript `tsc --noEmit` (⚠️ à lancer avant commit!) |

---

## 📂 Structure de fichiers (Arborescence)

```
front/
├─ app/                                         ← Next.js App Router (pages + routes API)
│  ├─ page.tsx                                  ← 🏠 Accueil : marques populaires, pièces mises en avant
│  ├─ layout.tsx                                ← Layout global : Header + Toasts <Sonner> + AuthProvider
│  ├─ not-found.tsx                             ← Page 404
│  │
│  ├─ auth/
│  │   ├─ connexion/page.tsx                    ← 🎯 Login Email/Mot de passe (POST /api/auth/login)
│  │   └─ inscription/page.tsx                  ← 📝 Création compte acheteur (POST /api/auth/register)
│  │
│  ├─ compte/page.tsx                           ← 👤 Espace utilisateur : commandes / favoris / messages / retours / infos
│  ├─ messagerie/page.tsx                       ← 💬 Messages entre acheteurs et vendeurs
│  ├─ panier/page.tsx                           ← 🛒 Panier + passage commande
│  ├─ paiement/page.tsx                         ← 💳 Checkout Stripe
│  ├─ commande/page.tsx                         ← 📋 Historique des commandes (acheteur)
│  │
│  ├─ pieces/
│  │   ├─ page.tsx                              ← 🔎 Catalogue pièces (filtres : catégorie/état/price)
│  │   ├─ [categorie]/page.tsx                  ← Catalogue filtré par slug catégorie
│  │   └─ [id]/page.tsx                         ← 🔧 Fiche détaillée pièce : photos, vendeur, compatibilité, avis
│  │
│  ├─ marques/
│  │   ├─ page.tsx                              ← 🏢 Annuaire des marques
│  │   └─ [marque]/[modele]/page.tsx            ← Liste véhicules → pièces compatibles
│  │
│  ├─ vendeur/
│  │   ├─ dashboard/page.tsx                    ← 🟢 Dashboard vendeur (ONGLETS : Annonces / Catégories / Marques / Véhicules)
│  │   └─ annonces/nouvelle/page.tsx            ← ➕ Formulaire création annonce (vendeur uniquement)
│  │
│  ├─ admin/
│  │   ├─ page.tsx                              ← 🔴 Panel Admin : stats · Vendeurs · Users · Annonces · Catégories · Marques · Véhicules
│  │   ├─ categories/page.tsx                   ← 📁 CRUD des catégories (arbre parent/enfant)
│  │   ├─ brands/page.tsx                       ← 🏢 CRUD des marques (logo, slug, pays, populaire)
│  │   ├─ vehicles/page.tsx                     ← 🚗 CRUD des véhicules : Marque → Modèle → Motorisation
│  │   └─ parts/page.tsx                        ← 🔧 CRUD des pièces (modération globale)
│  │
│  └─ api/proxy/[...path]/route.ts              ← 🔄 Route API Next.js : proxy toutes requêtes vers Spring Boot (fallback anti-CORS)
│
├─ components/
│  ├─ layout/
│  │   ├─ header.tsx                            ← Header : logo / searchbar / icons (wishlist/panier) / avatar dropdown
│  │   └─ footer.tsx                            ← Footer légal
│  ├─ ui/                                       ← Composants shadcn : Button, Input, Badge, Dialog, Card, Tabs…
│  ├─ part-card.tsx                             ← Carte pièce (catalogue)
│  └─ seller-badge.tsx                          ← Badge vendeur + note
│
├─ lib/                                         ← Logique partagée (couche métier)
│  ├─ backend-config.ts                         ← ⚙️ getBackendMode, isAdminRole/isSellerRole, URLs API, stockage token JWT
│  ├─ client-data-access.ts                     ← 📡 springBootRequest + fonctions pour CHAQUE endpoint Spring
│  ├─ supabase/
│  │   ├─ client.ts                             ← Client Supabase (mode fallback si BACKEND_TYPE=supabase)
│  │   └─ auth-provider.tsx                     ← 🔐 AuthProvider React : état user + profile + login/register/logout
│  ├─ types/database.ts                         ← 📘 Types TypeScript : DB schema (13 tables) — Source of truth
│  ├─ format.ts                                 ← Helpers: formatPrice, formatCondition…
│  └─ constants.ts                              ← Catégories racine, états pièces… (fallback)
│
├─ next.config.js                               ← output: standalone, images.unoptimized
├─ tailwind.config.ts / postcss.config.js       ← Theme custom, classes utilitaires
├─ tsconfig.json
└─ .env.example
```

---

## 🔐 Authentification & Rôles

### Cycle de vie du token JWT
1. Login via [/auth/connexion](file:///c:/Users/dell/Music/front/app/auth/connexion/page.tsx) → `POST /api/auth/login` côté Spring
2. Spring retourne `{token: "eyJhbG…", user: {id,email,role,nom}}`
3. Le front stocke via [setStoredAuthToken](file:///c:/Users/dell/Music/front/lib/backend-config.ts#L41-L48) :
   - `localStorage['franky-auth-token']` = **JWT Bearer**
   - `localStorage['franky-auth-user']` = profil serialisé
4. **Chaque appel** à `springBootRequest<T>()` injecte **automatiquement** :
   ```http
   Authorization: Bearer <franky-auth-token>
   Content-Type: application/json
   ```

### Rôles utilisateur (normalisés en UPPERCASE)
La couche front **normalise TOUT rôle** (supprime le préfixe `ROLE_` mis par Spring Security). Helper central dans [backend-config.ts](file:///c:/Users/dell/Music/front/lib/backend-config.ts#L14-L29).

| Rôle (normalisé) | Permissions |
|---|---|
| **BUYER** (défaut) | Parle catalogue, panier, commande, messagerie, favoris |
| **SELLER** | + Accès **[vendeur/dashboard](file:///c:/Users/dell/Music/front/app/vendeur/dashboard/page.tsx)** · Publier/modifier/supprimer ses propres annonces · Voir ses stats · **Ne voit PAS les utilisateurs ni la validation vendeurs** |
| **ADMIN** | + Accès **[/admin](file:///c:/Users/dell/Music/front/app/admin/page.tsx)** · CRUD Catégories/Marques/Véhicules · Modérer pièces · **Valider ou refuser les vendeurs en attente** |
| **SUPER_ADMIN** | Même droits que ADMIN + opérations sensibles (défini au niveau Spring uniquement) |

### Guards de navigation
- **Admin non connecté** → **[/admin](file:///c:/Users/dell/Music/front/app/admin/page.tsx#L61-L67)** auto-redirige → `/auth/connexion?next=/admin` + affiche un écran refus avec instructions si le rôle n'est pas ADMIN.
- **Vendeur non validé** → Tentative de publier annonce → rejet avec message tant que `statut !== APPROVED`.

---

## 🗺️ Endpoints Spring Boot utilisés (DTO ↔ mapping Front)

### 🔵 Contrôleur `SellerController` — `@RestController @RequestMapping("/api/sellers")`

| Méthode | Endpoint | Droits requis | Appel front (client-data-access.ts) | Utilisation UI |
|---|---|---|---|---|
| `GET` | `/api/sellers/me` | `@PreAuthorize("hasRole('SELLER')")` | `getMeSellerClient` | Chargement du profil vendeur connecté |
| `GET` | `/api/sellers/{id}` | Public partiel | `getSellerByIdClient` | Fiche vendeur sur une annonce |
| `GET` | `/api/sellers/pending` | **ADMIN ou SUPER_ADMIN** | `getPendingSellersClient` | **Admin → Onglet Vendeurs en attente** |
| `POST` | `/api/sellers` | `isAuthenticated()` | `createSellerClient` | Formulaire "Devenir vendeur" |
| **`PUT`** | **`/api/sellers/{id}/approve`** | **ADMIN ou SUPER_ADMIN** | `approveSellerClient(id)` | 🟢 **Admin → Bouton "Valider"** |

### 👤 Contrôleur `UserController` — `@RestController @RequestMapping("/api/users")`
| Méthode | Endpoint | Droits | Appel front | UI |
|---|---|---|---|---|
| `GET` | `/api/users` | **ADMIN / SUPER_ADMIN** | `getAllUsersClient()` | **Admin → Onglet Utilisateurs** (tous les comptes) |

### 📇 Mapping DTO → État React

#### `SellerDto` Java → `normSellers` (front)
```java
@Data public class SellerDto {
    UUID id;          → sellerId (⚠️ utilisé POUR /approve, PAS userId)
    UUID userId;      → userId  (clef de fusion avec UserDto)
    String email;     → email
    String nomBoutique; → nom_entreprise  ("RAISSA", "Auto Pièces 95"…)
    String telephone; → telephone
    String ville;     → ville
    String siret;     → siret
    String statut;    → statut (UPPERCASE: PENDING / APPROVED / REJECTED)
    BigDecimal noteMoyenne; → noteMoyenne (⭐ 4.2/5)
    Integer totalVentes;  → totalVentes
    LocalDateTime createdAt; → createdAt
}
```

#### `UserDto` Java → `normUsers` (front)
```java
@Data public class UserDto {
    UUID id;            → id (userId)
    String email;       → email
    String nom;         → nom (⚠️ Spring UserDto n'a QUE nom ; PAS de prenom)
    User.Role role;     → role (Enum string ADMIN / SELLER / BUYER)
    LocalDateTime createdAt; → createdAt ("📅 Inscrit le 19/07/2026")
}
```

> ⚠️ **Règle d'Or Admin** : Dans [admin/page.tsx](file:///c:/Users/dell/Music/front/app/admin/page.tsx#L112-L145) la fusion **par `userId`** rassemble en une seule ligne : User (rôle Spring) + Seller (infos pro). De plus **appels indépendants** (non Promise.all) : si `/api/users` plante 500 → les vendeurs en attente `/api/sellers/pending` continuent de s'afficher.

### Pièces / Catégories / Marques / Véhicules
| Contrôleur Spring (existant côté Java) | Endpoints CRUD | Page dédiée front |
|---|---|---|
| `CategoryController` | `/api/categories` · `/{id}` | [admin/categories](file:///c:/Users/dell/Music/front/app/admin/categories/page.tsx) |
| `BrandController` | `/api/brands` · `/{id}` | [admin/brands](file:///c:/Users/dell/Music/front/app/admin/brands/page.tsx) |
| `VehicleController` | `/api/vehicles` · `/{id}` · `/by-brand/{brandId}` | [admin/vehicles](file:///c:/Users/dell/Music/front/app/admin/vehicles/page.tsx) |
| `PartController` | `/api/parts` · `/{id}` · `/by-seller/me` | [vendeur/dashboard](file:///c:/Users/dell/Music/front/app/vendeur/dashboard/page.tsx) · [admin/parts](file:///c:/Users/dell/Music/front/app/admin/parts/page.tsx) |

---

## 🧩 Espace vendeur — détails des onglets
`/vendeur/dashboard` — *Même look & feel que l'admin, mais limité à la gestion de son catalogue :*

| Onglet | Contenu |
|---|---|
| 📊 **Tableau de bord** | KPI (CA, nb annonces, commandes) · chart Recharts · Dernières annonces + commandes récentes |
| 📦 **Annonces** | Datatable de toutes ses pièces → boutons modifier/supprimer + bouton **Créer une annonce** |
| 🏷️ **Catégories** | Vue consultative : grille des catégories (hiérarchie parent/enfant) pour aider au choix du périmètre |
| 🏢 **Marques** | Cartes marques + badge "Populaire" pour aider la saisie véhicule |
| 🚗 **Véhicules** | Sélecteur marque → modèles → motorisation (années carrosserie énergie) |

---

## 🔴 Panel Admin — détails des onglets
`/admin` — *Une seule page avec onglets (évite les sous routes lourdes) :*

| Onglet | Action principale |
|---|---|
| 🛒 **Vendeurs** | Liste **fusionnée** UserDto + SellerDto par `userId`. Colonnes : Boutique · ⭐Note/Ventes · Ville · SIRET · Statut (Validé/En attente/Refusé) · **Actions: Valider / Refuser** (pour PENDING) |
| 📦 **Annonces** | Modération globale : statut, titre, prix, vendeur, date. Actions: 🗑️ Supprimer / ✅ Publier |
| 👤 **Utilisateurs** | Tous les comptes (GET /api/users). Avatar · Nom · ✉️ Email · 📅 Inscrit le · badge rôle (ADMIN / SELLER / BUYER) |
| 🏷️ **Catégories** | CRUD → arborescence drag & drop ordre, icône |
| 🏢 **Marques** | CRUD → logo url, slug, pays, flag populaire |
| 🚗 **Véhicules** | CRUD → marque, modèle, motorisation, année début/fin, carrosserie, énergie |

### Cartes stats du haut
4 chiffres clés, mis à jour en temps réel selon les données Spring :
- **N utilisateurs** (longueur `getAllUsersClient`)
- **N vendeurs** (fusion unique par userId)
- **N en attente** (count statut === PENDING)
- **N annonces** (count parts si Spring)

---

## 📜 Proxy API Next.js — anti-CORS
Fichier : [app/api/proxy/[...path]/route.ts](file:///c:/Users/dell/Music/front/app/api/proxy/[...path]/route.ts)

Principe :
1. Reçoit n'importe quel chemin depuis le front
2. Forward **verbatim** la méthode + body + headers vers `NEXT_PUBLIC_SPRING_BOOT_API_URL/{path}`
3. Stream la réponse Spring (y compris le JWT d'auth qui était dans le header)
4. Retourne au front le même statut HTTP + body

> 🚀 Ce proxy est un **fallback** : `springBootRequest()` fait d'abord un appel direct vers Spring, et **switch automatiquement en mode proxy permanent** (`_corsFailed = true`) dès qu'une erreur réseau CORS est rencontrée.

---

## 🧪 Tests & Quality Gates
```bash
# Lancer avant tout PR / déploiement :
npm.cmd run typecheck   # ⚠️ le plus important (bloque les erreurs TS)
npm.cmd run lint        # Vérif style code
```

- **VSCode diagnostics** : `GetDiagnostics` est configuré pour tourner à chaque edit
- **Zod + react-hook-form** : 100% des formulaires sont typés et validés (login/register, annonce, catégorie…)
- **Parsing JSON robuste** : tous les champs `createdAt` sont dans un bloc `try { new Date(...) }` car Spring retourne ISO 8601 *avec microsecondes* ex: `2026-07-19T08:55:08.699734`

---

## 🚢 Déploiement recommandé
Next.js est pré-configuré **`output: standalone`** (voir [next.config.js](file:///c:/Users/dell/Music/front/next.config.js#L3)) :

| Plateforme | Avantage |
|---|---|
| **Vercel** | Zero config, build cache, edge sur `/api/proxy`, preview deployments automatiques |
| **Netlify** | Plugin `@netlify/plugin-nextjs` déjà dans `package.json` (déploiement sans configuration supplémentaire) |
| **Docker** | Copier `.next/standalone` → runtime Node 18 (léger ~80MB au lieu de ~1GB) |
| **Render** | Même hébergement que Spring Boot, activer **Health Check** sur `/` |

⚠️ Remplir impérativement les variables d'environnement :
- `NEXT_PUBLIC_BACKEND_TYPE=springboot`
- `NEXT_PUBLIC_SPRING_BOOT_API_URL=https://<ton-spring-render-url>.onrender.com`
- `NEXT_PUBLIC_APP_URL=https://<ton-front-url>`

---

## 🐛 Debug rapide (Foire Aux Questions)

### ❓ Panel admin affiche 0 / erreur 500 MAIS Swagger retourne 200 OK
Cause la plus fréquente : **le proxy Next introduit des erreurs** OU **Bearer token absent/invalide**.
- **Appuie sur le bouton 🟥 "🐛 Debug token (Console)"** → Console F12 compare le token local vs le token que tu copies-colles dans Swagger
- **Appuie sur "🔄 Déconnexion / Reconnexion"** → régénère un token Spring propre
- Les appels admin sont **indépendants** : si `/api/users` plante 500, tu verras quand même les vendeurs en attente (c'est volontaire)

### ❓ Je suis connecté en SELLER, le bouton "Espace vendeur" n'apparaît pas sur `/compte`
Cause : ton `UserDto.role` Spring n'est **pas** `"SELLER"` (UPPERCASE, **SANS** `ROLE_`). Vérifie dans F12 Console le profile :
```js
console.log(localStorage.getItem('franky-auth-user'));
```
- Si rôle = `"seller"` minuscule → normalisation ok, bouton s'affiche
- Si rôle = `"ROLE_SELLER"` → `normalizeRole()` retire le préfixe `ROLE_` → ok
- Si tu as un `SellerDto` mais User.role = BUYER → fusion côté admin le rattrape, mais le bouton `/compte` n'apparaît pas (il faut `isSellerRole(user.role)`)

### ❓ "Boutique" s'affiche comme nom d'une ligne vendeur dans Admin
C'est le **fallback final** quand ni `nomBoutique(SellerDto)`, ni `nom(UserDto)` ne sont renseignés en base. Solution : bien renseigner `nomBoutique` à la création du profil vendeur côté Spring.

### ❓ 403 Forbidden sur /approve (PUT)
- Vérifie que Spring Security accepte PUT sur `/api/sellers/{id}/approve` (disable CSRF si JWT-only) :
```java
// Dans SecurityConfig:
http.csrf(AbstractHttpConfigurer::disable);
http.authorizeHttpRequests(req -> req
  .requestMatchers(HttpMethod.PUT, "/api/sellers/*/approve")
  .hasAnyRole("ADMIN","SUPER_ADMIN")
);
```

### ❓ CORS bloqué en local
Rien à faire côté front : c'est **automatiquement routé via `/api/proxy`** (fallback). Si tu veux forcer le direct (dev rapide), ajoute en back Spring :
```java
@CrossOrigin(origins = {"http://localhost:3000"})
```
sur les contrôleurs.

---

## 📚 Références code utiles (cliquables)

| Concept | Fichier |
|---|---|
| Décider backend `springboot` vs `supabase` | [getBackendMode()](file:///c:/Users/dell/Music/front/lib/backend-config.ts#L6-L12) |
| Normalisation rôle (ADMIN, SELLER, ROLE_…) | [normalizeRole()](file:///c:/Users/dell/Music/front/lib/backend-config.ts#L14-L29) |
| Requêtes Spring sécurisées + fallback CORS | [springBootRequest<T>()](file:///c:/Users/dell/Music/front/lib/client-data-access.ts#L4-L62) |
| CRUD users Spring admin | [getAllUsersClient()](file:///c:/Users/dell/Music/front/lib/client-data-access.ts#L256-L262) |
| CRUD vendeurs Spring (pending + approve) | [getPendingSellersClient + approveSellerClient](file:///c:/Users/dell/Music/front/lib/client-data-access.ts#L272-L291) |
| Guards + onglets Panel Admin | [admin/page.tsx](file:///c:/Users/dell/Music/front/app/admin/page.tsx) |
| Onglets vendeur dashboard | [vendeur/dashboard/page.tsx](file:///c:/Users/dell/Music/front/app/vendeur/dashboard/page.tsx) |
| Boutons espace admin / vendeur dans compte | [compte/page.tsx](file:///c:/Users/dell/Music/front/app/compte/page.tsx#L68-L98) |
| Avatar dropdown + liens roles | [header.tsx](file:///c:/Users/dell/Music/front/components/layout/header.tsx#L120-L164) |
| Types schéma DB (13 tables) | [types/database.ts](file:///c:/Users/dell/Music/front/lib/types/database.ts) |
| Proxy fallback anti-CORS | [api/proxy route.ts](file:///c:/Users/dell/Music/front/app/api/proxy/%5B...path%5D/route.ts) |
