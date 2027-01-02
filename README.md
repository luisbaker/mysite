# Luis Ferreira · Portfolio BTS SIO option SISR (Ingetis Paris · BoucheCousue)

Portfolio professionnel de **Luis Ferreira**, étudiant en **BTS SIO option SISR** (Solutions d'Infrastructure, Systèmes et Réseaux — Réforme 2020) au sein de l'école supérieure d'informatique **[Ingetis Paris](https://www.ingetis.com)** (Paris 5e), en alternance chez **[BoucheCousue](https://bouchecousue.com)** (Paris 10e).

Ce site sert de support officiel pour les épreuves professionnelles du BTS SIO (**E5**, et réalisations pour l'**E6**) et présente mes réalisations en entreprise et en formation, mon tableau de synthèse officiel, mes compétences et ma veille technologique sur le **Wi-Fi 7 (IEEE 802.11be)**.

---

## Arborescence du projet

```text
mysite/
├── docs/
│   └── tableau-de-synthese-e5.xlsx          # Tableau de synthèse E5 source (modèle officiel 2026)
├── public/                                  # Racine du site statique (embarquée dans le binaire Go)
│   ├── index.html                           # Structure HTML5 sémantique et accessible (sans photo ni certifications)
│   ├── css/
│   │   └── style.css                        # Feuille de style (signalétique de métro, responsive, impression du CV)
│   ├── js/
│   │   ├── data.js                          # TOUTES les données centralisées (Ingetis, BoucheCousue, réalisations, veille, CV)
│   │   └── main.js                          # Logique Vanilla JS (rendu dynamique, filtres, modales, thème)
│   ├── img/                                 # Textures de carreaux (mode clair et mode sombre)
│   ├── docs/
│   │   ├── tableau-de-synthese-e5.pdf         # Tableau de synthèse officiel en PDF téléchargeable
│   │   └── tableau-de-synthese-e5.png         # Aperçu haute définition du tableau officiel
│   └── robots.txt                           # Anti-indexation : tous les robots bloqués
├── DESIGN.md                                # Règles visuelles du site (couleurs, typographie, composants)
├── main.go                                  # Serveur Go (site public, /health, HTTPS forcé + HSTS)
├── go.mod                                   # Module Go (aucune dépendance externe)
├── Dockerfile                               # Build Koyeb : binaire statique dans une image distroless
└── README.md                                # Documentation complète
```

---

## 1. Comment personnaliser le contenu (`public/js/data.js`)

Toutes les informations affichées sur le site sont regroupées dans un unique fichier commenté en français : **`public/js/data.js`** (objet `PORTFOLIO_DATA`). Vous n'avez **pas besoin de modifier `index.html`** pour mettre à jour vos textes :

- **`PORTFOLIO_DATA.profil`** : votre nom, option (`SISR`), école (`Ingetis Paris 5e`), entreprise (`BoucheCousue`), email, liens GitHub/LinkedIn et lignes du terminal d'accueil.
- **`PORTFOLIO_DATA.aPropos`** : votre présentation, vos objectifs de poursuite d'études (Bachelor / Mastère chez Ingetis) et vos qualités.
- **`PORTFOLIO_DATA.btsSio`** : présentation des options SISR / SLAM et des épreuves E5, E6, E7.
- **`PORTFOLIO_DATA.referentiel` & `competencesTechniques`** : les 3 blocs officiels du référentiel BTS SIO et vos compétences techniques groupées par domaine (`reseau`, `wifi`, `systeme`, `securite`, `code`).
- **`PORTFOLIO_DATA.experiences`** : la timeline de votre alternance (2j école Ingetis / 3j entreprise BoucheCousue).
- **`PORTFOLIO_DATA.realisations`** : vos fiches détaillées pour l'oral (Siège social LAN/Wi-Fi, Interconnexion L3 100 Gb/s, Support/Infogérance, Mirror, Proxmox VE, Portugal Towers & CellularFR, Edge Linky TIC).
- **`PORTFOLIO_DATA.tableauSynthese`** : les lignes du tableau interactif croisant vos réalisations avec les 6 compétences du Bloc 1 (`B1.1` à `B1.6`).
- **`PORTFOLIO_DATA.veille`** : votre dossier de veille technologique sur le **Wi-Fi 7 (802.11be)** (problématique, méthodologie, articles datés et conclusion).
- **`PORTFOLIO_DATA.cv`** : l'aperçu imprimable de votre CV (bouton « Imprimer / enregistrer en PDF »).

### Mettre à jour le tableau de synthèse (xlsx, PDF, aperçu)
Les réalisations du tableau officiel sont listées dans `tools/tableau_synthese.py`. Après modification :

```bash
pip install openpyxl
python tools/tableau_synthese.py
```

Le script remplit `docs/tableau-de-synthese-e5.xlsx` et régénère `public/docs/tableau-de-synthese-e5.pdf` et `.png` avec Microsoft Edge. Pensez à reporter les mêmes lignes dans `PORTFOLIO_DATA.tableauSynthese`. Les périodes (JJ/MM/AA) et le n° de candidat restent à compléter sur la version papier.

### Ajouter un dossier technique ou une capture (preuves)
Aucun lien ne pointe vers un PDF vide : tant qu'un dossier n'est pas fourni, la fiche indique qu'il est présenté au jury lors de l'oral.

- **Dossier PDF** : copiez-le dans `public/docs/`, puis renseignez `liens.docPdf` de la réalisation (ex. `"docs/dossier-technique-siege-lan.pdf"`).
- **Capture / schéma** : copiez l'image dans `public/docs/`, puis ajoutez `image: "docs/mon-schema.png"` à l'entrée correspondante de `captures`. Pensez à anonymiser les noms de clients et les adresses IP publiques.

---

## 2. Lancer le site en local ou sur Koyeb (serveur Go)

Le site en ligne, <https://portfolio.bakertelekom.fr>, est servi par Cloudflare Workers (code dans `workers/portfolio`, publication avec `npx wrangler deploy` depuis ce dossier). Le serveur Go reste utilisable en local ou sur Koyeb.

En local (Go 1.23 ou plus) :

```bash
go run .
```

Puis ouvrez `http://localhost:3000`.

Sur Koyeb, le service est construit à partir du `Dockerfile` (builder **Dockerfile**, sans commande de build personnalisée). Le serveur écoute sur `$PORT` (8000 par défaut dans l'image) et redirige automatiquement tout accès HTTP vers HTTPS.

---

## Le site n'est pas indexé (Google, Bing…)

Le portfolio est privé : il ne doit apparaître dans aucun moteur de recherche.

- `public/robots.txt` : `Disallow: /` pour **tous** les robots (Google, Bing, DuckDuckGo, Qwant…, robots d'IA et d'archivage) ;
- `public/index.html` : `<meta name="robots" content="noindex, nofollow, …">` ;
- `main.go` : en-tête HTTP `X-Robots-Tag: noindex` sur **toutes** les réponses (y compris PDF et images).

Pour vérifier, cherchez `site:votre-domaine` sur Google et Bing. Si le site apparaît, demandez son retrait dans [Google Search Console](https://search.google.com/search-console) → **Suppressions** et dans [Bing Webmaster Tools](https://www.bing.com/webmasters) → **Outils de suppression de contenu** (le blocage robots.txt empêche Google de relire le `noindex`, le retrait manuel est donc nécessaire).

---

## 3. Déployer gratuitement sur GitHub Pages

1. Allez sur votre dépôt GitHub `https://github.com/luisbaker/mysite`.
2. Cliquez sur **Settings** → **Pages**.
3. Configurez le déploiement du dossier `public/` (via GitHub Actions Static HTML ou branche dédiée).
