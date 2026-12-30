# StageLink Sénégal — Backend (API REST)

API REST Node.js/Express pour StageLink Sénégal, la plateforme de mise en
relation entre étudiants à la recherche d'un stage et entreprises qui
proposent des stages.

> **Statut** : cette API alimente le frontend React/Vite situé dans
> `../stagelink-senegal`. Les tests d'intégration nécessitent une base de
> développement configurée dans `.env`.

---

## 1. Stack technique

- Node.js + Express 5
- Sequelize (ORM) — compatible PostgreSQL ou MySQL selon `.env`
- JWT (`jsonwebtoken`) pour l'authentification
- `bcryptjs` pour le hashage des mots de passe
- `express-validator` pour la validation des entrées
- `helmet`, `cors`, `express-rate-limit` pour la sécurité
- `morgan` pour les logs, `compression` pour la compression des réponses

---

## 2. Installation

```bash
cd backend
npm install
cp .env.example .env
```

Puis renseignez `.env` avec les informations de votre base de données et un
`JWT_SECRET` long et aléatoire (voir la section Configuration ci-dessous).

### Créer les tables

Une fois une base PostgreSQL ou MySQL vide provisionnée et `.env` renseigné :

```bash
npm run db:migrate
```

Ce script se connecte à la base et crée/synchronise toutes les tables à
partir des modèles Sequelize.

### Lancer le serveur

```bash
npm run dev     # avec nodemon (rechargement automatique)
npm start       # production
```

Le serveur démarre même sans base de données connectée (utile pour un
premier test de `/api/health`) — mais toute route touchant la base
échouera tant qu'une connexion valide n'est pas configurée.

---

## 3. Configuration (`.env`)

| Variable | Description | Exemple |
|---|---|---|
| `NODE_ENV` | Environnement | `development` |
| `PORT` | Port d'écoute | `5000` |
| `API_PREFIX` | Préfixe de toutes les routes API | `/api/v1` |
| `CLIENT_URL` | URL autorisée par CORS (frontend React) | `http://localhost:5173` |
| `DB_DIALECT` | `mysql` ou `postgres` | `mysql` |
| `DB_HOST` / `DB_PORT` | Hôte/port de la base | `localhost` / `3306` |
| `DB_NAME` / `DB_USER` / `DB_PASSWORD` | Identifiants de connexion | — |
| `DB_SYNC` | `true` pour synchroniser le schéma au démarrage (dev uniquement) | `false` |
| `JWT_SECRET` | Secret de signature des tokens — **jamais** commité | (long secret aléatoire) |
| `JWT_EXPIRES_IN` | Durée de validité du token | `7d` |
| `BCRYPT_SALT_ROUNDS` | Coût du hashage bcrypt | `10` |
| `RATE_LIMIT_WINDOW_MINUTES` / `RATE_LIMIT_MAX_REQUESTS` | Anti-abus | `15` / `200` |

Voir `.env.example` pour un modèle complet.

Pour PostgreSQL, définissez `DB_DIALECT=postgres` et utilisez son port
habituel (`5432`) si `DB_PORT` n'est pas défini.

### Créer un ADMIN de développement

La création d'un administrateur est volontairement réservée à une commande
backend locale. Elle ne passe pas par l'inscription publique et refuse de
créer un doublon si l'email existe déjà.

Dans PowerShell, depuis `backend/`, définissez les variables uniquement pour
la session courante puis lancez :

