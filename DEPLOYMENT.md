## GO253 — 13 décembre 2026

GO253 : main 52c0b2cff643ef4920c16bd9caac4d92b606316f, candidat GO251 97de86f092e152ca38323b561a9338c5a66150f3 et publication 3455d2138a8e37b2470b8c21819a1c5d70492acd inchangés. Routage Vercel 2d4720e5-de63-435d-8b81-2fa08d9ca3d8 confirmé live, pas de staging. Aucun retour visuel GO251 ni version/profil mobile confirmé. Dernière version déclarée 246. Contrôle ciblé du mécanisme forceFreshReload/persistBeforeReloadGO160/cacheBustedGameURL : source game-2 identique GO246/GO251, extrait 2150 caractères FNV1a 7f79589b correspondant à la source lue. Test Node 22.16.0 sur cet extrait avec journal/sauvegarde simulés : 7 scénarios, 26 assertions OK (non propriétaire, blocage, échec écriture, échec vérification, exceptions, succès). Rechargement refusé dans les six cas d'échec; succès conserve origine, chemin et paramètres labPersist/labCutover, renouvelle v et retire probe. Les deux tests navigateur GO226 de CI 49095717755 réussis (Chromium/WebKit), équipement en attente et profil original préservés en fixture. Pas de GET final authentifié ni contrôle du profil réel. Ouvrir normalement; si encore 246 et profil intact, exporter sauvegarde puis utiliser uniquement l'actualisation intégrée une fois, conditionnellement; respecter tout message de refus; jamais effacer données ou réinstaller. Aucun code/routage modifié.
GO253 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d, chatgpt/live-test de2a227780db46baa4c0289a52ba7d036bb1338b inchangés. Render get_service confirme free, autoDeploy=no, branche chatgpt/live-test, buildCommand npm ci --no-audit --no-fund && npm run build (sans tests préalables); dep-dcf53ll6e07s73bk19ug confirmé live GO240 b90a0f049c54385866af1ad029fdad09ddeb8f22. Dépôt privé. Tentatives lecture quota GitHub Actions /settings/billing/usage, /settings/billing/actions et permissions Actions refusées 400 par connecteur; aucun quota gratuit confirmé. Conteneur : Node 22.16.0, Chromium disponible, DNS github.com/registry.npmjs.org/Render sans résolution, Next/React/Playwright absents. Aucune CI privée, modification service, nouveau candidat ou déploiement. Pas de frais volontairement engagés. Penaltys intacts. URL https://djordan-interactive-preview.onrender.com.

---

## GO252 — 13 décembre 2026

GO252 : candidat GO251 97de86f092e152ca38323b561a9338c5a66150f3 validé CI 49095717755/job 151022154618 : 53/53 unitaires et 34/34 navigateurs (Chromium/WebKit), incluant contrôles combat normal et comparaison basse. Cache-busters game-3/CSS v251 et meta build des deux HTML vérifiés. Snapshot immuable 493 blobs exacts, arbre f870d2f3bc8470047ee48e4e8192825b8c72320f, publication chatgpt/live-test 3455d2138a8e37b2470b8c21819a1c5d70492acd; 3874 blobs préexistants intacts; quatre fichiers runtime modifiés par rapport à GO246. Pages run 49096207477 build/deploy/report success. QA publique isolée b8793b66526e3e1a205a20ba9b0bc99f1465d0c4, run 49096230879/job 151023744942 success : un 404 transitoire puis 20/20 HTTP 200, octets/MIME exacts, sauvegarde/reprise incluses.
GO252 livraison GO251 : deux seules règles 7e4c840c-c679-4add-a989-c5d8a03d606b et 8506c5e0-9c16-4ec9-b792-d31b1f520417 mises à jour, diff vérifié sur 7 règles, version Vercel 2d4720e5-de63-435d-8b81-2fa08d9ca3d8 promue et confirmée live, aucun staging restant. Origine https://shadowreach-test-mobile-ccercle.vercel.app, protection, host exact, méthodes GET/HEAD et cache no-store conservés; retour précédent 51266b1a-8a20-46f2-bbac-1f1139869ceb préservé. Main 52c0b2cff643ef4920c16bd9caac4d92b606316f inchangée. Aucun GET final authentifié sur mobile ni validation du profil réel; pas de lien de contournement ni build Vercel manuel. Ouvrir normalement l'application et vérifier version 251, profil, équipement, progression; ne pas autoriser actualisation forcée inconditionnelle. Dernier numéro confirmé par utilisateur 246. Contrôle visuel sur vrai iPhone encore requis.

