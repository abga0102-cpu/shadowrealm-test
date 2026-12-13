# Problèmes, causes et solutions — GO234

- GO233 : échec navigateur 21/22 au GO232. Cause : test probe codait GO230, déclenchait une navigation pendant page.evaluate. Correction 68b9a46 : lire meta build dynamique, vérifier absence de reload et conservation profil/pending/original. CI 49/49 + 22/22 succès. Ne pas changer le moteur pour masquer ce défaut de fixture.
- GO231 : deux tests historiques attendaient vente automatique après équiper ; corrigés pour vente explicite (7c399824). Préserver protection rejeu et Or.
- Quota Vercel build-rate-limit : ne pas redéclencher pour résoudre. L'ancienne méthode alternative reste à restaurer : Pages GO207 obsolète, règles désactivées GO225. Utiliser DEPLOYMENT.md, pas l'alias GO103. Pas de feu vert mobile avant vérification amont et relais.
- GO232 test comparaison absent de la liste CI explicite : quatre scénarios ciblés exécutés séparément ; intégrer au prochain lot pertinent.
- Sauvegarde physique de l'utilisateur non inspectée au GO234, iPhone installé non testé. Ne pas présenter tests WebKit simulés comme preuve du téléphone réel.

- Confirmation GO234 : probe Pages retourne GO207, application forge mobile retourne GO225, branche GO233 validée mais non livrée. L'accès aux réglages de publication Pages est indisponible via connecteur (endpoint refusé). Ne pas prétendre avoir restauré le circuit. Aucun nouveau service Render ni règle live modifiés.