```powershell
$env:ADMIN_EMAIL = "admin-dev@stagelink.local"
$env:ADMIN_PASSWORD = "remplacez-cette-valeur"
npm run admin:create
Remove-Item Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

Le script utilise le même hashage bcrypt que l'authentification. Il n'affiche
jamais le mot de passe et ne modifie pas un compte existant. Ne commitez pas
ces variables ni un mot de passe réel dans un fichier `.env`.

---

## 4. Structure du projet

```
backend/
├── src/
│   ├── config/        env.js (variables d'environnement), database.js (instance Sequelize)
│   ├── controllers/    logique HTTP par ressource (auth, students, companies, internships, applications, favorites, notifications)
│   ├── routes/          définition des routes Express, montées sous /api/v1
│   ├── models/          modèles Sequelize + associations (models/index.js)
│   ├── middlewares/     authMiddleware, roleMiddleware, validateRequest, errorMiddleware, notFoundMiddleware, rateLimiter
│   ├── services/        logique métier réutilisable (authService, internshipService)
│   ├── utils/            ApiError, sendSuccess, asyncHandler, jwt, password, constants, validators/
│   ├── app.js            assemblage Express (middlewares + routes)
│   └── server.js         point d'entrée : connexion DB + démarrage du serveur
├── .env.example
├── package.json
└── README.md
```

La logique métier est volontairement séparée de la couche HTTP
(`controllers/`) et de la couche base de données (`models/`), afin que
chaque partie puisse évoluer indépendamment.

---

## 5. Rôles

Trois rôles sont gérés de façon centralisée (`src/utils/constants.js`) :

- **STUDENT** — étudiant à la recherche d'un stage
- **COMPANY** — entreprise qui publie des offres
- **ADMIN** — administrateur de la plateforme (accès total)

Le rôle est stocké dans le token JWT (`{ userId, role }`) et vérifié par
`roleMiddleware` sur chaque route protégée.

---

## 6. Vue d'ensemble des routes

Toutes les routes sont préfixées par `/api/v1` (sauf `/api/health`).

### Auth (`/auth`)
| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/auth/register` | public | Créer un compte étudiant ou entreprise |
| POST | `/auth/login` | public | Connexion, retourne un token JWT |
| GET | `/auth/me` | authentifié | Utilisateur courant + son profil |

### Étudiants (`/students`) — profil professionnel complet (Phase 6)
| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/students/:id` | public | Profil professionnel complet (formations, expériences, projets, certifications, compétences, langues, préférences) — téléphone et date de naissance masqués pour les visiteurs |
| PUT | `/students/:id` | propriétaire ou admin | Modifier les informations personnelles |
| DELETE | `/students/:id` | propriétaire ou admin | Supprimer son profil |
| POST/PUT/DELETE | `/students/:id/educations(/:subId)` | propriétaire ou admin | Gérer les formations |
| POST/PUT/DELETE | `/students/:id/experiences(/:subId)` | propriétaire ou admin | Gérer les expériences |
| POST/PUT/DELETE | `/students/:id/projects(/:subId)` | propriétaire ou admin | Gérer les projets |
| POST/PUT/DELETE | `/students/:id/certifications(/:subId)` | propriétaire ou admin | Gérer les certifications |
| POST/DELETE | `/students/:id/skills(/:subId)` | propriétaire ou admin | Ajouter/retirer une compétence (nom + niveau) |
| POST/DELETE | `/students/:id/languages(/:subId)` | propriétaire ou admin | Ajouter/retirer une langue (nom + niveau) |
| PUT | `/students/:id/preferences` | propriétaire ou admin | Préférences de stage (domaines, régions, type, télétravail, disponibilité) |
| POST/DELETE | `/students/:id/cv` | propriétaire ou admin | Upload/suppression du CV (PDF, 5 Mo max) |
| POST/DELETE | `/students/:id/photo` | propriétaire ou admin | Upload/suppression de la photo (JPG/PNG/WEBP, 2 Mo max) |

Les fichiers uploadés sont servis statiquement sous `/uploads/...` (ex.
`http://localhost:5000/uploads/cvs/<fichier>.pdf`). Les noms de fichiers
sont générés aléatoirement côté serveur — jamais dérivés du nom fourni
par l'utilisateur — et le type MIME ainsi que la taille sont validés
avant écriture sur disque.

### Entreprises (`/companies`)
| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/companies/:id` | public | Voir un profil entreprise |
| PUT | `/companies/:id` | propriétaire ou admin | Modifier son profil |
| DELETE | `/companies/:id` | propriétaire ou admin | Supprimer son profil |

### Offres de stage (`/internships`)
| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/internships` | public | Recherche + filtres + pagination (voir ci-dessous) |
| GET | `/internships/mine` | COMPANY | Les offres de l'entreprise connectée (tous statuts, y compris brouillons) |
| GET | `/internships/:id` | public | Détail d'une offre |
| POST | `/internships` | COMPANY / ADMIN | Créer une offre |
| PUT | `/internships/:id` | COMPANY propriétaire / ADMIN | Modifier une offre |
| DELETE | `/internships/:id` | COMPANY propriétaire / ADMIN | Supprimer une offre |
| GET | `/internships/:id/match` | STUDENT | Score de compatibilité (sur 100) du profil connecté avec cette offre, avec détail explicable |
| GET | `/internships/:id/candidates/matching` | COMPANY propriétaire / ADMIN | Étudiants classés par compatibilité avec cette offre (téléphone/date de naissance masqués) |

### Recommandations (`/recommendations`)
| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/recommendations/internships` | STUDENT | Offres classées par compatibilité avec le profil connecté. Paramètres : `minScore`, `domain`, `region`, `type`, `workMode`, `sort` (`compatibility`\|`recent`\|`deadline`), `limit` |

Paramètres de recherche (`GET /internships?...`) :
`search`, `region`, `domain`, `type`, `duration`, `workMode`, `page`, `limit`, `sort` (`recent` | `oldest` | `duration` | `title`)

Réponse :
```json
{
  "success": true,
  "message": "Internships",
  "data": [ /* ... */ ],
  "pagination": { "page": 1, "limit": 10, "total": 0, "pages": 0 }
}
```

### Candidatures & demandes de stage (`/applications`) — authentification requise — Phase 9
| Méthode | Route | Accès | Description |
|---|---|---|---|
| POST | `/applications` | STUDENT | Postuler à une offre (`internshipId` requis ; un étudiant ne peut postuler deux fois à la même offre) |
| POST | `/companies/:id/stage-requests` | STUDENT | Envoyer une demande de stage spontanée à une entreprise (sans offre) — refuse un doublon si une demande active existe déjà |
| GET | `/applications` ou `/applications/my` | STUDENT / COMPANY / ADMIN | Liste paginée, filtrée selon le rôle. Paramètres : `page`, `limit` (max 50), `status`, `type` (`JOB_OFFER`\|`SPONTANEOUS_REQUEST`), `internshipId`, `search` (nom ou compétence, 100 caractères max) |
| GET | `/applications/:id` | propriétaire (étudiant ou entreprise concernée) / ADMIN | Détail et historique avec auteur/statuts précédents. Les notes internes sont incluses uniquement pour l'entreprise concernée et l'ADMIN. La première consultation par l'entreprise marque automatiquement la demande comme "consultée" et notifie l'étudiant |
| POST | `/applications/:id/notes` | OWNER / ADMIN / RECRUITER de l'entreprise concernée ou ADMIN plateforme | Ajouter une note interne (2 000 caractères max), jamais exposée à l'étudiant. Les membres peuvent seulement consulter les notes |
| PUT | `/applications/:id` | COMPANY concernée / ADMIN | Mise à jour de statut conservée pour compatibilité (`PENDING`, `REVIEWING`, `PRESELECTED`, `INTERVIEW`, `ACCEPTED`, `REJECTED`). Une décision `ACCEPTED` ou `REJECTED` ne peut pas être réouverte |
| PATCH | `/applications/:id/review` | COMPANY concernée / ADMIN | Marquer comme étudiée |
| PATCH | `/applications/:id/accept` | COMPANY concernée / ADMIN | Accepter — notifie l'étudiant |
| PATCH | `/applications/:id/reject` | COMPANY concernée / ADMIN | Refuser, avec motif optionnel (`reason`) — notifie l'étudiant |
| PATCH | `/applications/:id/view` | COMPANY concernée / ADMIN | Marquer explicitement comme consultée (idempotent — la première ouverture via `GET /:id` le fait déjà automatiquement) |
| PATCH | `/applications/:id/interview` | COMPANY concernée / ADMIN | Proposer un entretien (`date`, `time`, `mode`, `location`, `message`) — passe le statut à `INTERVIEW`, notifie l'étudiant |
| PATCH | `/applications/:id/interview/respond` | STUDENT propriétaire | Répondre à une proposition d'entretien (`accepted: true/false`) — notifie l'entreprise |
| PATCH | `/applications/:id/withdraw` | STUDENT propriétaire | Retirer sa candidature (impossible après acceptation ou refus) |

Chaque changement de statut (y compris la consultation) est enregistré dans
un historique dédié (`ApplicationStatusHistory`), renvoyé dans
`statusHistory` par `GET /applications/:id`, avec l'auteur et la transition
précédente/nouvelle pour les événements de statut. Le statut `PRESELECTED`
est affiché à l'étudiant comme « En cours d'examen ».

**Note d'architecture** : `POST /companies/:id/stage-requests` crée une
`Application` avec `type=SPONTANEOUS_REQUEST` et `internshipId=null` —
elle apparaît ensuite dans les mêmes listes `/applications` (filtrables
par `type`). Il n'existe volontairement pas de routes `/stage-requests/my`
séparées : le filtre `?type=` sur `/applications` couvre ce besoin sans
dupliquer la logique de liste/pagination.

### Attestations de stage (`/certificates`) — Phase 8
| Méthode | Route | Accès | Description |
|---|---|---|---|
| GET | `/certificates/verify/:publicId` | Public | Vérifier une attestation sans exposer son motif de révocation |
| GET | `/certificates/applications/:applicationId` | Étudiant propriétaire / entreprise concernée | Lister les attestations de la candidature ; le motif de révocation est réservé à l’entreprise |
| POST | `/certificates/applications/:applicationId` | OWNER / ADMIN / RECRUITER de l’entreprise vérifiée | Délivrer pour une candidature acceptée (`startDate`, `endDate` au format `AAAA-MM-JJ`) |
| PATCH | `/certificates/:id/revoke` | OWNER / ADMIN / RECRUITER de l’entreprise | Révoquer définitivement (`reason` requis) |
| GET | `/certificates/:id/pdf` | Étudiant propriétaire / entreprise concernée | Télécharger le PDF avec QR code de vérification |

Les identifiants d’attestation et les données affichées dans le PDF sont des
instantanés. Une attestation révoquée ne peut pas être modifiée ni réactivée ;
une nouvelle attestation peut être délivrée pour la candidature. La page
publique n’affiche que l’étudiant, l’entreprise, le poste, les dates du stage,
l’identifiant public et l’état de validité.

### Préparation aux entretiens (`/interview-prep`) — STUDENT uniquement
| Méthode | Route | Description |
|---|---|---|
| GET | `/interview-prep/questions?domainId=` | Questions fréquentes et, si demandé, questions actives du domaine |
| POST | `/interview-prep/sessions` | Démarrer une simulation générale ou par domaine |
| GET | `/interview-prep/sessions` | Historique paginé des simulations de l'étudiant connecté |
| GET | `/interview-prep/sessions/:sessionId` | Détail, réponses, auto-évaluation et pistes de progression d'une session personnelle |
| PUT | `/interview-prep/sessions/:sessionId/answers/:answerId` | Enregistrer une réponse ; la modifier réinitialise son auto-évaluation |
| PUT | `/interview-prep/sessions/:sessionId/self-assessment` | Enregistrer les notes de 1 à 5 sur les cinq réponses |
| PATCH | `/interview-prep/sessions/:sessionId/complete` | Terminer après avoir répondu et évalué chaque question |

Une simulation comporte cinq questions : cinq questions fréquentes, ou une
question du domaine choisi et quatre questions fréquentes. Les sessions et
leurs questions/conseils restent des instantanés. Les pistes de progression
sont calculées uniquement à partir des notes que l'étudiant s'attribue
(critère inférieur à 3/5) ; aucun modèle d'IA ni correction automatique n'est utilisé.

### Banque de questions (`/admin/interview-questions`) — ADMIN uniquement
| Méthode | Route | Description |
|---|---|---|
| GET | `/admin/interview-questions` | Recherche et filtre par type, domaine et statut |
| POST | `/admin/interview-questions` | Créer une question fréquente ou liée à un domaine |
| PUT | `/admin/interview-questions/:id` | Modifier la question et son conseil |
| PATCH | `/admin/interview-questions/:id/active` | Activer/désactiver sans supprimer l'historique étudiant |

Après `npm run db:migrate` et le chargement des domaines, la première série
peut être chargée sans doublons avec `npm run db:seed:interview`. Les questions
et conseils restent modifiables par l'administration.

### Favoris (`/favorites`) — STUDENT uniquement
| Méthode | Route | Description |
|---|---|---|
| POST | `/favorites/:internshipId` | Ajouter une offre aux favoris |
| GET | `/favorites` | Lister ses favoris |
| DELETE | `/favorites/:internshipId` | Retirer une offre des favoris |

### Notifications (`/notifications`) — authentification requise
| Méthode | Route | Description |
|---|---|---|
| GET | `/notifications` | Lister ses notifications |
| PATCH | `/notifications/:id/read` | Marquer une notification comme lue |

### Health check
`GET /api/health` → `{ "success": true, "message": "StageLink API is running" }`

---

## 7. Authentification

1. `POST /api/v1/auth/register` ou `/auth/login` retourne un `token` JWT.
2. Ce token doit être envoyé dans l'en-tête de chaque requête protégée :

```
Authorization: Bearer <token>
```

Le token contient `userId` et `role`, et expire après `JWT_EXPIRES_IN`
(7 jours par défaut). Les mots de passe ne sont jamais stockés en clair
(hashage bcrypt avant écriture en base).

---

## 8. Exemples de requêtes

**Inscription étudiant**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "accountType": "STUDENT",
    "email": "mouhamed@ucad.edu.sn",
    "password": "password123",
    "firstName": "Mouhamed",
    "lastName": "Diop",
    "school": "UCAD",
    "region": "Dakar"
  }'
```

**Connexion**
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "mouhamed@ucad.edu.sn", "password": "password123"}'
```

**Rechercher des offres**
```bash
curl "http://localhost:5000/api/v1/internships?search=react&region=Dakar&page=1&limit=10"
```

**Postuler à une offre (authentifié)**
```bash
curl -X POST http://localhost:5000/api/v1/applications \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{"internshipId": "<uuid>", "coverLetter": "..."}'
```

Une collection Postman prête à l'emploi est fournie : `StageLink.postman_collection.json`.
Importez-la dans Postman, définissez la variable `baseUrl` (`http://localhost:5000/api/v1`),
puis lancez `Auth → Register Student` et `Auth → Login` : le token est
automatiquement enregistré dans les variables de collection pour les
requêtes suivantes.