---

## GO251 — 13 décembre 2026

GO251 non publié. GO246 version Vercel 51266b1a-8a20-46f2-bbac-1f1139869ceb confirmée live, aucun staging; publication Pages 4850d70fc5cbafc0554f30be65ed4aa97370335e. Main 52c0b2cff643ef4920c16bd9caac4d92b606316f. Ne pas forcer une mise à jour avant validation et livraison du GO251; adresse et profil à préserver. Version mobile 246 confirmée par utilisateur, profil non testé.
GO251 Djordan : priorité explicite au défaut Shadowreach sur capture; main 6e1e733b82061911fd59d9f86478096835e7ae5d, candidat de2a227780db46baa4c0289a52ba7d036bb1338b inchangés. Render dep-dcf53ll6e07s73bk19ug confirmé live GO240 b90a0f049c54385866af1ad029fdad09ddeb8f22. Compilation et tests navigateur encore bloqués (GO250). Aucun nouveau code, CI ou déploiement, Penaltys intacts. URL https://djordan-interactive-preview.onrender.com.

---

## GO250 — 13 décembre 2026

GO250 : main 52c0b2cff643ef4920c16bd9caac4d92b606316f, candidat GO246 df184dfc469ae1576c7ff1938e1f9db3a881eed2, publication 4850d70fc5cbafc0554f30be65ed4aa97370335e inchangés. Routage Vercel 51266b1a-8a20-46f2-bbac-1f1139869ceb confirmé live, aucun staging affiché. Pas de nouveau retour visuel ni profil/version mobile confirmé; aucun code, route ou sauvegarde modifiés. Ne pas forcer une actualisation si version ancienne ou profil inattendu.
GO250 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d, chatgpt/live-test de2a227780db46baa4c0289a52ba7d036bb1338b inchangés. Matérialisation locale exacte des 2 fichiers du GO249 via contenu GitHub : git hash-object components/CampaignCollection.tsx = 02837fb61350367a70cd81ad6a745292361e3ea0, tests/campaign-collection-go249.test.mjs = d42c3585da0e4783f4f9ce11b7d119a67e15f681, identiques blobs GitHub. Node v22.16.0 : node --test tests/campaign-collection-go249.test.mjs, TAP 1 test / 1 pass / 0 fail / 0 skip, 13 assertions source dans le test. TypeScript 5.8.3 transpileModule du TSX exact avec JSX ReactJSX, strict et isolatedModules : zéro diagnostic d'erreur, sortie non vide, node --check compiled.mjs succès. Ne constitue pas un contrôle de types intermodules ni un build Next ni un test navigateur. getent hosts github.com, djordan-interactive-preview.onrender.com, registry.npmjs.org tous sans résolution; Next/React/Playwright absents des chemins inspectés; pas de checkout complet, ni npm ci. Aucun run push au SHA. Render GO240 dep-dcf53ll6e07s73bk19ug confirmé live au SHA b90a0f049c54385866af1ad029fdad09ddeb8f22. Pas de code nouveau, ni publication, ni CI privée déclenchée; Penaltys intacts. URL https://djordan-interactive-preview.onrender.com.

---

## GO249 — 13 décembre 2026

GO249 : main 52c0b2cff643ef4920c16bd9caac4d92b606316f, candidat GO246 df184dfc469ae1576c7ff1938e1f9db3a881eed2 et publication 4850d70fc5cbafc0554f30be65ed4aa97370335e inchangés. Routage Vercel 51266b1a-8a20-46f2-bbac-1f1139869ceb confirmé live, aucun staging affiché. Pas de nouveau défaut utilisateur ni confirmation de version/profil mobile, donc aucun changement de code, route ou sauvegarde; ne pas forcer une actualisation si version ancienne ou profil inattendu.
GO249 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d inchangé; chatgpt/live-test de2a227780db46baa4c0289a52ba7d036bb1338b, parent 6d273bc0f0cf884f586619b5f37d885a2098f330. Deux fichiers : components/CampaignCollection.tsx et tests/campaign-collection-go249.test.mjs. Collection initialement repliée, compteurs dans résumé conservés, liste 8 trophées repliable indépendamment (44px), prochain trophée, 19 campagnes, filtres, sauvegarde/export et routes inchangés. Réutilise retainCampaignOverview pour éviter changements d’état si résumé identique; signature d.mts vérifiée; événements existants inchangés. 13 assertions source exécutées en JS isolé, diff et liens contrôlés, pas de compilation TSX/Node native ou navigateur. Curl HEAD /qg échoue DNS code 6, Node 22.16.0 et tsc présents sans checkout; aucun run push trouvé au SHA. Aucun changement de règle ou composant Penalty. GO249 candidat non publié. Render GO240 dep-dcf53ll6e07s73bk19ug confirmé live au SHA b90a0f049c54385866af1ad029fdad09ddeb8f22. Pas de CI privée potentiellement facturable. URL https://djordan-interactive-preview.onrender.com.

