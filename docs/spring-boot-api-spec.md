# Spécification API Spring Boot pour Franky

## 1. Objectif
Ce document décrit une API REST Spring Boot compatible avec la structure actuelle du front Next.js.

## 2. Conventions
- Base URL configurable via NEXT_PUBLIC_SPRING_BOOT_API_URL
- Format JSON
- Pas de dépendance au frontend Supabase
- Les routes ci-dessous correspondent aux fonctions déjà exposées dans lib/data-access.ts

## 3. Endpoints principaux

### Brands
- GET /api/brands
  - Retourne la liste des marques
- GET /api/brands/popular?limit=12
  - Retourne les marques populaires
- GET /api/brands/slug/{slug}
  - Retourne une marque par slug

### Vehicles
- GET /api/vehicles/brand/{brandId}
  - Retourne les véhicules d’une marque

### Categories
- GET /api/categories
  - Retourne les catégories
- GET /api/categories/slug/{slug}
  - Retourne une catégorie par slug

### Parts
- GET /api/parts/recent?limit=12
  - Pièces récentes publiées
- GET /api/parts/category/{categoryId}?limit=24
  - Pièces d’une catégorie
- GET /api/parts/{id}
  - Détail d’une pièce
- GET /api/parts/search?q=...&categoryId=...&vehicleId=...&etat=...&ville=...&prixMin=...&prixMax=...&garantiSeulement=true&tri=recent&limit=24&offset=0
  - Recherche et filtrage des pièces
- GET /api/parts/admin?limit=100
  - Liste des pièces côté admin

### Sellers
- GET /api/sellers/{id}
  - Détail d’un vendeur
- GET /api/sellers/user/{userId}
  - Vendeur lié à un utilisateur
- GET /api/sellers/{sellerId}/parts?limit=24
  - Pièces d’un vendeur
- GET /api/sellers/pending
  - Vendeurs en attente

## 4. Modèles de données

### Brand
```json
{
  "id": "uuid",
  "nom": "Renault",
  "slug": "renault",
  "logoUrl": "https://...",
  "pays": "FR",
  "populaire": true,
  "createdAt": "2024-01-01T00:00:00"
}
```

### Category
```json
{
  "id": "uuid",
  "nom": "Moteur",
  "slug": "moteur",
  "parentId": null,
  "icon": "engine",
  "ordre": 1,
  "createdAt": "2024-01-01T00:00:00"
}
```

### Part
```json
{
  "id": "uuid",
  "sellerId": "uuid",
  "vehicleIds": ["uuid"],
  "categoryId": "uuid",
  "titre": "Capteur de pression",
  "description": "Description",
  "etat": "bon",
  "referenceOem": "ABC123",
  "prix": 120,
  "prixCompare": 150,
  "stock": 5,
  "photos": ["https://..."],
  "localisation": "Paris",
  "ville": "Paris",
  "garantieMois": 6,
  "vues": 42,
  "slug": "capteur-de-pression",
  "statut": "published",
  "createdAt": "2024-01-01T00:00:00",
  "updatedAt": "2024-01-01T00:00:00"
}
```

## 5. Prompt de génération Spring Boot

Utilisez ce prompt pour générer rapidement le backend :

```text
Crée un backend Spring Boot 3 avec Java 21 pour une marketplace de pièces automobiles. Implémente les entités Brand, Vehicle, Category, Part, Seller, User, Order, OrderItem, Message, Wishlist, CartItem, Return. Fournis une API REST avec les endpoints suivants : /api/brands, /api/brands/popular, /api/brands/slug/{slug}, /api/vehicles/brand/{brandId}, /api/categories, /api/categories/slug/{slug}, /api/parts/recent, /api/parts/category/{categoryId}, /api/parts/{id}, /api/parts/search, /api/parts/admin, /api/sellers/{id}, /api/sellers/user/{userId}, /api/sellers/{sellerId}/parts, /api/sellers/pending. Structure le code en packages : controller, service, repository, model, dto, config, security. Utilise Spring Data JPA, validation, Lombok, OpenAPI/Swagger, PostgreSQL, et une sécurité basique JWT ou Spring Security. Génére des DTOs compatibles avec le frontend Next.js et respecte les noms de champs en camelCase. Ajoute une documentation OpenAPI complète et un seed de données pour marques, catégories, véhicules et pièces.
```