---

## 9. Sécurité

- Mots de passe hashés avec `bcryptjs`
- Authentification par JWT signé (`JWT_SECRET` en variable d'environnement, jamais commité)
- `helmet` pour les en-têtes HTTP de sécurité
- `cors` restreint à `CLIENT_URL`
- `express-rate-limit` sur l'ensemble de l'API
- Validation systématique des entrées (`express-validator`)
- Contrôle d'accès par rôle (`roleMiddleware`) et par propriété de la ressource
  (un étudiant/une entreprise ne peut agir que sur ses propres ressources)
- Gestion centralisée des erreurs (`errorMiddleware`) : aucune fuite de
  détails internes (stack trace, SQL) en production

---

## 9quater. Demandes de stage & candidatures (Phase 9)

Une seule table `Application` gère les deux cas (`type=JOB_OFFER` ou
`SPONTANEOUS_REQUEST`), comme recommandé par le cahier des charges —
`internshipId` est `null` pour une demande spontanée, `companyId` est
toujours renseigné directement sur l'application (pas seulement déduit
via l'offre), ce qui permet une seule requête pour lister les
candidatures d'une entreprise quel que soit leur type.

**Décision d'architecture assumée** : le cahier des charges de cette
phase proposait un nouveau vocabulaire de statuts
(`SENT/VIEWED/UNDER_REVIEW/ACCEPTED/REJECTED/WITHDRAWN`). Ce backend
utilisait déjà `PENDING/REVIEWING/INTERVIEW/ACCEPTED/REJECTED` depuis la
Phase 3, profondément intégré au frontend, aux notifications et aux
tableaux de bord. Renommer aurait cassé tout ce qui existait déjà. Le
statut `WITHDRAWN` a donc été **ajouté** à l'énumération existante, et le
suivi "consultée" est traité comme un événement d'historique distinct
(`viewedAt` + entrée `VIEWED`) plutôt que comme un nouveau statut —
conservant l'esprit de la demande sans rien casser.

**Messagerie** : cette phase demandait de réutiliser une messagerie déjà
existante. Aucune vraie messagerie n'a jamais été construite dans les
phases précédentes (seulement des pages "Messages" vides côté étudiant
et entreprise). Le bouton "Contacter l'étudiant / l'entreprise" après
acceptation redirige donc vers ces pages en l'état — une vraie
messagerie reste à construire dans une phase dédiée.

---

## 9ter. Moteur de matching (Phase 7)

Le calcul de compatibilité entre un étudiant et une offre est **entièrement
côté serveur**, déterministe et explicable — pas d'IA, pas de boîte noire.

Architecture :
```
Controller → recommendationService → matchingService → scoringService
```

Pondération (configurable dans `backend/src/config/matchWeights.js`,
la somme doit toujours faire 100) :

| Dimension | Points |
|---|---|
| Compétences | 40 |
| Formation / niveau | 20 |
| Domaine | 15 |
| Localisation | 10 |
| Préférences (type, durée, télétravail) | 10 |
| Expérience | 5 |

Chaque score est accompagné d'un détail (`breakdown` par dimension,
`strengths`, `missing`) — jamais un simple pourcentage brut. Les
compétences obligatoires (`skillsRequired`) pèsent plus que les
compétences appréciées (`skillsNiceToHave`) ; l'absence d'expérience ou
un profil incomplet réduit le score sans jamais l'annuler à zéro. Les
noms de compétences sont comparés insensibles à la casse ("JavaScript" =
"javascript").

