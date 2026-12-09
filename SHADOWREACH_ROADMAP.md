# SHADOWREACH — Feuille de route dynamique

Mise à jour : 2026-12-09. Fondée sur l'audit initial ; à affiner avec le code réel. Instructions complètes : `SHADOWREACH_MISSION.md`.

## P0 — Intégrité des sauvegardes, bugs critiques, stabilité
- [ ] Reproduire/clore le débordement WebKit des Accomplissements (320/353/390/430 px) ; coordonner avec la PR #503.
- [ ] Re-mesurer la base de tests sur `52c0b2c` (514/281/47 historique non vérifié).
- [ ] Preview permanente : valider l'alias de branche Vercel stable, la protection de déploiement, et la procédure d'import initial (une seule fois).
- [ ] Examiner #477 (double crédit Gold du recyclage manuel Forge), #470/#471 (Sanctuaire : suspendu, lecture seule).

## P1 — Expérience joueur et mobile
- [ ] Récupération sans perte au premier accès preview (aucune nouvelle partie silencieuse).
- [ ] Revue tutoriel débutant et largeurs mobiles.
- [ ] Examiner #502 (armurerie mobile).

## P2 — Gameplay et visuel
- [ ] Comparaison chiffrée Shadowreach / Forge Master ; simulateurs économiques (lecture seule, aucun changement de valeurs sans validation).

## P3 — Prototypes isolés
- [ ] Guerres de clans (simulation locale), événements.

## P4 — Long terme
- [ ] Optimisations runtime, documentation.

## Nécessite l'accord du propriétaire
Rééquilibrage, Sanctuaire, merge/production, protection Vercel, synchronisation avec la sauvegarde officielle.
