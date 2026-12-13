## GO244 — 13 décembre 2026

GO244 — livraison GO243 validée. Candidat 48ed8074f09231d1f6520b8d498f95970eea7f74, CI 49089333674/job 151002030728 success : 53/53 unitaires + 34/34 navigateurs Chromium/WebKit, dont scénario HUD/3 tailles (320/375/390), raccourcis et accès info/récolte. Snapshot 493 blobs exacts dans mobile-releases/go243, tree de320f9d313da9c3d2569a3dc7203a8c8697fb8b, commit livraison b4f97b9e5b4a0d77f0dfd667ff1351252fc95e88, 7 fichiers runtime modifiés par rapport à GO242, anciens blobs intégralement préservés. Pages run 49090180180 : build/deploy/report succès. Contrôle public QA isolé baf36bc8db1b74512428faab68b8131edbb1a68b, run 49090212085/job 151004765008 succès : 20 HTTP 200, octets/MIME exacts, fichiers modifiés et modules de sauvegarde/reprise. Deux routes seules promues vers GO243, version live b827e642-1ba7-4c69-b24d-2ae8b6c728cb vérifiée, aucun staging restant. Origine, protection, cache no-store conservés; ancien routage GO242 34386147-6b50-4427-84dd-db01228f4f3e conservé. Pas de lien temporaire ni build Vercel manuel. Aucun GET final authentifié sur adresse mobile ni lecture du profil réel: numéro exact installé inconnu; captures utilisateur montrent interface GO242 mais sans numéro. Ouvrir normalement l'application et vérifier le rendu, profil, ressources et équipement, pas de feu vert inconditionnel pour actualisation forcée. Dessin des unités inchangé; si comparaison masque encore le combat, traiter placement visuel des acteurs/FX en prochain lot.

---

## GO243 — 13 décembre 2026

GO243 candidat 48ed8074f09231d1f6520b8d498f95970eea7f74 sur feature/forge-master-no-inventory-go208. Retour utilisateur 09:43/09:44 : interface trois tabs et comparaison basse visibles, profil et progression visibles, en-tête trop volumineux et notification au-dessus du stage, combat partiellement masqué lors comparaison. Numéro exact du build sur appareil inconnu. Cause identifiée : --srHudH 108px + offset premium floorTag ~59–66px, décalage 15px du HUD et bannière test fixe. GO243 réduit HUD à 72px (incluant marge de 18px bandeau), profil/power et or/rubis une rangée, retraite raccourci Menu redondant sur Home uniquement, récolte/chat latéraux gauche et info droite dans l'arène, cibles 44px hauteur, stage top HUD+5px, notifications vers zone inférieure. Géométrie propriétaire V219, déplacement du bouton info par son propriétaire V446, pas de nouveau module, scope .dock239. Le dessin des unités/combat n'est pas déplacé dans ce commit, à vérifier selon retour visuel; on remonte le titre et libère la partie haute. Aucun changement règles/transactions/sauvegarde. Parsing JS 5 fichiers réussi; CI 49089333674 job 151002030728, étape tests unitaires success, tests navigateur en cours à dernière lecture. Nouveau test 320/375/390px mesure HUD, stage, positions/accès boutons. Main inchangé 52c0b2c. Pas de livraison GO243 avant gate verte. Djordan 093a13b tests seuls, 15 assertions source et syntaxe OK, GO240 Render live.

---

## GO242 — bilan final, 13 décembre 2026

GO242 livraison achevée : candidat e413df76e3dddbe3036197dc88cbeea2003d1092, CI 49088046507/job 150998002788 success, 53/53 unitaires + 32/32 navigateurs (Chromium/WebKit), 85 réussis. Publication chatgpt/live-test 10ad99d0f2fb7672a89df703e30d1bba161c6667, snapshot f3d6b727bee0d0915dbeefe9dbe367e6b3ab6647 (493 blobs exacts, anciens blobs intacts), Pages 49088431725/job 150999252287 succès SHA exact. QA publique isolée 3f4b65e8ede43da6f665b5135cacf041860c58f2 run 49088463475/job 150999298456 : 20 HTTP 200, octets/MIME exacts, 8 fichiers modifiés et modules de sauvegarde/reprise vérifiés. Deux routes permanentes seules GO239→GO242 promues, live confirmé 34386147-6b50-4427-84dd-db01228f4f3e sans staging, cache no-store, protection/origine inchangées. GO239 rollback 7bc9894b-a9d5-4008-b381-1a08c2a2cf71 conservé. Aucun GET authentifié final possible sans partage temporaire; numéro sur téléphone non confirmé. Ouvrir normalement l'application et vérifier GO242, profil, équipements, progression; ne pas autoriser MAJ forcée tant que livraison à cette adresse et sécurité du profil ne sont pas confirmées. Aucun nouveau build Vercel manuel, pas de réinstallation. Djordan GO240 b90a0f0 Render live, GO242 tests seuls 4763be7, syntaxe corrigée, E2E complet non exécuté.

---

## GO242 — 13 décembre 2026