Le score de compatibilité n'est **jamais** calculé côté frontend : chaque
candidature, chaque recommandation et chaque page de détail d'offre
l'obtient directement de ce moteur.

---

## 9bis. Note de migration (Phase 6)

Le profil étudiant stockait auparavant `skills`, `experiences`,
`education` et `languages` en colonnes JSON brutes sur `student_profiles`.
Ces colonnes ont été remplacées par de vraies tables relationnelles
(`educations`, `experiences`, `projects`, `certifications`,
`student_skills`, `student_languages`, `internship_preferences`), plus
adaptées au futur système de matching (Phase 7). Si une base contenait
déjà des données dans l'ancien format, relancez `npm run db:migrate`
après avoir mis à jour le code — les anciennes colonnes JSON seront
abandonnées par Sequelize (`DB_SYNC=true` uniquement ; en production,
prévoir un script de migration dédié pour ne pas perdre de données).

---

## 10. Tests manuels effectués

Le test API ciblé de la phase 14 se lance après `npm run db:migrate` avec
`npm run test:phase14`. Il vérifie la recherche et le filtre par offre,
l'isolation entre entreprises, les droits MEMBER, la confidentialité des
notes et l'irréversibilité des décisions finales.

Le test API ciblé de la phase 8 se lance avec `npm run test:phase8`. Il vérifie
la vérification de l'entreprise, les rôles, l'accès aux candidatures acceptées,
le PDF, la confidentialité publique du motif de révocation et la réémission.

