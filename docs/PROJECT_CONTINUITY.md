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
- Dernier commit retourné par la recherche au 30/11 : `52c0b2cff643ef4920c16bd9caac4d92b606316f` (28/11, fusion #501, tri de l'inventaire équipements et compteurs de catégories). Ce n'est pas une preuve de HEAD ou de publication.
- PR #502 (armurerie mobile), #477 (diagnostic double crédit Forge), #470/#471 (Sanctuaire) retrouvées ouvertes. Ne pas supposer qu'elles sont prêtes à fusionner.
- Publication Pages, version effectivement servie et vérification iPhone : à confirmer.

## Journal de chaque intervention
| Date UTC | Tâche | Branche / SHA | Tests et preuve | PR / fusion | Preview | Production vérifiée | Prochaine action |
|---|---|---|---|---|---|---|---|
| 2026-11-30 | Initialisation documentaire | docs/shadowreach-continuity-20261130 | Documentation uniquement | Non fusionnée | Sans objet | Non vérifiée | Identifier HEAD et production |

États à distinguer : prévu, codé, testé, commité, fusionné, déployé, vérifié. Un contrôle non réalisé doit rester explicitement non réalisé. Ne pas inventer les preuves.