---

## GO248 — 13 décembre 2026

GO248 : main 52c0b2cff643ef4920c16bd9caac4d92b606316f, candidat GO246 df184dfc469ae1576c7ff1938e1f9db3a881eed2, publication 4850d70fc5cbafc0554f30be65ed4aa97370335e inchangés. Routage Vercel 51266b1a-8a20-46f2-bbac-1f1139869ceb confirmé live, aucun staging, deux routes vers GO246, host exact et cache no-store conservés. Aucun nouveau défaut signalé depuis GO247; aucun nouveau code/build. Version installée et profil réel toujours non confirmés, pas de GET authentifié; ouvrir normalement et vérifier 246, progression et équipements. Ne pas forcer une actualisation si ancienne version ou profil inattendu.
GO248 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d inchangé; chatgpt/live-test commit 6d273bc0f0cf884f586619b5f37d885a2098f330, parent 093a13b37a5f2162966efb0751b82c4cf1656f96. Nouveau tests/campaign-full-progression-go248.test.mjs uniquement. 10 modules JS réels du SHA parent chargés via connecteur et exécutés dans environnement JS isolé, imports/exports adaptés par harness; 1 052 assertions réussies dans audit initial puis 1 052 dans le test ajouté, sans prétendre exécution Node native. 50 niveaux parfaits : Intrus 10/63 manches, Lumières 20 (solutions minimales exactes), Mots FR 10/EN 10 (60 mots), déblocage, sauvegarde simulée et langues indépendantes. Pas de runtime modifié, Penaltys intacts. Aucun run push trouvé pour le nouveau SHA. Curl direct Render échoue DNS code 6; pas de test navigateur ni suite Node complète. Chromium disponible mais réseau et checkout local bloqués. Render GO240 dep-dcf53ll6e07s73bk19ug confirmé live au SHA b90a0f049c54385866af1ad029fdad09ddeb8f22. Pas de nouveau déploiement pour tests seuls, ni CI privée potentiellement facturable. URL https://djordan-interactive-preview.onrender.com.

---

## GO247 — 13 décembre 2026

GO247 : candidat GO246 df184dfc469ae1576c7ff1938e1f9db3a881eed2, CI 49091866771/job 151009981630 succès, logs 53/53 unitaires + 34/34 navigateurs Chromium/WebKit, dont les deux cas géométriques auparavant rouges. Aucun nouveau changement du code métier, main 52c0b2cff643ef4920c16bd9caac4d92b606316f. Publication snapshot immuable 493 blobs exacts, arbre 1bbb5b4ef0b1412e674f26e03244f41e6cf1ffed, branche chatgpt/live-test commit 4850d70fc5cbafc0554f30be65ed4aa97370335e, 3381 blobs préexistants intacts, cinq fichiers runtime modifiés par rapport à GO243. Pages run 49092892051 : build, deploy et report tous success. QA publique isolée 2dca748899f05583b738bab69689e1c5d734f876, run 49092905691/job 151013257248 success : deux 404 transitoires avant disponibilité puis 20/20 HTTP 200, octets/MIME exacts, sauvegarde/reprise incluses.
GO247 livraison GO246 : deux seules règles 7e4c840c-c679-4add-a989-c5d8a03d606b et 8506c5e0-9c16-4ec9-b792-d31b1f520417 mises à jour, diff vérifié sur 7 règles, version Vercel 51266b1a-8a20-46f2-bbac-1f1139869ceb promue et confirmée live, aucun staging restant. Origine https://shadowreach-test-mobile-ccercle.vercel.app, protection, host exact, méthodes GET/HEAD et cache no-store conservés; retour précédent b827e642-1ba7-4c69-b24d-2ae8b6c728cb préservé. Aucun GET final authentifié sur mobile, ni validation du profil réel; pas de lien de contournement ni build Vercel manuel. Ouvrir normalement l'application et vérifier version 246, profil, équipements, progression; ne pas autoriser actualisation forcée inconditionnelle. Dernier numéro confirmé 232, numéro actuel inconnu.

