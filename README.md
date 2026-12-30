# StageLink Sénégal

Plateforme web qui met en relation les **étudiants** sénégalais et les **entreprises** qui proposent des stages.

## Sommaire

- [Fonctionnalités](#fonctionnalités)
- [Technologies](#technologies)
- [Installation](#installation)
- [Configuration](#configuration)
- [Structure du projet](#structure-du-projet)
- [Commandes](#commandes)
- [Dépannage](#dépannage)
- [Limites connues et suite](#limites-connues-et-suite)

## Fonctionnalités

**Étudiants**
- Profil complet : formations, expériences, projets, compétences, CV et photo
- Recherche d'offres avec filtres, favoris et recommandations
- Candidatures, demandes spontanées et réponse aux propositions d'entretien
- Générateur de CV en PDF, avec trois modèles
- Messagerie avec les entreprises, rattachée à chaque candidature
- Préparation aux entretiens : questions fréquentes et par domaine, simulations, auto-évaluation et historique

**Entreprises**
- Publication et gestion des offres
- Suivi des candidatures et proposition d'entretiens
- Équipe avec rôles (propriétaire, administrateur, recruteur, membre en consultation)
- Sites, profil public et demande de vérification

**Administration**
- Gestion des utilisateurs et des offres
- Vérification des entreprises à partir de leurs documents
- Gestion des questions de préparation aux entretiens
- Statistiques

**Comptes et sécurité**
- Confirmation de l'adresse e-mail et mot de passe oublié
- Limitation des tentatives de connexion
- CV et documents accessibles uniquement aux personnes autorisées

## Technologies

| Partie | Outils |
|---|---|
| Frontend | React 19, Vite, Tailwind CSS, React Router, Axios, Recharts |
| Backend | Node.js, Express 5, Sequelize, JWT, Nodemailer |
| Base de données | MySQL ou MariaDB (le code prévoit aussi PostgreSQL) |

## Installation

### Prérequis

- Node.js 20.19 ou plus récent (ou 22.12 et plus)
- MySQL ou MariaDB en cours d'exécution

### 1. Créer la base de données

Créez une base MySQL vide (par exemple `stagelink_senegal`) et un utilisateur qui y a accès, puis reportez ces informations dans `backend/.env`.

### 2. Lancer le backend

```bash
cd backend
npm install
cp .env.example .env      # puis modifier .env (voir Configuration)
npm run db:migrate        # crée les tables
node src/seeders/domainSeeder.js   # ajoute les domaines et compétences
npm run db:seed:interview          # ajoute les premières questions de préparation
npm run dev
```

L'API répond sur `http://localhost:5000/api/v1`.

### 3. Lancer le frontend

Dans un second terminal :

```bash
cd stagelink-senegal
npm install
npm run dev
```

Ouvrez `http://localhost:5173`.

### 4. Créer le compte administrateur

Depuis le dossier `backend`.

PowerShell (Windows) :

```powershell
$env:ADMIN_EMAIL="admin@exemple.sn"
$env:ADMIN_PASSWORD="un-mot-de-passe-solide"
npm run admin:create
```

Linux ou macOS :

```bash
ADMIN_EMAIL=admin@exemple.sn ADMIN_PASSWORD='un-mot-de-passe-solide' npm run admin:create
```

## Configuration

### Backend : `backend/.env`

| Variable | Rôle | Valeur en local |
|---|---|---|
| `NODE_ENV` | Environnement | `development` |
| `PORT` | Port de l'API | `5000` |
| `CLIENT_URL` | Adresse du frontend (CORS et liens des e-mails) | `http://localhost:5173` |
| `DB_DIALECT` | Type de base | `mysql` |
| `DB_HOST`, `DB_PORT` | Serveur de base | `localhost`, `3306` |
| `DB_NAME`, `DB_USER`, `DB_PASSWORD` | Accès à la base | ceux de l'étape 1 |
| `JWT_SECRET` | **Obligatoire.** Longue valeur aléatoire | à générer |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | Envoi des e-mails | vide en développement |
| `MAIL_FROM` | Expéditeur des e-mails | |

Le fichier `backend/.env.example` correspond à cette configuration MySQL.
Pour PostgreSQL, définissez `DB_DIALECT=postgres` et `DB_PORT=5432`.

Pour générer `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

**E-mails en développement :** si `SMTP_HOST` est vide et `NODE_ENV=development`, les e-mails et leurs liens s'affichent dans le terminal du backend.

Ne publiez jamais le fichier `.env`.

### Frontend : `stagelink-senegal/.env` (facultatif)

```
VITE_API_URL=http://localhost:5000/api/v1
```

## Structure du projet

```
.
├── backend/
│   ├── src/
│   │   ├── config/        réglages et connexion à la base
│   │   ├── controllers/   traitement des requêtes
│   │   ├── middlewares/   authentification, rôles, limites
│   │   ├── models/        tables Sequelize
│   │   ├── routes/        adresses de l'API
│   │   ├── services/      logique métier
│   │   ├── seeders/       données de départ
│   │   └── utils/         outils communs
│   └── uploads/           fichiers envoyés (à sauvegarder)
└── stagelink-senegal/
    └── src/
        ├── components/    éléments réutilisables
        ├── layouts/       gabarits des espaces
        ├── pages/         écrans
        └── services/      appels à l'API
```

## Commandes

| Dossier | Commande | Effet |
|---|---|---|
| `backend` | `npm run dev` | Serveur avec rechargement automatique |
| `backend` | `npm start` | Serveur simple |
| `backend` | `npm run db:migrate` | Crée les tables et colonnes manquantes |
| `backend` | `npm run admin:create` | Crée un administrateur |
| `backend` | `npm run db:seed:interview` | Ajoute les premières questions de préparation aux entretiens |
| `backend` | `npm run test:phase11` | Vérifie l'espace entreprise et ses tables |
| `stagelink-senegal` | `npm run dev` | Frontend en développement |
| `stagelink-senegal` | `npm run build` | Version de production dans `dist/` |
| `stagelink-senegal` | `npm run lint` | Analyse du code |

## Dépannage

| Problème | Solution |
|---|---|
| `JWT_SECRET manquant` au démarrage | Renseignez `JWT_SECRET` dans `backend/.env` |
| Connexion à la base refusée | Vérifiez que MySQL tourne et les variables `DB_*` |
| Le frontend n'atteint pas l'API | Vérifiez que le backend tourne et la valeur de `CLIENT_URL` |
| « Trop de tentatives » | Attendez 15 minutes |
| Colonne inconnue après une mise à jour | Lancez `npm run db:migrate` |

## Limites connues et suite

- La confirmation de l'adresse e-mail n'est pas obligatoire.
- `db:migrate` ne gère ni les changements de type ni les suppressions de colonnes.

Prochaines étapes : amélioration de l'affichage mobile et mise en ligne.

## Documentation complémentaire

- `backend/README.md` : guide du backend et principales routes de l'API
- `backend/StageLink.postman_collection.json` : requêtes prêtes pour Postman
