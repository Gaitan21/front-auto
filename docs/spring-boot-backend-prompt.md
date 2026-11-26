# Prompt générateur de backend Spring Boot

Utilisez ce prompt dans un outil de génération IA ou dans votre IDE :

```text
Génère un projet Spring Boot 3 complet pour une marketplace de pièces automobiles appelée Franky. Le projet doit être prêt à être consommé par un frontend Next.js.

Exigences fonctionnelles :
- CRUD complet pour les entités Brand, Vehicle, Category, Part, Seller, User, Order, OrderItem, Message, Wishlist, CartItem, Return.
- API REST exposée sous /api/* avec endpoints alignés sur un frontend TypeScript moderne.
- Support de recherche et filtres pour les pièces : mot-clé, catégorie, véhicule, état, ville, prix, garantie, tri.
- Authentification et rôles : buyer, seller, admin.
- Documentation OpenAPI/Swagger.
- Base de données PostgreSQL avec migrations Flyway ou Liquibase.
- Seed de données initiales pour marques, catégories, véhicules et pièces.

Exigences techniques :
- Java 21
- Spring Boot 3.x
- Spring Data JPA
- Spring Validation
- Spring Security + JWT
- Lombok
- MapStruct si possible
- PostgreSQL driver
- OpenAPI/Swagger UI
- Architecture propre : controller, service, repository, model, dto, config, security

Contraintes frontend :
- Les champs JSON doivent être en camelCase pour coller au front Next.js.
- Les routes doivent être compatibles avec les appels déjà faits dans le code frontend.
- Fournis des DTOs de réponse adaptés aux pages de liste, détail, recherche et admin.

Résultat attendu :
- Projet exécutable avec README complet
- Configuration application.properties/application.yml
- Scripts de démarrage
- Exemples de requêtes cURL
- Documentation API prête à être utilisée
```