---

## GO246 — 13 décembre 2026

GO246 non publié, Vercel live b827e642-1ba7-4c69-b24d-2ae8b6c728cb (GO243), aucun staging signalé. Aucun changement de route, d'origine ou de protection; Pages chatgpt/live-test b4f97b9e5b4a0d77f0dfd667ff1351252fc95e88 inchangé. Numéro téléphone dernier confirmé 232, actuel inconnu; ne pas autoriser actualisation forcée ni réinstallation avant livraison vérifiée et contrôle du profil.
GO246 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d et chatgpt/live-test 093a13b37a5f2162966efb0751b82c4cf1656f96 inchangés. Render dep-dcf53ll6e07s73bk19ug confirmé live au SHA b90a0f049c54385866af1ad029fdad09ddeb8f22. Nouvelle tentative curl HEAD /jeux/mots?mode=campaign DNS code 6, GitHub également non résolu; aucun checkout local, Node disponible mais Next/Playwright absents. Dépôt confirmé privé via API; accès permissions Actions non autorisé par connecteur; aucun run push au SHA courant, derniers runs historiques autres branches. Lecture script E2E et package.json: Playwright à installer séparément, pas de recette 24 parcours ni nouvelle suite Node. Aucun nouveau code ou déploiement, Penaltys intacts. Pas de CI privée sans budget confirmé. URL https://djordan-interactive-preview.onrender.com.

---

## GO245 — 13 décembre 2026

GO245 non publié. Vérification Vercel : version live b827e642-1ba7-4c69-b24d-2ae8b6c728cb, deux routes exactes pointent toujours sur mobile-releases/go243, GET/HEAD host-only et cache no-store; pas de staging signalé. Aucun changement de route, d'origine ou de protection. Numéro téléphone dernier confirmé 232, actuel inconnu; ne pas autoriser actualisation forcée ni réinstallation avant livraison vérifiée et contrôle du profil.
GO245 Djordan : main 6e1e733b82061911fd59d9f86478096835e7ae5d, chatgpt/live-test 093a13b37a5f2162966efb0751b82c4cf1656f96 inchangés. PR ouvertes consultées. Render dep-dcf53ll6e07s73bk19ug confirmé live au SHA b90a0f049c54385866af1ad029fdad09ddeb8f22 (GO240). Tentative curl HEAD /jeux/mots?mode=campaign échoue DNS code 6; pas de checkout local ni 24 E2E exécutés, pas de nouveau code ni de déploiement, Penaltys intacts. Pas de CI privée potentiellement facturable sans budget confirmé. URL https://djordan-interactive-preview.onrender.com.

---

## GO244 — 13 décembre 2026

GO244 — livraison GO243 validée. Candidat 48ed8074f09231d1f6520b8d498f95970eea7f74, CI 49089333674/job 151002030728 success : 53/53 unitaires + 34/34 navigateurs Chromium/WebKit, dont scénario HUD/3 tailles (320/375/390), raccourcis et accès info/récolte. Snapshot 493 blobs exacts dans mobile-releases/go243, tree de320f9d313da9c3d2569a3dc7203a8c8697fb8b, commit livraison b4f97b9e5b4a0d77f0dfd667ff1351252fc95e88, 7 fichiers runtime modifiés par rapport à GO242, anciens blobs intégralement préservés. Pages run 49090180180 : build/deploy/report succès. Contrôle public QA isolé baf36bc8db1b74512428faab68b8131edbb1a68b, run 49090212085/job 151004765008 succès : 20 HTTP 200, octets/MIME exacts, fichiers modifiés et modules de sauvegarde/reprise. Deux routes seules promues vers GO243, version live b827e642-1ba7-4c69-b24d-2ae8b6c728cb vérifiée, aucun staging restant. Origine, protection, cache no-store conservés; ancien routage GO242 34386147-6b50-4427-84dd-db01228f4f3e conservé. Pas de lien temporaire ni build Vercel manuel. Aucun GET final authentifié sur adresse mobile ni lecture du profil réel: numéro exact installé inconnu; captures utilisateur montrent interface GO242 mais sans numéro. Ouvrir normalement l'application et vérifier le rendu, profil, ressources et équipement, pas de feu vert inconditionnel pour actualisation forcée. Dessin des unités inchangé; si comparaison masque encore le combat, traiter placement visuel des acteurs/FX en prochain lot.

