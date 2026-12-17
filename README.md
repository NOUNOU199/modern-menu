# Modern Menu · Menu et commandes

Menu numérique bilingue en français et en arabe pour restaurants, avec commande à table. La démonstration utilise un restaurant fictif, **Le Comptoir**. Le client compose son ticket depuis le QR de sa table. Le personnel le vérifie, suit la préparation et le service par article, puis enregistre le règlement.

## Démarrage rapide

**Prérequis** · Node.js 22.13 ou plus récent et npm.

```sh
git clone https://github.com/NOUNOU199/modern-menu.git
cd modern-menu
npm run local
```

La commande installe les dépendances si nécessaire et démarre la démonstration en arrière-plan. Si elle tourne déjà, la commande affiche directement les liens.

| Interface | Adresse |
| --- | --- |
| Menu client | [localhost:4173](http://localhost:4173/) |
| Espace équipe | [localhost:4173/admin](http://localhost:4173/admin) |

Pour arrêter le serveur lancé en arrière-plan, utiliser `npm run local -- stop`. Pour travailler avec les journaux dans le terminal, lancer `npm ci` puis `npm run dev` et arrêter avec `Ctrl+C`. La commande `npm run build` compile les deux interfaces React.

## Tester une commande

La démonstration initialise une salle de 30 tables, le catalogue de 28 articles et des comptes de salle, de cuisine, de caisse et de gestion. Les boutons de connexion permettent d’essayer chaque profil. Pour utiliser plusieurs profils en parallèle, ouvrir des sessions de navigateur distinctes.

| Profil | Parcours |
| --- | --- |
| **Client** | Cliquer sur **Essayer la table 01**, ajouter des plats et créer un ticket. Présenter son QR ou son code de secours au serveur. |
| **Salle** | Scanner le ticket ou saisir son code, relire le récapitulatif avec le client et corriger les articles si besoin. Cliquer sur **Lancer la commande** pour l’envoyer en cuisine. Confirmer ensuite le service des quantités prêtes. |
| **Cuisine** | Ouvrir une commande en attente et marquer une quantité précise ou toute une ligne comme prête. |
| **Caisse** | Retrouver la commande par table, numéro ou ticket. En cas d’article non reçu, renseigner la quantité et le motif pour déduire le prix correspondant, suppléments compris. Confirmer le paiement une fois les articles restants servis. |
| **Gérant** | Consulter les ventes, gérer l’équipe et les disponibilités, et imprimer les QR des tables depuis **Réglages → Tables et QR**. |

Le suivi distingue les commandes **Partiellement prête** et **Partiellement servie** et indique les quantités par article. Le paiement est enregistré dans l’application. Les règlements de démonstration sont fictifs.

Pour filmer l’écran, ajouter `?taps` à l’adresse du menu ou de l’espace équipe : chaque toucher affiche un repère rond jusqu’à la fin de la session. `?taps=0` le retire.

## Organisation du projet

| Dossier | Contenu |
| --- | --- |
| `frontend/` | Menu bilingue et back-office React |
| `shared/` | Règles de préparation, de service et de calcul partagées |
| `server/` | API HTTP Node.js, stockage SQLite et catalogue |
| `public/` | Pages d’entrée, feuille de styles, photos et polices |
| `scripts/` | Compilation esbuild et démarrage local |

## Adapter le menu à un restaurant

Deux fichiers suffisent pour configurer un nouveau restaurant. Relancer le serveur après modification.

| Fichier | Contenu |
| --- | --- |
| [server/restaurant.json](server/restaurant.json) | Nom en français et en arabe, monogramme, logo, accroche, texte d’introduction, adresse, catégorie affichée par défaut, plats mis en avant et lien Instagram |
| [server/catalog.json](server/catalog.json) | Catégories, plats, prix en dinars, photos et suppléments |

Les photos des plats sont dans `public/assets/menu/`, au format WebP rond sur fond transparent, 560 × 560 px. Le logo est dans `public/assets/logo-comptoir.svg`.

La version personnalisée pour Staifi Grill se trouve sur la branche [`staifi-grill`](https://github.com/NOUNOU199/modern-menu/tree/staifi-grill).

### Crédits photo

Les photos de la démonstration proviennent d’[Unsplash](https://unsplash.com) et sont utilisées selon la [licence Unsplash](https://unsplash.com/license).

| Plat | Photographe |
| --- | --- |
| soupe | [Anastasia Zhenina](https://unsplash.com/photos/black-ceramic-bowl-with-rice-and-spoon-Fbx4jOGo-V4) |
| cesar | [Monika Grabkowska](https://unsplash.com/photos/vegetable-salad-pCxJvSeSB5A) |
| salade-variee | [Elena Leya](https://unsplash.com/photos/a-colorful-salad-bowl-with-many-fresh-ingredients-_vy3L5n8VnI) |
| houmous | [Imad 786](https://unsplash.com/photos/a-plate-of-hummus-pita-bread-and-a-bowl-of-olive-oil-n5I4Ix008-0) |
| brochettes-poulet | [tommao wang](https://unsplash.com/photos/a-close-up-of-a-skewer-of-food-on-a-stick-BTtg_WtqBvM) |
| brochettes-viande | [Markus Winkler](https://unsplash.com/photos/grilled-meat-skewers-with-fries-WHtVB-RiW2I) |
| merguez | [pariwat pannium](https://unsplash.com/photos/a-wooden-tray-topped-with-hot-dogs-and-vegetables-mSGwhDVBvR0) |
| cotelettes | [Mayumi Maciel](https://unsplash.com/photos/a-wooden-plate-topped-with-meat-on-top-of-a-wooden-table-5UkRSsJFxYw) |
| poulet-grille | [Mark DeYoung](https://unsplash.com/photos/cooked-dish-mjcJ0FFgdWI) |
| assiette-mixte | [Abdul Raheem Kannath](https://unsplash.com/photos/a-delicious-platter-of-grilled-meats-and-bread-JKzNG58rwOA) |
| couscous | [Othman Alghanmi](https://unsplash.com/photos/couscous-with-meat-and-a-topping-Bi_hJh5oEtA) |
| tajine | [Naitian（Tony） Wang](https://unsplash.com/photos/roasted-chicken-on-bowl-TLOHHQ3tjCM) |
| dorade | [Keesha's Kitchen](https://unsplash.com/photos/a-plate-of-fish-and-lemons-KRbF_wsztBE) |
| frites | [Joshua Soliz](https://unsplash.com/photos/french-fries-and-ice-cream-served-on-a-checkered-paper-vFn49E_OpIs) |
| margherita | [Brelyn Bashrum](https://unsplash.com/photos/a-slice-of-pizza-with-melted-cheese-being-lifted-kpz1Y1tikGM) |
| quatre-fromages | [Ivan Torres](https://unsplash.com/photos/cheese-pizza-with-tomatoes-and-rosemary-MQUqbmszGGM) |
| pizza-pepperoni | [Husien Bisky](https://unsplash.com/photos/a-whole-pepperoni-pizza-on-a-dark-background-fHX9cScxh4o) |
| burger | [Louis Hansel](https://unsplash.com/photos/cheese-burger-t9Y3a9O6XNY) |
| chicken-burger | [Kiros Amin](https://unsplash.com/photos/a-delicious-burger-with-onion-rings-and-cheese-SALSWT9GCeM) |
| tacos | [Leanna Myers](https://unsplash.com/photos/a-plate-of-food-0Pr5YeRW3Z4) |
| chawarma | [Orkun Orcan](https://unsplash.com/photos/a-burrito-with-a-side-of-pickles-and-a-small-bowl-of-ranch-dressing-C7ESFm-638Q) |
| fondant | [Max Griss](https://unsplash.com/photos/chocolate-cake-on-white-ceramic-plate-Pzjez86SsvQ) |
| fruits | [NordWood Themes](https://unsplash.com/photos/tray-of-fruits-wCOeExwF1JI) |
| jus-orange | [Declan Sun](https://unsplash.com/photos/four-colorful-drinks-on-a-wooden-surface-1jrNzT68M6A) |
| the | [Massimo Adami](https://unsplash.com/photos/mint-in-clear-glass-drinking-glasses-Lj6OgKfNkdI) |
| cafe | [Mockup Graphics](https://unsplash.com/photos/white-ceramic-mug-with-brown-liquid-gkzFuyAeXeY) |
| eau | [Giorgio Trovato](https://unsplash.com/photos/clear-drinking-glass-on-white-table-rCzy18K9hq0) |
| soda | [Giorgio Trovato](https://unsplash.com/photos/clear-glass-bottle-with-red-and-silver-cap-b3KavKHLrMU) |

### Crédits typographiques

Les polices sont servies par l’application depuis `public/assets/fonts/`, sans service externe. [Archivo](https://github.com/Omnibus-Type/Archivo) pour les titres et [Readex Pro](https://github.com/ThomasJockin/readexpro) pour le texte et l’arabe sont distribuées sous [SIL Open Font License 1.1](https://openfontlicense.org). Les licences accompagnent les fichiers dans le même dossier.

## Configuration du serveur

Le mode démonstration écoute uniquement sur la boucle locale et stocke ses données dans `data/demo.sqlite`. Pour démarrer le mode service, définir le compte gérant dans l’environnement ou dans un fichier `.env`, puis lancer `npm ci` et `npm start`.

| Variable | Usage |
| --- | --- |
| `MODERN_MENU_MANAGER_EMAIL` | Adresse du premier compte gérant |
| `MODERN_MENU_MANAGER_PASSWORD` | Mot de passe initial du gérant, au moins 12 caractères |
| `MODERN_MENU_HOST` | Adresse d’écoute, `127.0.0.1` par défaut |
| `MODERN_MENU_PORT` | Port HTTP, `4173` par défaut |
| `MODERN_MENU_DB` | Chemin de la base SQLite, `data/modern-menu.sqlite` en mode service |
| `MODERN_MENU_PUBLIC_URL` | Adresse publique du menu utilisée lors de la génération des QR |

L’accès à la caméra fonctionne sur localhost ou via HTTPS. Pour utiliser les QR sur les téléphones du restaurant, servir l’application derrière un accès HTTPS et renseigner `MODERN_MENU_PUBLIC_URL` avant l’impression.
