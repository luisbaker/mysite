# Design du portfolio

## Idée

Le portfolio se lit comme un réseau de métro. Chaque réalisation est une station ; les deux lignes se rejoignent au tableau de synthèse E5, où toutes les réalisations sont croisées avec les compétences. Le choix vient d'un fait : la liaison à 100 Gb/s entre Paris et Montreuil emprunte les tunnels du métro.

Le site évoque la signalétique du métro sans reprendre de logo ni de police officielle.

## Couleurs

Les variables sont en tête de `public/css/style.css`.

| Variable | Clair | Sombre | Rôle |
|---|---|---|---|
| `--plaque` | `#16258a` | `#1b2c9c` | Plaque, navigation, labo, pied de page |
| `--ligne-e` | `#ffcd00` | identique | Ligne E : réalisations en entreprise |
| `--ligne-p` | `#7bd3a2` | identique | Ligne P : projets personnels |
| `--fond` / `--teinte` | `#ffffff` / `#eff2fc` | `#0c1131` / `#131a43` | Fonds des sections, en alternance |
| `--encre` / `--encre-2` | `#10163f` / `#434b78` | `#eef0ff` / `#b6bee6` | Texte principal / secondaire |
| `--lien` | `#1f35b5` | `#aebcff` | Liens et codes de compétences |

Le jaune et le vert désignent les lignes. Ne les utilisez pas pour du texte sur fond clair : le contraste est insuffisant.

## Typographie

- **Signika** (titres, boutons, noms de stations) : dessinée pour la signalétique.
- **Source Sans 3** (texte courant) : 17 px, lignes de 70 caractères environ.

## Composants

- **Plaque sur carreaux** : réservée à l'accueil et au contact, pour ouvrir et fermer la page.
- **Plan** : horizontal au-delà de 1100 px, vertical en dessous. Il est généré depuis `data.js`, mais le tracé suppose deux lignes.
- **Station** : trait de 12 px et point blanc cerclé, dans la liste, le plan et les fiches.
- **Fiche** : rappelle la ligne en haut et propose la station suivante en bas.
- **Niveau** : une à cinq stations remplies.

## À éviter

- Surtitres au-dessus des titres, cartes imbriquées, icônes décoratives.
- Une troisième couleur de ligne sans troisième catégorie de réalisations.
- D'autres animations que le tracé du plan à l'ouverture. Tout mouvement est coupé si le visiteur a réduit les animations.