---

## GO243 — 13 décembre 2026

GO242 toujours cible routage permanent 34386147-6b50-4427-84dd-db01228f4f3e vérifié; Render Djordan GO240 b90a0f0 LIVE. GO243 candidat 48ed8074 en CI 49089333674; pas de publication de snapshot ni promotion. Main inchangé, pas de nouveau build Vercel manuel. Après gate verte, livrer via procédure GO242 avec vérification amont et route permanente, sans bypass ni nouvelle adresse. Captures prouvent présence de la disposition 3 tabs mais numéro build téléphone non visible; ne pas autoriser actualisation forcée GO243.

---

## GO242 — bilan final, 13 décembre 2026

GO242 livraison achevée : candidat e413df76e3dddbe3036197dc88cbeea2003d1092, CI 49088046507/job 150998002788 success, 53/53 unitaires + 32/32 navigateurs (Chromium/WebKit), 85 réussis. Publication chatgpt/live-test 10ad99d0f2fb7672a89df703e30d1bba161c6667, snapshot f3d6b727bee0d0915dbeefe9dbe367e6b3ab6647 (493 blobs exacts, anciens blobs intacts), Pages 49088431725/job 150999252287 succès SHA exact. QA publique isolée 3f4b65e8ede43da6f665b5135cacf041860c58f2 run 49088463475/job 150999298456 : 20 HTTP 200, octets/MIME exacts, 8 fichiers modifiés et modules de sauvegarde/reprise vérifiés. Deux routes permanentes seules GO239→GO242 promues, live confirmé 34386147-6b50-4427-84dd-db01228f4f3e sans staging, cache no-store, protection/origine inchangées. GO239 rollback 7bc9894b-a9d5-4008-b381-1a08c2a2cf71 conservé. Aucun GET authentifié final possible sans partage temporaire; numéro sur téléphone non confirmé. Ouvrir normalement l'application et vérifier GO242, profil, équipements, progression; ne pas autoriser MAJ forcée tant que livraison à cette adresse et sécurité du profil ne sont pas confirmées. Aucun nouveau build Vercel manuel, pas de réinstallation. Djordan GO240 b90a0f0 Render live, GO242 tests seuls 4763be7, syntaxe corrigée, E2E complet non exécuté.

---

## GO242 — 13 décembre 2026

GO242 : route Vercel live 7bc9894b-a9d5-4008-b381-1a08c2a2cf71 toujours GO239, aucune règle en attente. Branche chatgpt/live-test 7ab704eb inchangée. CI e413df7 en cours après correction GO241; pas de snapshot GO242 ni promotion tant que gate exacte verte. Les captures précédentes montrent interface GO239 mais le numéro installé n'a pas été confirmé. Ne pas forcer la mise à jour GO242. Prochaine livraison via snapshot immuable et vérification amont GO240, sans nouvel abonnement ni lien bypass.

---

## GO241 — 13 décembre 2026

GO239 reste cible des deux routes de l'hôte permanent (version live 7bc9894b-a9d5-4008-b381-1a08c2a2cf71 vérifiée). GO241 candidat d4e2b7c en CI, aucun push sur branche Pages, aucune promotion, aucun nouveau build manuel Vercel. Captures prouvent interface GO239 visible mais pas numéro exact. Ne pas forcer une MAJ GO241 tant que tests/livraison ne sont pas prouvés. Après CI verte, snapshot immuable même circuit GO240, vérifier amont et route; conserver accès protégé. Pas de réinstallation.

---

## GO240 — 13 décembre 2026