GO242 : CI GO241 49087087983/job 150994970739 : 53/53 unitaires et 30/32 navigateurs. Échec du nouveau test sur Chromium et WebKit à ligne 400, recouvrement stage ou limite de fenêtre sur petite hauteur. Correction e413df76e3dddbe3036197dc88cbeea2003d1092 sur feature/forge-master-no-inventory-go208 : mesure de floorTag, arène, tabs dans propriétaire Home V219; réserve stage+6px et moitié supérieure de l'arène, limite sheet mesurée, fond transparent, détail scrollable et deux actions 44px hors scroll. Tests renforcés (diagnostic rectangles, moitié de scène, limite navigation et bonus ouverts). Syntaxe JS ciblée validée. Fixture HTML/CSS isolée Chromium système 320x568,375x812,390x844 : limites stage/nav et boutons 44px OK même avec bonus dépliés; ce n'est pas le jeu complet. CI exacte 49088046507 job 150998002788 : étape unitaires success, navigateur in_progress à la dernière vérification. Pas de publication anticipée. Diff GO239→GO242 : 8 blobs runtime modifiés uniquement UI/HTML, 485 identiques, modules de sauvegarde/reprise intacts. Main inchangé 52c0b2c. Djordan commit tests 4763be7 : erreur syntaxe E2E corrigée et contrôle syntaxique ajouté; Render GO240 toujours live.

---

## GO241 — 13 décembre 2026

GO241 candidat d4e2b7cc8f7115a9a16ead6050fbf7c887d4ae5f sur feature/forge-master-no-inventory-go208. Retour utilisateur captures 09:13/09:14 : nouvelle forge et comparaison verticale GO239 visibles, bannière copie de test, progression affichée, numéro de build non visible; pas de lecture de sauvegarde privée. Forge ramenée à 198px (contre 209–230), 8 cartes 44px, espacements réduits; comparaison en bas avec transparence supérieure, résumé compact et actions collantes 44px, bonus toujours accessibles. Onglet Équipement retiré uniquement dans la forge lab; grille nav calculée sur le nombre réel de tabs, classique garde 4. Accès au portrait et détails via Forge > Détails du héros, HUD/arme et routes anciennes conservés. Version meta GO241 et cache-busters mis à jour. 4 scripts JS passés au contrôle syntaxique dans harness JS. CI 49087087983 job 150994970739 : étape tests unitaires success, Chromium/WebKit en cours à la dernière lecture; scénario supplémentaire 3 tabs, largeur, 8 pièces, accès portrait, non chevauchement stage et actions, pas encore validé. Main et livraison inchangés. Djordan 0b15c53 tests seuls, 5 scénarios/44 assertions succès. Pas de publication GO241 tant que CI et livraison non vérifiées.

---

## GO240 — 13 décembre 2026

- Livraison du candidat GO239 de Codex, SHA e2316409e77752d9e7bb69bc20e9f455054b1338 sur feature/forge-master-no-inventory-go208, sans nouvelle modification runtime. CI 49083810668, job 150984557239 : logs 53/53 tests unitaires, 30/30 navigateurs, succès. Main inchangé 52c0b2cff643ef4920c16bd9caac4d92b606316f. Changements runtime GO238→GO239 : index.html, forge-lab.html, forge-lab-game-5.js, forge-lab-panel.js et forge-visuals-go238.css ; modules de sauvegarde/reprise inchangés. Le nouvel accueil, équipements et comparaison sont le travail GO239 de Codex, pas de nouveau développement Shadowreach GO240.
- Publication isolée : chatgpt/live-test 7ab704eb99995eae7a839ab47a5ccd6d1bd1763f, snapshot mobile-releases/go239, tree aec2be3d83f4bb46a02819d6120aa58171500324, 493 blobs exacts, même liste de fichiers que GO238. Tous les blobs antérieurs du dépôt de livraison préservés (racine et releases précédentes). GitHub Pages run 49085207535 (event dynamic) completed success, job 150989048529 Reported success avec SHA exact. 
- Contrôle amont indépendant sans bypass : branche QA isolée qa/go240-pages-public-verification, commit 112d924c163711939253bc170fb73bcb571ba6d1, workflow 49085315799, job 150989292791 success. Dix-sept fichiers publics dont les cinq changés et les modules stockage/reprise comparés octet à octet au SHA testé ; HTTP 200 et MIME conformes, image PNG incluse. Pas de secret ni de lien temporaire. Pas d'exécution de ce workflow sur main ou branche de livraison.
- Routage Vercel : version live 7bc9894b-a9d5-4008-b381-1a08c2a2cf71 confirmée après promotion, uniquement deux destinations GO238→GO239, host permanent exact, GET/HEAD, no-store, aucun staging restant. Version GO238 53f06631-e907-4b7d-8fd3-d570dbc21b4b conservée. Adresse et protection inchangées. Marqueur du fichier public 2026.12.13.go239-forge-lab. Aucune requête HTTP authentifiée finale sur l'adresse mobile protégée pendant GO240 : ne pas assimiler configuration live + preuve amont à lecture sur téléphone. Aucun lien partageable temporaire créé. Dernière version installée confirmée par propriétaire : 232 ; actuelle inconnue. Ouvrir normalement l'application et vérifier numéro et profil ; pas de feu vert inconditionnel pour forcer tant que livraison à cette adresse et sauvegarde non confirmées. Ni réinstallation ni changement d'origine.
- Djordan GO240 : lot campagnes Intrus/Lumières/Mots déployé Render LIVE. Voir documentation partenaire. Prochain GO241 : finaliser confirmation sur appareil, prendre en compte retour utilisateur ; tests navigateur Djordan 320/390 px FR/EN.
 
---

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
