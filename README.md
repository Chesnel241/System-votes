# Live Vote — Full Vercel

Application de vote live pour une soirée : création d'un vote, QR code, vote mobile, résultats animés.

## Déploiement Vercel

1. Crée un nouveau projet Vercel avec ce dossier.
2. Dans Vercel, va dans **Storage / Marketplace** et ajoute une base **Redis** gratuite.
3. Connecte Redis au projet pour injecter les variables d'environnement.
4. Déploie.

> Note 2026 : Vercel KV a été remplacé par les intégrations Redis du Marketplace. L'application supporte automatiquement Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`) et Redis URL (`REDIS_URL` ou `KV_URL`).

## Utilisation

- `/` : créer et gérer le vote
- `/vote/[id]` : page publique de vote à partager avec QR code
- `/results/[id]` : écran de résultats live à projeter

## Limites volontairement simples

- Pas de compte utilisateur.
- Limitation à un vote par appareil via `localStorage`.
- Résultats mis à jour toutes les secondes par polling, compatible Vercel Serverless.
- Les données peuvent être supprimées avec le bouton reset/suppression.