GO239 publié et routage permanent LIVE vers mobile-releases/go239. SHA code testé e2316409e77752d9e7bb69bc20e9f455054b1338, CI 49083810668, 53+30 tests réussis. SHA Pages 7ab704eb99995eae7a839ab47a5ccd6d1bd1763f, snapshot aec2be3d83f4bb46a02819d6120aa58171500324, 493 blobs, run Pages 49085207535 succès. GO238 et racine intacts. 
Contrôle public sans accès protégé : branche qa/go240-pages-public-verification, workflow 49085315799, job 150989292791, 17 MATCH HTTP 200, octets et MIME vérifiés sur l'origine Pages. Le conteneur ne résout pas le domaine et l'outil web n'a pas pu lire Pages ; ce workflow indépendant est la preuve amont, ne pas refaire le développement. Il est isolé, sans secret, sans changement de production. 
Après preuve amont, deux règles réutilisées (IDs inchangés) et seules destinations versionnées changées, diff 2, promotion 7bc9894b-a9d5-4008-b381-1a08c2a2cf71, version live vérifiée et zéro staging. Host ^shadowreach-test-mobile-ccercle\\.vercel\\.app$, GET/HEAD, Cache-Control:no-store, aucun redirect ni modification de protection. Rollback 53f06631-e907-4b7d-8fd3-d570dbc21b4b réservé à un retour compatible validé. Pas de nouveaux probes privés car aucun accès authentifié sans lien temporaire disponible ici. Différence de procédure GO235 : contrôle amont direct via GitHub Actions, puis contrôle de configuration live ; le GET authentifié post-bascule n'a pas été effectué. Ne pas prétendre avoir vérifié l'adresse finale ou le téléphone. Demander au propriétaire de vérifier profil et numéro via son application normale avant feu vert forcé. Le marqueur publié est GO239. Dernière confirmation téléphone 232 ; actuelle inconnue. Pas de build Vercel manuel, pas de changement d'adresse ni de stockage.

---

## GO239 — 13 décembre 2026

GO238 conservé. Aucun push Pages ni modification des routes pour GO239. HEAD chatgpt/live-test 9fddfdd, version Vercel vérifiée 53f06631-e907-4b7d-8fd3-d570dbc21b4b, deux réécritures vers mobile-releases/go238, aucune règle en attente. Aucun contrôle HTTP authentifié supplémentaire. Point de référence code GO238 5b2c8d9. En cas de retour demandé, vérifier d’abord les schémas de sauvegarde et l’origine. Aucun changement de stockage ni de version nécessaire pour rester sur 238.

---

## GO238 — 13 décembre 2026

GO238 LIVE sur https://shadowreach-test-mobile-ccercle.vercel.app. Conserver la procédure GO235 ci-dessous. Pages chatgpt/live-test 9fddfdd511cf33fb716f5a21b29b1c9d0b1e82eb, run 49079465006, ajout exclusif mobile-releases/go238, arbre c3cad71c720381e07f1cfdfcb1e51070526a915a, 493 fichiers. Racine et GO233 intacts. Probes /__sr_live_probe_go238 et /__sr_release_go238/ via version 83b7ba4e-f536-4628-b533-15be87b28a27, retour possible à cette version après vérification de compatibilité. Deux réécritures existantes limitées à l’hôte exact et GET/HEAD, version live 53f06631-e907-4b7d-8fd3-d570dbc21b4b. 19 chemins en diagnostic puis 19 chemins mobiles, réponses authentifiées 200 GET et HEAD sans redirection, cache no-store, types et octets GET conformes au SHA testé. Chromium tactile isolé sur probe puis adresse réelle, frappe, rechargement, reprise de décision, équipement et compétences réussis. Aucun changement de format, profil réel non inspecté. Si version 232, vérifier le profil puis utiliser Forcer la mise à jour. Si 238, aucune action. Ni désinstallation ni effacement du stockage.

---

## GO237 — 13 décembre 2026

Vérification authentifiée HTTP 200 sur / et /forge-lab.html de l’adresse permanente. Marqueurs go232-forge-entry et go232-forge-lab conformes au numéro 232 signalé par le propriétaire. À jour selon cette dernière confirmation. Aucune MAJ à forcer. Tests seuls, aucun nouveau snapshot, routage ou déploiement manuel. Conserver la procédure GO235.

---

## GO236 — 13 décembre 2026

Pas de publication runtime. Maintenir intégralement la procédure GO235 ci-dessous. Pages 7348dac, arbre mobile-releases/go233 7d7a20e. Les 496 blobs du snapshot correspondent aux chemins du code 68b9a46. Contrôle Vercel authentifié de / et /forge-lab.html sur l’adresse permanente, HTTP 200 et marqueurs go232-forge-entry et go232-forge-lab. Accès anonyme 302. Aucune promotion de route. Le propriétaire lit 232 sur le téléphone. Aucune MAJ forcée nécessaire.

