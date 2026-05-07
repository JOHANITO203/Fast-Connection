# FAST_CONNECTION_V1_REPORT

## 1. Objectifs
- Créer un module d'identité instantanée pseudonyme.
- Réduire la friction d'entrée (bootstrap automatique).
- Sécuriser via un lien fort à l'appareil (Device Binding).

## 2. Philosophie
- **Le téléphone garde les secrets** : Clés cryptographiques générées localement.
- **Le serveur valide les droits** : Autorité centrale sur les rôles et permissions.
- **Entrer vite** : Pas de formulaire requis pour démarrer.

## 3. Architecture
- **Core SDK** : Logique de génération d'ID et crypto (Web Crypto API).
- **Server BFF** : API Express gérant les sessions HttpOnly et le stockage de l'identité.
- **Client SDK** : Interface simple pour le binding d'appareil et l'initialisation.

## 4. Modules Implémentés
- `IdentityGenerator` : Génération non prédictible d'IDs (`usr_`, `fid_`, etc.).
- `PermissionEngine` : Mapping des rôles (Owner, Admin, Operator, Viewer).
- `AuthService` : Flux de démarrage atomique (Identity + Space + Membership + Device).
- `DeviceBinding` : Liaison via clé publique RSA-PSS (RSASSA-PKCS1-v1_5).

## 5. Tables Minimales (Schéma SQL respecté)
- `users`
- `profile_spaces`
- `memberships`
- `trusted_devices`
- `bff_sessions`

## 6. API V1
- `POST /api/auth/fast/start` : Crée l'identité et l'espace, lie l'appareil et initialise la session.

## 7. UX States supportés
- `idle`, `creating_space`, `generating_keys`, `binding_device`, `ready`.
- `upgrading_to_google` (simulation V1).

## 8. Security Model
- Autorité serveur sur les permissions (le client ne choisit pas son rôle).
- Clés privées stockées uniquement côté client (Web Crypto API).
- Sessions opaques avec cookies HttpOnly/Secure.
- Challenge cryptographique (Nonce) pour la reconnexion sécurisée.

## 9. Limites V1
- Base de données en mémoire (In-Memory) pour la démo.
- Upgrade Google simulé (Mock API).
- Signature cryptographique réelle implémentée côté serveur mais nécessite un Keystore natif côté client pour une sécurité maximale.

## 10. Prochaine version recommandée (V2)
- Intégration de persistence SQL réelle (PostgreSQL/SQLite).
- Implémentation du `GoogleUpgradeProvider`.
- Challenge cryptographique pour la reconnexion sans session (Device Challenge).
