# État vérifié — GO234 — 13 décembre 2026

Branche documentaire : docs/chatgpt-continuity. Branche code : feature/forge-master-no-inventory-go208. HEAD code contrôlé : 68b9a46cdd6825ef46430065d370ff934d09e8a7. Aucun merge ni changement de main effectué par GO234.

- GO232 runtime : 12cec3efbb95e5c667bcc22d3b5c536030ac80b5. GO233 test-only : 68b9a46cdd6825ef46430065d370ff934d09e8a7. CI [49071549298](https://github.com/abga0102-cpu/shadowrealm-test/actions/runs/49071549298) : job 150946059550, 49/49 tests unitaires, 22/22 tests navigateur Chromium/WebKit, succès. Le test ciblé GO232 a été exécuté séparément (4 assertions/scénarios), il ne figure pas explicitement dans la liste des fichiers unitaires de cette CI.
- GO231 : échange réversible, pièce non portée conservée en tête de file, vente explicite Or seulement. GO232 : comparaison puissance avant/après et ATQ/PV. GO230 : stat principale strictement ordonnée par rareté, secondaires aléatoires, portrait héros intact.
- Preview Vercel branche forge : https://shadowrealm-test-git-feature-forge-master-no-inv-6c19d7-ccercle.vercel.app/forge-lab.html = dernier READY GO231 9fc7092dc44d29860111650935a7636b3308a5ea dpl_3CheRYJBvsfuBeFpJXAXHmKjDif2. GO232/233 bloqués quota Vercel. Alias mobile permanent actuellement rattaché à dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ (GO225 selon contrôle précédent, vérifier métadonnées/HTML avant toute bascule). Ne PAS forcer mise à jour actuellement. GO103 n'est pas l'adresse permanente de livraison.
- Déploiement alternatif à restaurer : relais Vercel hôte exact vers origine statique test validée. Les routes GO169 ont été désactivées car GitHub Pages servait GO207 et masquait GO225. Voir DEPLOYMENT.md.
- Historique : PROJECT_STATUS.md, SHADOWREACH_COPILOT_STATE.md, SHADOWREACH_MISSION.md, SHADOWREACH_ROADMAP.md, ARCHITECTURE.md, docs/SHADOWREACH_FORGE_GO*.md. Ces sources historiques ne décrivent pas forcément le HEAD actuel.

## Vérification finale GO234
Alias mobile : déploiement dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ READY, SHA 07399e98fce0af393974a89436fa6f16e198d6c4. GET authentifié 200 sur / (méta GO207, loader reprise GO225) et /forge-lab.html (méta GO225-forge-lab). Probe /__sr_live_probe_go169 = 200, méta GO207 : l'origine Pages est toujours obsolète. La version installée physique reste non vérifiée. Aucune bascule ni build runtime GO234.