---

# Déploiement — GO235 — procédure de référence validée

## Adresse mobile permanente
https://shadowreach-test-mobile-ccercle.vercel.app. Ne jamais changer cette adresse ou rediriger le navigateur vers une autre origine. Projet prj_7eqI4oRVEzZW3f4GazD4Z9s4RJ6x, team team_CozsxKm4C6NdfNQK9Hd8qKtD. L'alias reste rattaché à dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ (GO225), mais le contenu réellement servi est GO232 runtime / GO233 testé via réécritures. Ne pas confondre métadonnées alias et version réellement accessible.

## Circuit stable sans nouveau build Vercel nécessaire
- Source code forge : feature/forge-master-no-inventory-go208. Ne pas fusionner main. Tester le SHA candidat exact (CI obligatoire selon périmètre, sauvegardes et migration sur copies).
- Publication isolée Pages : branche chatgpt/live-test. Le GO235 a démontré que le push 7348dac837a587277a64a11a79c55fcf4d4f32c5 rend le nouveau sous-répertoire https://abga0102-cpu.github.io/shadowrealm-test/mobile-releases/go233/ disponible. La lecture API /pages demeure interdite par connecteur, mais le relais a renvoyé exactement les fichiers du snapshot après le push. L'ancien index Pages racine et ses fichiers restent GO207 ; ne pas les réécrire ni les prendre pour la source actuelle.
- Créer un snapshot immuable pour chaque lot testé, chemin mobile-releases/goNNN unique. Via Git trees réutiliser les SHA exacts des blobs (HTML runtime index, forge-lab, recovery, armurerie, arbre_reference, rune-lab-go129 ; JS/CSS racine ; art/assets). Ne publier ni tests, scripts CI, secrets, sauvegardes privées, ni fichiers sans utilité runtime. GO233 : tree 7d7a20ecee42cd2f7c338d94abad5ca68c158ad9 ; 160 entrées, 338 assets, tous chemins vérifiés contre regexp. Vérifier intégrité de l'arbre racine ancien et ajout exclusif du dossier, HEAD attendu, puis fast-forward sans force-push. Ne jamais modifier un dossier de release déjà publié.
- Prouver la disponibilité via un probe GET/HEAD limité à l'hôte exact et un préfixe de diagnostic de version, avant de changer les routes jeu. Ne pas promouvoir si source absente, octets différents, MIME incorrect, cache incompatible, test rouge, changement concurrent ou permissions incertaines. Tester HTML et tous JS modifiés, modules sauvegarde/reprise, styles et manifest/assets. Ne pas confondre URL d'un autre hôte et origine de l'app.
- Réutiliser les deux règles existantes host-only : 7e4c840c-c679-4add-a989-c5d8a03d606b (racine/index) et 8506c5e0-9c16-4ec9-b792-d31b1f520417 (forge-lab, recovery, autres HTML runtime, JS/CSS et art/assets). Destinations : préfixe Pages immuable + index.html ou $1. GET/HEAD ; Cache-Control:no-store ; respectOriginCacheControl:true ; condition host exacte ^shadowreach-test-mobile-ccercle\\.vercel\\.app$. Les regexp de chemins doivent exclure la traversée de répertoire et couvrir tous les fichiers runtime. Maintenir les query de cache-busting.
- Vérifier les versions de routes (absence de staging concurrent, live attendu). Stage en mode merge, lire diff exact limité à ces routes, promouvoir seulement la version attendue. Ne pas modifier les autres hôtes ni production officielle. Vérifier immédiatement depuis les vrais chemins mobiles, réponses 200, contenu exact, MIME, cache, aucun redirect de navigateur. GO235 live 1b53f722-4d14-4370-8be4-94d2a638638c. Probes GO169 ancien (03621610-7fd0-49e6-b204-96282a9c9ad9) et GO233 (23500233-1234-4a56-8235-000000000001 ; préfixe fichiers 23500233-1234-4a56-8235-000000000002).
- Version de routes juste avant bascule : b9cc2341-7a88-4ba7-938e-89b35c46741f (probes seuls ; GO225 via alias). Retour compatible uniquement après examen des sauvegardes et de leur schéma ; ne pas revenir aveuglément après progression. Version antérieure GO234 15d3fd56-d310-415e-91c8-e41903f7f343. Garder les anciennes versions ; aucun effacement.
- Le push Git peut déclencher automatiquement Vercel (GO235 READY dpl_Fn3umV6fur3bYYFpg289fvLydTan), sans que la livraison en dépende. Ne pas déclencher de nouveau build manuellement pour faire marcher ce circuit, ne pas souscrire Pro. Contrôler les limites des services et ne pas les contourner.
- CI exact 68b9a46 : 49 unitaires + 22 navigateur. 13 comparaisons texte en diagnostic et 14 sur chemins effectifs réussies ; la forge sert la méta GO232. Pas de preuve téléphone physique. L'utilisateur peut utiliser la fonction de MAJ forcée existante ; ne pas changer d'adresse ni réinstaller. Vérifier le retour de l'utilisateur et conserver sauvegarde originale/copie isolée. Aucun accès aux données personnelles.

