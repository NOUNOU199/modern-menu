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
| **Client** | Cliquer sur **Essayer** sous le numéro de table, ajouter des plats et créer un ticket. Présenter son QR ou son code de secours au serveur. |
| **Salle** | Scanner le ticket ou saisir son code, relire le récapitulatif avec le client et corriger les articles si besoin. Cliquer sur **Lancer la commande** pour l’envoyer en cuisine. Confirmer ensuite le service des quantités prêtes. |
| **Cuisine** | Ouvrir une commande en attente et marquer une quantité précise ou toute une ligne comme prête. |
| **Caisse** | Retrouver la commande par table, numéro ou ticket. En cas d’article non reçu, renseigner la quantité et le motif pour déduire le prix correspondant, suppléments compris. Confirmer le paiement une fois les articles restants servis. |
| **Gérant** | Modifier la carte, consulter les ventes, gérer l’équipe et imprimer les QR des tables depuis **Réglages → Tables et QR**. |

Le suivi distingue les commandes **Partiellement prête** et **Partiellement servie** et indique les quantités par article. Le paiement est enregistré dans l’application. Les règlements de démonstration sont fictifs.

Pour filmer l’écran, ajouter `?taps` à l’adresse du menu ou de l’espace équipe. Chaque toucher affiche un repère rond jusqu’à la fin de la session. `?taps=0` le retire.

## Modifier les plats depuis un téléphone

1. Dans l’espace équipe, choisir **Gérant → Carte**. Rechercher un plat en français ou en arabe, ou choisir une catégorie.
2. Toucher un plat pour changer son prix, ses deux noms, sa catégorie, sa photo ou ses suppléments. Utiliser **Ajouter un plat** pour une nouvelle recette. Une photo est nécessaire pour le **Choix du chef**.
3. Toucher **Enregistrer**. Les menus déjà ouverts se mettent à jour dans les dix secondes ou au retour dans l’onglet. Un panier qui a changé doit être revu avant de créer le ticket. Les tickets déjà émis conservent leurs prix.
4. Pour une rupture temporaire, désactiver **Disponible**. Pour retirer le plat de la carte, ouvrir sa fiche et confirmer **Archiver le plat**. Les **Archives** permettent de le restaurer.

Les modifications et les photos sont enregistrées dans la base SQLite du restaurant. Les photos passent par le navigateur du gérant, qui les redimensionne et les convertit en JPEG. Les anciens tickets conservent une référence à leur photo.

Les tests de régression se lancent avec `npm test` et utilisent des bases temporaires isolées.

## Organisation du projet

| Dossier | Contenu |
| --- | --- |
| `frontend/` | Menu bilingue et back-office React |
| `shared/` | Règles de préparation, de service et de calcul partagées |
| `server/` | API HTTP Node.js, stockage SQLite et catalogue |
| `public/` | Pages d’entrée, feuille de styles, photos et polices |
| `scripts/` | Compilation esbuild et démarrage local |

## Adapter le menu à un restaurant

Ces fichiers définissent la configuration initiale. Les fiches personnalisées depuis l’espace équipe ont priorité sur le catalogue de départ. Relancer le serveur après une modification manuelle de ces fichiers.

| Fichier | Contenu |
| --- | --- |
| [server/restaurant.json](server/restaurant.json) | Nom en français et en arabe, monogramme, logo, ville, adresse, catégorie affichée par défaut, sélection du chef, photos grand format et lien Instagram |
| [server/catalog.json](server/catalog.json) | Catégories, plats, prix en dinars, photos et suppléments |

Les photos des plats sont dans `public/assets/menu/`, au format WebP sans détourage. Pour la sélection du chef, `featuredPhotos` permet de fournir une version haute résolution de chaque photo avec sa largeur en pixels et, si nécessaire, un cadrage pour téléphone (`mobileFocus`). Le logo est dans `public/assets/logo-comptoir.svg`.

