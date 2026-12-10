# Reprise des tests Shadowreach sans Copilot

Base isolée : `e38fc9210cf87b6927e4d7d07bc6d52be79dbcca`. Main observé : `52c0b2cff643ef4920c16bd9caac4d92b606316f`. Aucun code de jeu, sauvegarde, économie ou déploiement de production modifié.

Les erreurs du 9 décembre provenaient du lanceur Python Windows et de l'absence du navigateur Playwright téléchargé, pas d'une régression reproduite du jeu.

La configuration commune utilise désormais `python` sur Windows et `python3` ailleurs, avec la racine du dépôt comme cwd explicite. Les recettes historiques et visuelles héritent de cette configuration. Le Chromium livré par Playwright reste le défaut et le projet WebKit iPhone n'est pas modifié.

Diagnostic local Windows (PowerShell, depuis le dépôt, dépendances déjà installées) :

```powershell
node --test tests/playwright-launch-options.test.cjs
$env:SHADOWREACH_CHROMIUM_CHANNEL='msedge'
npm.cmd run test:e2e -- --project=chromium-desktop --list
npm.cmd run test:e2e -- --project=chromium-desktop
Remove-Item Env:SHADOWREACH_CHROMIUM_CHANNEL
```

Le navigateur Edge doit être réellement installé et compatible avec Playwright 1.55. Ne pas traiter `--list` comme une exécution des parcours. Ne pas utiliser un npx téléchargé hors du dépôt. En CI, l'option Edge est ignorée ; les deux projets exigés restent en place. Aucun test navigateur n'est déclaré réussi par le test de configuration. L'anomalie WebKit #503 reste hors de ce lot.

Ne pas publier ce travail sur main ni écraser la branche Copilot. La branche de diagnostic n'est pas une nouvelle adresse de jeu à utiliser pour une sauvegarde personnelle.