Le test API ciblé de la phase 6 se lance après `npm run db:migrate` avec
`npm run test:phase6`. Il couvre la gestion ADMIN, l'isolation des sessions,
les instantanés de questions, l'enregistrement séquentiel des réponses,
l'auto-évaluation, les pistes de progression et le verrouillage des sessions terminées.

L'ensemble du parcours suivant a été testé de bout en bout avant livraison
(base de test locale, résultats tous conformes) :

- Inscription étudiant / entreprise, refus d'un email déjà utilisé (409)
- Connexion, refus d'un mot de passe erroné (401)
- `GET /auth/me` avec et sans token, avec un token invalide (401)
- Création d'offre par une entreprise ; refus pour un étudiant (403)
- Recherche d'offres avec filtres et pagination
- Modification d'une offre par son entreprise propriétaire
- Candidature à une offre ; refus de la double candidature (409)
- Liste des candidatures selon le rôle connecté
- Refus pour un étudiant de modifier le statut d'une candidature (403)
- Changement de statut par l'entreprise → notification automatique pour l'étudiant
- Ajout/liste/suppression de favoris ; refus pour une entreprise (403)
- Liste des notifications, marquage comme lues
- Refus d'accès d'un étudiant aux ressources d'un autre étudiant (403)
- Suppression d'une offre par son entreprise ; 404 après suppression

---

## 11. Statut de la connexion frontend

Ce backend est désormais connecté au frontend React/Vite (`/stagelink-senegal`).
Voir `stagelink-senegal/README.md` pour le détail de l'intégration et ses
limites connues (upload de CV non implémenté, pages annuaire entreprises/
candidats restées sur données mockées faute d'endpoint de liste dédié).