La version personnalisée pour Staifi Grill se trouve sur la branche [`staifi-grill`](https://github.com/NOUNOU199/modern-menu/tree/staifi-grill).

### Crédits photo

Sauf mention contraire, les photos de la démonstration proviennent d’[Unsplash](https://unsplash.com) et sont utilisées selon la [licence Unsplash](https://unsplash.com/license).

| Plat | Photographe |
| --- | --- |
| soupe | [Anastasia Zhenina](https://unsplash.com/photos/black-ceramic-bowl-with-rice-and-spoon-Fbx4jOGo-V4) |
| cesar | [Monika Grabkowska](https://unsplash.com/photos/vegetable-salad-pCxJvSeSB5A) |
| salade-variee | [Elena Leya](https://unsplash.com/photos/a-colorful-salad-bowl-with-many-fresh-ingredients-_vy3L5n8VnI) |
| houmous | [Imad 786](https://unsplash.com/photos/a-plate-of-hummus-pita-bread-and-a-bowl-of-olive-oil-n5I4Ix008-0) |
| brochettes-poulet | [Zayed Ahmed Zadu](https://unsplash.com/photos/a-blue-plate-topped-with-meat-and-vegetables-2EhrT8L_IWo) |
| brochettes-viande | [Markus Winkler](https://unsplash.com/photos/grilled-meat-skewers-with-fries-WHtVB-RiW2I) |
| merguez | [Benoît Prieur](https://commons.wikimedia.org/wiki/File:Barbecue,_merguez,_saucisses_et_brochettes.JPG) · [CC0](https://creativecommons.org/publicdomain/zero/1.0/) |
| cotelettes | [Eiliv Aceron](https://unsplash.com/photos/fries-and-meat-on-brown-woven-tray-HbVpKntpMts) |
| poulet-grille | [Mark DeYoung](https://unsplash.com/photos/cooked-dish-mjcJ0FFgdWI) |
| assiette-mixte | [Abdul Raheem Kannath](https://unsplash.com/photos/a-delicious-platter-of-grilled-meats-and-bread-JKzNG58rwOA) |
| couscous | [Othman Alghanmi](https://unsplash.com/photos/couscous-with-meat-and-a-topping-Bi_hJh5oEtA) |
| tajine | [Naitian（Tony） Wang](https://unsplash.com/photos/roasted-chicken-on-bowl-TLOHHQ3tjCM) |
| dorade | [Keesha's Kitchen](https://unsplash.com/photos/a-plate-of-fish-and-lemons-KRbF_wsztBE) |
| frites | [Joshua Soliz](https://unsplash.com/photos/french-fries-and-ice-cream-served-on-a-checkered-paper-vFn49E_OpIs) |
| margherita | [Aurélien Lemasson-Théobald](https://unsplash.com/photos/round-cooked-pizza-x00CzBt4Dfk) |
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

La carte associe Newsreader et Aref Ruqaa pour les titres en français et en arabe, Figtree et Readex Pro pour le texte et les prix. La mention manuscrite du chef utilise La Belle Aurore. L’espace équipe reprend ces mêmes polices. L’application sert les polices depuis `public/assets/fonts/`, où chaque famille est accompagnée de sa [licence SIL Open Font License 1.1](https://openfontlicense.org).

## Démo publique en ligne

`MODERN_MENU_PUBLIC_DEMO=1` prépare la démonstration pour Internet. Chaque visiteur reçoit son propre restaurant Le Comptoir, avec ses commandes, ses prix et ses photos. Personne d’autre ne les voit. Le restaurant est effacé après 24 heures sans visite.

- Les rôles s’ouvrent d’un toucher, sans mot de passe partagé.
- Deux téléphones ouverts séparément se rejoignent lorsque le serveur scanne le QR du ticket. **Deuxième téléphone**, dans l’espace équipe, affiche aussi un QR d’invitation.
- Chaque restaurant est limité à 8 Mo et l’ensemble à 300 restaurants ou 300 Mo. Les plus anciens sont effacés en premier.
- Le serveur refuse de démarrer sur une adresse publique sans HTTPS.

Le `Dockerfile` lance ce mode. Sur un serveur avec Docker, `docker-compose.demo.yml` le démarre avec des limites de mémoire et de processeur, derrière un proxy HTTPS. Ailleurs, l’hébergeur fournit `PORT` et l’adresse publique (`RAILWAY_PUBLIC_DOMAIN`, `RENDER_EXTERNAL_URL` ou `MODERN_MENU_PUBLIC_URL`). Un volume monté sur `/data` conserve les essais pendant les redémarrages. Ce mode convient aux essais, pas au service d’un vrai restaurant.

| Variable | Usage |
| --- | --- |
| `MODERN_MENU_DEMO_DIR` | Dossier des restaurants d’essai, `data/spaces` par défaut |
| `MODERN_MENU_CLIENT_IP_HEADER` | En-tête d’adresse IP fourni par le proxy de l’hébergeur, par exemple `x-real-ip` |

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
