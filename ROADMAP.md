# Priorités après GO234

1. P0 : rendre le GO233 testé accessible sur l'origine mobile permanente sans nouveau build Vercel, sans changer l'adresse, sans écraser Pages officiel. Valider amont statique et relais host-only avant activation.
2. P0 : vérifier copie de sauvegarde, reprise explicite, échange réversible et rechargement sur l'adresse réelle. Ne pas demander de forcer avant validation. Ajouter le test comparaison GO232 à la suite CI lorsque lot runtime justifie relance, sans affaiblir les tests.
3. P1 : forge ergonomique, portrait, comparaison, stabilité mobile. Aucun changement de balance sans autorisation.
4. Actualiser documentation des deux projets après chaque GO. Prochain GO : 235.
