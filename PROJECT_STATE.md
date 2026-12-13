## GO239 — 13 décembre 2026

GO239 en développement uniquement sur feature/forge-master-no-inventory-go208, e2316409e77752d9e7bb69bc20e9f455054b1338. À partir de la vidéo du propriétaire, deux rangées de quatre équipements sous le combat, statistique principale propre à chaque pièce, minerai, filtre, Forger, coût et Auto. Amélioration et maîtrise sous le niveau de forge. Comparaison verticale et suppression des statistiques nulles. Fichiers forge-lab-panel.js, forge-lab-game-5.js, forge-visuals-go238.css, forge-lab.html, index.html et tests forge-lab-go216.browser et forge-refresh-go226. Contrôles locaux 53 tests unitaires, huit scénarios ciblés sur Chromium et WebKit, nouveaux contrôles répétés sur les deux moteurs après ajustement CSS. CI GitHub 49083810668 réussie sur e231640. Aucune livraison mobile.

---

## GO238 — 13 décembre 2026

Branche feature/forge-master-no-inventory-go208, 5b2c8d92b1394c3f6312d6ea8f9d63ee77e99817. forge-lab-game-3/4/5, combat-animation-v169, forge-lab-panel, forge-visuals-go238.css, index et forge-lab. Frappe manuelle en quatre temps sur le délai existant, étincelles, métal incandescent, indicateur auto, collection de compétences et sceau de lancement, équipement vectoriel par emplacement et rareté. Ancrages sur portrait et poses de combat. Tests forge-refresh-go226 et forge-lab-go216.browser actualisés. 53 tests unitaires forge, 6 contrôles connexes, 2 tests ciblés Chromium/WebKit locaux réussis. Vérification tactile et réduction de mouvement sous Chromium, profils jetables. CI 49079225382 sur le SHA exact. CI verte, 53/53 unitaires et 28/28 navigateur. Livraison mobile GO238 confirmée. Dernier numéro physique déclaré avant livraison, 232. Si encore 232, utiliser la mise à jour intégrée après contrôle du profil.

---

## GO237 — 13 décembre 2026

feature/forge-master-no-inventory-go208 9dd77b3418b7f4700d1c79cabf24bbd0a09101f4. Tests uniquement dans tests/forge-lab-go216.browser.js. Vérification avec noms longs synthétiques, boutons accessibles à 320, 375 et 390 px, équipement, vente de l’ancienne pièce, or exact et rechargement. 2/2 scénarios ciblés locaux sur Chromium système et WebKit iPhone simulé. CI GitHub 49077844160 réussie pour le SHA exact 9dd77b3. Aucune modification du jeu ou des données du propriétaire.

---

## GO236 — 13 décembre 2026

Branche feature/forge-master-no-inventory-go208, 9261e45e95e276559650655f8778684f98211ac7. Tests seuls. Le workflow forge-lab-browser-go216 inclut désormais forge-comparison-go232. Le scénario ajouté à forge-lab-go216.browser.js contrôle le texte ATQ/PV, la puissance avant/après, la largeur et la persistance de la décision, de la pièce portée, de l’or et du minerai après rechargement sur profil synthétique.
Local Node 24, 53/53. Playwright 1.55, Chromium système et WebKit iPhone 13 simulé, 24/24 en 2 min 06 environ. CI GitHub : 49077121463 réussie sur 9261e45. Avertissement de dépréciation Node 20 pour checkout et setup-node v4 exécutées sous Node 24, migration à planifier. Aucun changement de main, de compte ou de stockage utilisateur.

---

# État vérifié — GO235 — 13 décembre 2026

Branche documentaire : docs/chatgpt-continuity. Branche runtime forge : feature/forge-master-no-inventory-go208, HEAD 68b9a46cdd6825ef46430065d370ff934d09e8a7 (GO233 tests, runtime GO232). Aucun changement de code jeu ni merge dans main au GO235. Main vérifié à 52c0b2cff643ef4920c16bd9caac4d92b606316f.

