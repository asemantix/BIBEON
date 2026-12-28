# Recette BIBEON — panier commun

**Ne pas fusionner dans main ni publier sur bibeon.fr.** Branche de test dans un dépôt public, sans secrets ni données de clients. Le site en production reste inchangé.

- Les six fiches produits partagent `cart-core.js` et `site-bridge.js`. Les anciens boutons NCP PayPal, le panier de démonstration et la recherche/copie manuelle du relais sont retirés de ce parcours.
- Le stockage local de recette (`bibeon-cart-recette-v1`) contient exclusivement SKU, quantités et coloris.
- Le panier `panier-recette.html` transmet la sélection dans un fragment d'URL vers la page de test du Worker Cloudflare 1.5. Le serveur doit recalculer les prix et refuser les commandes incohérentes.
- Le paiement n'est pas activé sur le site commercial par ces fichiers. Le Worker 1.4 est le dernier déploiement validé à ce stade. Le Worker 1.5 doit être déployé en sandbox avant le test réel du nouveau panier.
- Le formulaire externe de parrainage après achat est désactivé sur la boutique de recette ; le champ de parrainage est testé dans le Worker.
- Le paragraphe ajouté à confidentialité est un brouillon technique de recette. Avant mise en vente, finaliser les traitements réels, la conservation et les transferts, vérifier les textes de livraison / CGV et tarifs au changement de période.
- Ne pas réutiliser les identifiants de test ou la clé Mondial Relay exposée pour le lancement ; renouveler celle-ci. Aucun changement de configuration Cloudflare n'est effectué par cette branche.

Test de recette : ajouter 1 BIBEON Ambre et un lot de 3 BIBEON Lierre / Ambre / Glycine. À la date des prix de lancement, vérifier 97,00 € en relais, ou 100,50 € à domicile. Valider un véritable relais, payer avec un compte acheteur PayPal Sandbox et vérifier les deux courriels fictifs. Tester la facturation distincte de l'adresse de livraison. Avant mise en vente, valider le paiement réel (compte PayPal ou carte, adresse de facturation correcte), la protection et la durée de conservation des données, le déclenchement des emails, les erreurs et la reprise de paiement.
