# SHADOWREACH — État de la mission Copilot (mémoire permanente)

Dernière mise à jour : 2026-12-09. Rapports au propriétaire en français.

> **Reprise sans historique : lire d'abord `SHADOWREACH_MISSION.md`** (instructions, décisions, autorisations, restrictions, protocole de reprise et verrou partagé `scripts/mission-lock.cjs`). Les reprises automatiques ne sont autorisées que via ce verrou (v2 durcie : aucune récupération automatique, libération réservée au jeton, `break` manuel archivé ; portée : sessions locales du même clone uniquement ; auto-test `scripts/mission-lock-selftest.cjs` : 28 contrôles, 8 exécutions consécutives réussies le 2026-12-09 ; commandes et limites détaillées dans la section B de la mission). Aucune automatisation activée.

## Références vérifiées
- `main` = `52c0b2cff643ef4920c16bd9caac4d92b606316f` (fusion #501), vérifié via `git fetch` le 2026-12-09.
- Branche de travail locale : `abga0102-cpu-shadowreach-autonomous-mission` (départ : SHA ci-dessus). La branche distante `copilot/shadowreach-autonomous-development` pointe aussi sur ce SHA.
- HEAD distant de la branche de mission : `f83640ac4509f4e78b61227bc78dc16733fa0628` (docs uniquement, poussé en fast-forward le 2026-12-09).
- Preview Vercel de ce SHA : statut success, `https://shadowrealm-test-meyr8x72i-ccercle.vercel.app` ; l'accès renvoie 302 vers `vercel.com/sso-api` : **protection SSO Vercel confirmée**. Le propriétaire doit être connecté à son compte Vercel sur le téléphone (ou décider de désactiver la protection). L'alias de branche stable exact est visible dans le tableau de bord Vercel (non déductible de façon fiable ; non vérifié).

## Décisions et restrictions permanentes
Voir le grand prompt (sections 19 et 21) : pas de merge dans `main`, pas de production, pas de force-push, pas de suppression de branche, pas d'achat/service payant, Sanctuaire suspendu, aucun rééquilibrage économique sans validation, pas de copie d'actifs Forge Master. Seules les previews Vercel gratuites et isolées sont autorisées.

## Constats d'audit (P0 : sauvegardes / preview)
- Sauvegarde = `localStorage` du navigateur uniquement (clé principale `shadowreach.save.local`, sauvegardes tournantes `save-safety-v340.js`, récupération `save-recovery-v341.js`). Aucun compte, aucun backend : le stockage est **isolé par origine**. Une progression jouée sur l'adresse de production n'est donc pas visible depuis une autre adresse.
- Import/export de sauvegarde existants (`import-save-guard-v207.js`, `import-progression-authority-v299.js`) : base de la récupération initiale sur la preview.
- Vercel est relié au dépôt (déploiements `Preview` automatiques par commit, environnement `Preview`). Dernier déploiement observé : `shadowrealm-test-jmz0e6h6o-ccercle.vercel.app`, statut success.
- Les URL de preview répondent `302` sans session : la protection de déploiement Vercel est probablement active (à confirmer ; le propriétaire devra être connecté à Vercel sur son téléphone, ou désactiver la protection pour ce projet — décision du propriétaire).
- Une URL stable existe via l'alias de branche Vercel (`shadowrealm-test-git-<branche>-ccercle.vercel.app`) : même origine à chaque push de la branche, donc même `localStorage`. Non encore vérifiée (voir « À faire »).

## Anomalies connues
- WebKit iPhone : débordement horizontal de 62 px dans `tests/phase-accomplishments-tabs-v550.spec.js:77` (propriétaire `accomplishments-canonical-v139.js`). La PR #503 ouverte (`fix/pass-narrow-layout-20261201`) touche ce propriétaire et ce test : ne pas la dupliquer ; vérifier son état avant toute correction.
- Journal historique du 30/11 : 514 réussis / 281 échoués / 47 ignorés (à re-vérifier ; non reproduit à ce jour).

## Tâches
- Terminé : lecture du grand prompt, de `AGENTS.md`/`ARCHITECTURE.md`, de `PROJECT_CONTINUITY.md` ; création des documents de mémoire ; audit sauvegarde/déploiement (ci-dessus).
- En cours : installation de Playwright (Chromium/WebKit) pour reproduire l'anomalie WebKit.
- Prochaines : reproduction du débordement à 320/353/390/430 px ; décision sur #503 ; vérification de l'alias de branche Vercel et de la protection ; page de récupération/import de progression initiale ; benchmark Forge Master sourcé.

## Validations
Aucun test du jeu exécuté avec succès à ce jour sur le SHA `52c0b2c` ; aucun test sur iPhone physique.

## Exécution du 2026-12-09 (reprise, lot sans code)
- Verrou local acquis (`mission-lock.cjs`), branche `copilot/shadowreach-autonomous-development` récupérée à `f4acf1e` ; `main` = `52c0b2c` inchangé ; PR ouvertes inspectées (#503, #502, #477… non dupliquées).
- Tentative de mesure de base (tests de sauvegarde/import/récupération, Chromium) : **non concluante**. Sous Windows, `python3` n'est pas utilisable pour le `webServer` de Playwright (code 9009 → serveur `python -m http.server 8080` lancé à part), et l'installation du navigateur Playwright 1.55 (chromium-1187) reste incomplète (`headless_shell.exe`/`chrome.exe` absents, téléchargement bloqué). Les 20 échecs observés sont dus à `browserType.launch: Executable doesn't exist`, **pas à une régression du jeu**. Aucun test WebKit/iPhone exécuté.
- Piège : `npx playwright install` hors dépôt peut installer une autre révision (1255) ; utiliser `node_modules\.bin\playwright.cmd install chromium` après `npm.cmd install` (PowerShell bloque `npm.ps1` : utiliser `npm.cmd`/`npx.cmd`). Projets Playwright : `chromium-desktop`, `webkit-iphone`.
- Prochaine étape : obtenir un navigateur Playwright fonctionnel (réseau/CI), puis re-mesurer la base, reproduire le débordement WebKit et construire la procédure d'import initial sur la preview.

## Retour arrière
Aucune modification de code de jeu à ce jour : un simple `git reset`/suppression de la branche de mission suffit (sur validation du propriétaire).

## Nécessitent une autorisation du propriétaire
- Désactiver la protection de déploiement Vercel des previews (si confirmée).
- Toute écriture dans la sauvegarde officielle ou synchronisation bidirectionnelle.
- Tout merge, déploiement de production, rééquilibrage économique.
