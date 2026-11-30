# Shadowreach — continuité du développement

Initialisation : 30 novembre 2026. Documentation uniquement ; aucun changement du jeu.

## Reprise de session
1. Vérifier la branche cible, son HEAD, les PR ouvertes et les derniers commits ; ne jamais déduire la production de la présence d'un commit.
2. Lire les règles et décisions du projet, et rapprocher les paramètres historiques du code actuel avant de les modifier.
3. Choisir la première tâche autorisée non terminée ; isoler les travaux concurrents par branche.
4. Analyser, corriger, tester, vérifier, commiter, déployer seulement si autorisé, puis vérifier le résultat effectif.
5. Actualiser le journal de reprise et le centre de développement après chaque intervention, y compris les blocages.

## Garde-fous
- Protéger les sauvegardes et la compatibilité des données ; pas de réinitialisation involontaire.
- Les modifications importantes de l'économie, de la progression ou des données joueurs nécessitent validation du propriétaire.
- Pas de fusion de fonctionnalité expérimentale sans autorisation.
- Sanctuaire suspendu jusqu'à décision explicite.
- Les corrections sûres peuvent avancer de manière autonome, avec résumé en français.

## Point de départ vérifié
- Branche par défaut : main.
- HEAD main confirmé au 30/11 : `52c0b2cff643ef4920c16bd9caac4d92b606316f` (28/11, fusion #501, tri de l'inventaire équipements et compteurs de catégories). Pages et Vercel production confirmés pour ce SHA.
- PR #502 (armurerie mobile), #477 (diagnostic double crédit Forge), #470/#471 (Sanctuaire) retrouvées ouvertes. Ne pas supposer qu'elles sont prêtes à fusionner.
- Publication [Pages](https://github.com/abga0102-cpu/shadowrealm-test/actions/runs/46090609750) et [Vercel READY](https://vercel.com/ccercle/shadowrealm-test/8cyEamnx8bDrtoMcUrp83eqmxSXW) confirmées le 28/11. Version affichée et test iPhone réel non vérifiés (DNS local indisponible).

## Journal de chaque intervention
| Date UTC | Tâche | Branche / SHA | Tests et preuve | PR / fusion | Preview | Production vérifiée | Prochaine action |
|---|---|---|---|---|---|---|---|
| 2026-11-30 | Initialisation documentaire | docs/shadowreach-continuity-20261130 | Documentation uniquement | Non fusionnée | Sans objet | Non vérifiée | Identifier HEAD et production |

États à distinguer : prévu, codé, testé, commité, fusionné, déployé, vérifié. Un contrôle non réalisé doit rester explicitement non réalisé. Ne pas inventer les preuves.

## Reprise du 30/11 — P0
- Phase 1 [échec](https://github.com/abga0102-cpu/shadowrealm-test/actions/runs/46090610052/job/140810382604) : 514 réussis, 281 échoués, 47 ignorés ; le ratchet isole une nouvelle régression WebKit iPhone : `tests/phase-accomplishments-tabs-v550.spec.js:77`, rootOverflow 62 px au lieu de <= 1 px.
- Propriétaire canonique `accomplishments-canonical-v139.js` inspecté ; identifier l'enfant débordant à 320/353/390/430 px, reproduire et corriger sans modifier récompenses, données ou assertions. Clonage local bloqué par DNS ; aucun correctif de jeu publié. Ne pas relancer un long run au hasard.
- Documentation existante à respecter : `AGENTS.md`, `ARCHITECTURE.md`, `PROJECT_STATUS.md`.
