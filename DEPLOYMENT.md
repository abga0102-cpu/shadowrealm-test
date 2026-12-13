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
