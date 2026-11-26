# Corrections Backend Nécessaires

## 1. Ajouter endpoint GET `/api/auth/me`

Le frontend appelle `GET /api/auth/me` après la connexion pour charger le profil utilisateur. Cet endpoint manque actuellement.

### Code à ajouter à `AuthController.java`:

```java
@GetMapping("/me")
@Operation(summary = "Récupère le profil de l'utilisateur connecté")
public AuthDto.AuthResponse getCurrentUser() {
    Authentication auth = SecurityContextHolder.getContext().getAuthentication();
    if (auth == null || !auth.isAuthenticated()) {
        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Non authentifié");
    }

    User user = userRepository.findByEmail(auth.getName())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur non trouvé"));

    return new AuthDto.AuthResponse(null, user.getEmail(), user.getRole().name(), user.getNom());
}
```

**Imports à ajouter:**
```java
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
```

## 2. Vérifier les catégories dans la base de données

La catégorie "filtres" n'existe pas. Assurez-vous que vos migrations ont créé toutes les catégories:

```sql
INSERT INTO categories (id, nom, slug, ordre, created_at) VALUES
('uuid1', 'Moteur', 'moteur', 1, NOW()),
('uuid2', 'Boîte de vitesses', 'boite-de-vitesses', 2, NOW()),
('uuid3', 'Filtres', 'filtres', 13, NOW()),
...
```

## 3. Fix l'erreur SQL avec `lower(bytea)`

Dans `PartService.search()`, ne pas appliquer `lower()` sur le champ `photos`:

```java
// ❌ AVANT (erreur)
.where(part.photos.lower().like(...))

// ✅ APRÈS (correct)
// Supprimer la ligne part.photos complètement de la recherche
.where(part.titre.lower().like(...))
  .or(part.description.lower().like(...))
  .or(part.referenceOem.lower().like(...))
```

## 4. JWT Token dans les réponses

L'endpoint `/api/auth/me` retourne `null` pour le token. C'est normal car le token existe déjà côté client dans le header Authorization.

---

**Erreurs observées:**
- ❌ GET `/api/categories/slug/filtres` → 404 (catégorie inexistante)
- ❌ GET `/api/auth/me` → 404 (endpoint manquant)
- ❌ `/api/parts/search` → 500 (erreur SQL avec lower(bytea))

Après ces corrections, le frontend fonctionnera correctement! 🚀