## Historique GO234 (problème résolu au GO235)
# Déploiement — GO234 — procédures et preuves

## Adresse mobile permanente
https://shadowreach-test-mobile-ccercle.vercel.app (pas l'ancien alias GO103). Projet Vercel prj_7eqI4oRVEzZW3f4GazD4Z9s4RJ6x, team team_CozsxKm4C6NdfNQK9Hd8qKtD. Alias dpl_FTXnVN97voqwtbNgBQCDthrhWKfJ. Origine locale à préserver ; localStorage historique shadowreach.save.local et espace copie/journal forge, pas de transfert implicite inter-origines.

## Circuit sans nouveau build Vercel
Relais interne (rewrite, pas redirection navigateur) exact host mobile vers un hébergement statique test de la version validée. Ancienne origine https://abga0102-cpu.github.io/shadowrealm-test/ servait GO207, donc les règles HTML/assets ont été désactivées au GO225. Ne pas les réactiver telles quelles : version amont incorrecte, forge-lab.html et potentiels nouveaux chemins non couverts. Les règles actuelles : probe 03621610-7fd0-49e6-b204-96282a9c9ad9 active ; HTML 7e4c840c-c679-4add-a989-c5d8a03d606b désactivée ; assets 8506c5e0-9c16-4ec9-b792-d31b1f520417 désactivée ; version live 15d3fd56-d310-415e-91c8-e41903f7f343. Garder la version de rollback. Ne pas modifier production officielle ni changer protection d'accès sans accord.

## Garde de livraison
1. Vérifier source Pages/branche et ne pas écraser un site officiel ; si nécessaire envisager hébergement statique isolé gratuit, vérifier coûts et permissions avant création. Ne pas confondre Pages de production et candidat test. GO233 testé 49/49 + 22/22.
2. Vérifier version exacte sur origine amont (index.html et forge-lab.html), scripts classic/copie, styles, assets, type MIME, chemins relatifs, no-cache des HTML/probes. Vérifier absence de secrets et fichiers de sauvegarde ; ne publier que runtime.
3. Préparer routes isolées par host et GET/HEAD, test de probe dédié avant bascule. Ne pas activer les anciennes routes tant que l'origine n'est pas correcte. Vérifier les deux profils, migration et reprise ; recharger après sauvegarde vérifiée, conserver procédure de rollback compatible.
4. Vérifier adresse mobile exacte et fichiers depuis le relais, pas seulement la cible. Aucun feu vert mobile tant que version et sécurité pas prouvées. Pas de frais, pas de nouveau build Vercel comme prérequis. Dernier READY GO231 laboratoire, GO232/233 quota. À ce GO aucun nouveau déploiement mobile.

## Résultat du contrôle GO234
GET via Vercel : /forge-lab.html = GO225, /__sr_live_probe_go169 = GO207. Le relais fonctionne pour la probe, mais ne livre pas GO233. Ne réactiver aucune route de jeu vers cette origine avant publication correcte. La configuration exacte de source Pages n'a pas pu être lue : endpoint GitHub /pages refusé par le connecteur. La branche chatgpt/live-test est GO207, mais ce fait ne prouve pas qu'elle est la source Pages. Repo public, main distinct ; ne pas changer la source ou écraser la publication officielle sans vérifier. Render statique envisagé uniquement si limites de dépenses/bande passante vérifiées ; les surcoûts possibles sont documentés par https://render.com/docs/free. Aucun nouveau service créé. Solution alternative isolée à valider.
