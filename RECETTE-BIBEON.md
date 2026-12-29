# Recette BIBEON — panier commun

**Ne pas fusionner dans main ni publier sur bibeon.fr.** Branche de test dans un dépôt public, sans secrets ni données de clients. Le site en production reste inchangé.

- Les six fiches produits partagent `cart-core.js` et `site-bridge.js`. Les anciens boutons NCP PayPal, le panier de démonstration et la recherche/copie manuelle du relais sont retirés de ce parcours.
- Le stockage local de recette (`bibeon-cart-recette-v1`) contient exclusivement SKU, quantités et coloris.
- Le panier `panier-recette.html` transmet la sélection dans un fragment d'URL vers la page de test du Worker Cloudflare 1.5. Le serveur doit recalculer les prix et refuser les commandes incohérentes.
- Le paiement n'est pas activé sur le site commercial par ces fichiers. Le Worker 1.5 a été déployé et validé par la commande fictive multi-offres de 100,50 € à domicile, avec les deux emails reçus. La vérification serveur du relais a été validée en 1.4.
- Le formulaire externe de parrainage après achat est désactivé sur la boutique de recette ; le champ de parrainage est testé dans le Worker.
- Le paragraphe ajouté à confidentialité est un brouillon technique de recette. Avant mise en vente, finaliser les traitements réels, la conservation et les transferts, vérifier les textes de livraison / CGV et tarifs au changement de période.
- Ne pas réutiliser les identifiants de test ou la clé Mondial Relay exposée pour le lancement ; renouveler celle-ci. Aucun changement de configuration Cloudflare n'est effectué par cette branche.

Test de recette : ajouter 1 BIBEON Ambre et un lot de 3 BIBEON Lierre / Ambre / Glycine. À la date des prix de lancement, vérifier 97,00 € en relais, ou 100,50 € à domicile. Valider un véritable relais, payer avec un compte acheteur PayPal Sandbox et vérifier les deux courriels fictifs. Tester la facturation distincte de l'adresse de livraison. Avant mise en vente, valider le paiement réel (compte PayPal ou carte, adresse de facturation correcte), la protection et la durée de conservation des données, le déclenchement des emails, les erreurs et la reprise de paiement.

## Préparation juridique — 28 décembre 2026

- CM2C choisi et inscription confirmée ; paiement par virement à venir, adhésion non active à ce stade. Les deux pages légales contiennent les coordonnées officielles (49 rue de Ponthieu, 75008 Paris, www.cm2c.net). Relire les mentions fournies par CM2C une fois le compte activé, retirer les mentions de projet et ne publier ces conditions comme applicables qu’après activation. Aucun justificatif, identifiant d’adhésion ou document bancaire n’est ajouté au dépôt.
- CGV : parcours panier avant PayPal, livraison/facturation, délai et remboursement. La page livraison/retours a été rendue cohérente. Les prix, les 30 jours de retour, les frais de retour pris en charge et les règles de parrainage restent inchangés.
- Avant ouverture, implémenter la rétractation en ligne (L.221-21 et décret 2026-3, en vigueur depuis le 19 juin 2026) : lien visible, formulaire en deux étapes de confirmation et accusé de réception durable contenant la déclaration et son horodatage. Puis ajouter le lien aux CGV et au pied de page. Ne pas annoncer une fonctionnalité inexistante.
- Vérifier les dates de précommande, les promesses de livraison, le bon de retour prépayé, les informations fiscales, la zone de livraison (notamment Corse), le numéro de téléphone et les mentions obligatoires de garantie. Vérifier la confirmation contractuelle durable et la politique de confidentialité avant les paiements réels.
- Sources officielles : https://www.cm2c.net/comment-nous-saisir.php ; https://www.economie.gouv.fr/mediation-conso/vous-etes-un-professionnel/vos-principales-obligations-0 ; https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/delais-de-reflexion-ou-de-retractation-comment-sappliquent-t-ils ; https://www.legifrance.gouv.fr/codes/id/LEGISCTA000044142505/ .

## Panier à l'adresse définitive (préparation, non commercial)

- `panier.html` reprend la présentation de la recette 1.5 (logo, sélection, coloris, quantités, livraison et total). `site-bridge.js` dirige les six fiches et les liens de panier vers cette page, sur le même domaine. Aucune commande ne peut être envoyée : le bouton de paiement est désactivé et aucun formulaire de coordonnées n'est présent. Le total est indicatif, calculé localement.
- Le panier `panier-recette.html` et le Worker 1.5 restent disponibles pour la recette fictive. L'accès est séparé et clairement signalé. La page de préparation n'est pas à publier telle quelle comme parcours marchand.
- Tests locaux : test-bridge.cjs et test-ouverture-dom.cjs réussis (97 € relais / 100,50 € domicile, modifications, persistance, paiement verrouillé). Le binaire Chromium étant absent, le test navigateur n'a pas pu être exécuté ; vérifier la présentation réelle et le mobile lors de la recette finale.
- Prochaine étape : raccorder au panier natif les coordonnées de livraison/facturation, la vérification serveur du relais, la validation des CGV et les routes de paiement réelles isolées des tests ; retirer le lien vers la recette du site public et ne jamais activer le paiement sur simple paramètre navigateur.


## Préparation 1.6.1 — panier commercial et rétractation

- Le formulaire commercial est raccordé aux six offres ; le serveur contrôle le prix, les CGV, les adresses, la confirmation PayPal et la disponibilité du relais. Le site et l’API gardent les paiements fermés tant que les paramètres de préparation manquent. La livraison à domicile (3,50 €) est indépendante de la clé Mondial Relay. Lorsque le relais n’est pas disponible, il apparaît temporairement indisponible dans le panier, sans masquer le mode domicile.
- Nouveau formulaire de rétractation en deux étapes avec déclaration horodatée, accusé de réception et notification vendeur. Le traitement ne déclenche aucun remboursement automatique. Le formulaire doit rester accessible aussi après une fermeture des ventes, et les envois incertains doivent être contrôlés. Les CGV / retours comportent le lien et le pied de page est complété.
- La confidentialité est mise à jour en brouillon technique : vérifier les durées, les transferts et les paramètres de conservation avant mise en production. Ne jamais présenter l'adhésion CM2C comme active sans confirmation.
- Les tests locaux utilisent exclusivement des prestataires simulés. Pas de paiement ou d'e-mail réel exécuté. Aucune fusion dans main.