## Livraison mobile rétablie
- Adresse permanente inchangée : https://shadowreach-test-mobile-ccercle.vercel.app. L'alias reste dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ (GO225 sous-jacent) mais le routage sert désormais le GO233 testé, et NON GO225 : preuve HTTP directe.
- Publication isolée sur la branche de livraison chatgpt/live-test, commit 7348dac837a587277a64a11a79c55fcf4d4f32c5, nouveau sous-arbre mobile-releases/go233 (SHA 7d7a20ecee42cd2f7c338d94abad5ca68c158ad9), 160 entrées runtime à la racine dont art/assets, 338 blobs art/assets, aucun ancien fichier GO207 modifié. Arbre parent c46b0dd501d4b1be6b02fd54aa8334baa69a9107. Source Pages vérifiée par réponse exacte du relais. Ne pas modifier le snapshot publié.
- GitHub Pages : https://abga0102-cpu.github.io/shadowrealm-test/mobile-releases/go233/. Vercel réécriture interne host-only active, version 1b53f722-4d14-4370-8be4-94d2a638638c. Aucun nouveau build Vercel déclenché manuellement ni requis pour le relais ; la publication Git a toutefois déclenché automatiquement un déploiement READY dpl_Fn3umV6fur3bYYFpg289fvLydTan sur chatgpt/live-test. La livraison ne dépend PAS de ce déploiement.
- 13 réponses HTTP 200 vérifiées byte-à-byte (contenu texte exact) via le préfixe de diagnostic, puis 14 réponses HTTP 200 exactes sur les chemins mobiles réels dont /, /index.html?refresh=go235, /forge-lab.html?labCutover=1, scripts modifiés avec query versionnée, modules de stockage/reprise/persistance, CSS, recovery.html, manifest équipement. MIME attendus et Cache-Control:no-store pour chacune. Routes assets couvrent tous les 338 blobs art/assets d'après contrôle de chemins.
- Méta HTML 2026.12.13.go232-forge-entry / 2026.12.13.go232-forge-lab. GO233 est un correctif de test, donc pas de méta GO233. 49/49 unitaires + 22/22 Chromium/WebKit sur le candidat exact [CI 49071549298](https://github.com/abga0102-cpu/shadowrealm-test/actions/runs/49071549298) ; 4 scénarios comparaison GO232 ciblés séparément. Pas de nouveau test navigateur physique ni lecture de sauvegarde personnelle au GO235. MAJ forcée désormais techniquement autorisée dans les paramètres de l'app actuelle, surveiller la progression après recharge ; ne pas réinstaller ni changer d'origine. Si anomalie, arrêter les manipulations et préserver les deux profils.
- Dernières fonctionnalités livrées : GO230 stats principales ordonnées et portrait ; GO231 échange réversible et vente explicite Or ; GO232 comparaison puissance et ATQ/PV. Aucun rééquilibrage additionnel.
- Prochain GO236 : vérifier retour utilisateur de l'app, intégrer les 4 tests GO232 à la liste CI explicite au prochain lot pertinent ; transfert Codex possible, même compteur et branche documentaire, sans lancer deux agents sur mêmes fichiers.

## Historique GO234 (avant bascule)
# État vérifié — GO234 — 13 décembre 2026

Branche documentaire : docs/chatgpt-continuity. Branche code : feature/forge-master-no-inventory-go208. HEAD code contrôlé : 68b9a46cdd6825ef46430065d370ff934d09e8a7. Aucun merge ni changement de main effectué par GO234.

- GO232 runtime : 12cec3efbb95e5c667bcc22d3b5c536030ac80b5. GO233 test-only : 68b9a46cdd6825ef46430065d370ff934d09e8a7. CI [49071549298](https://github.com/abga0102-cpu/shadowrealm-test/actions/runs/49071549298) : job 150946059550, 49/49 tests unitaires, 22/22 tests navigateur Chromium/WebKit, succès. Le test ciblé GO232 a été exécuté séparément (4 assertions/scénarios), il ne figure pas explicitement dans la liste des fichiers unitaires de cette CI.
- GO231 : échange réversible, pièce non portée conservée en tête de file, vente explicite Or seulement. GO232 : comparaison puissance avant/après et ATQ/PV. GO230 : stat principale strictement ordonnée par rareté, secondaires aléatoires, portrait héros intact.
- Preview Vercel branche forge : https://shadowrealm-test-git-feature-forge-master-no-inv-6c19d7-ccercle.vercel.app/forge-lab.html = dernier READY GO231 9fc7092dc44d29860111650935a7636b3308a5ea dpl_3CheRYJBvsfuBeFpJXAXHmKjDif2. GO232/233 bloqués quota Vercel. Alias mobile permanent actuellement rattaché à dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ (GO225 selon contrôle précédent, vérifier métadonnées/HTML avant toute bascule). Ne PAS forcer mise à jour actuellement. GO103 n'est pas l'adresse permanente de livraison.
- Déploiement alternatif à restaurer : relais Vercel hôte exact vers origine statique test validée. Les routes GO169 ont été désactivées car GitHub Pages servait GO207 et masquait GO225. Voir DEPLOYMENT.md.
- Historique : PROJECT_STATUS.md, SHADOWREACH_COPILOT_STATE.md, SHADOWREACH_MISSION.md, SHADOWREACH_ROADMAP.md, ARCHITECTURE.md, docs/SHADOWREACH_FORGE_GO*.md. Ces sources historiques ne décrivent pas forcément le HEAD actuel.

## Vérification finale GO234
Alias mobile : déploiement dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ READY, SHA 07399e98fce0af393974a89436fa6f16e198d6c4. GET authentifié 200 sur / (méta GO207, loader reprise GO225) et /forge-lab.html (méta GO225-forge-lab). Probe /__sr_live_probe_go169 = 200, méta GO207 : l'origine Pages est toujours obsolète. La version installée physique reste non vérifiée. Aucune bascule ni build runtime GO234.
