# StageLink Sénégal — Frontend (connecté à l'API)

Plateforme de mise en relation entre étudiants sénégalais à la recherche
d'un stage et entreprises proposant des stages.

> **Statut** : ce frontend est maintenant connecté à l'API Node.js/Express
> (`/backend`). L'authentification, les offres, candidatures, favoris,
> profils et notifications utilisent tous de vraies données PostgreSQL.
> Seules deux pages restent sur données mockées, faute d'endpoint backend
> correspondant : la page publique "Entreprises" (annuaire) et "Candidats"
> côté dashboard entreprise (recherche libre de profils). Voir la section
> *Limites connues* plus bas.

## Stack

- React 19 + Vite, Tailwind CSS v4, React Router v7, lucide-react
- Axios pour les appels API
- Contexte React (`AuthContext`) pour l'authentification globale

## Démarrer le projet

Ce frontend a besoin du backend en cours d'exécution (voir `/backend/README.md`).

```bash
npm install
cp .env.example .env   # VITE_API_URL=http://localhost:5000/api/v1 par défaut
npm run dev
```

Ouvrez `http://localhost:5173`. Assurez-vous que le backend tourne sur
`http://localhost:5000` (`npm run dev` dans `/backend`) et que sa variable
`CLIENT_URL` vaut bien `http://localhost:5173` pour que CORS fonctionne.

## Architecture de connexion à l'API

```
src/
├── services/          Un module par ressource : api.js (client Axios
│                        centralisé, injection du token JWT, gestion
│                        d'erreurs), authService, internshipService,
│                        applicationService, studentService,
│                        companyService, favoriteService, notificationService
├── context/
│   └── AuthContext.jsx  État global : user, profile, isAuthenticated,
│                          login(), register(), logout(), refreshProfile()
├── components/
│   ├── ProtectedRoute.jsx  Redirige vers /connexion si non authentifié
│   ├── RoleRoute.jsx        Restreint l'accès par rôle (STUDENT/COMPANY)
│   └── ErrorState.jsx       État d'erreur réutilisable avec bouton Réessayer
└── utils/
    └── apiMappers.js   Convertit les données API (codes d'enum,
                          entreprise imbriquée) vers le format attendu
                          par les composants existants
```

Le token JWT est stocké dans `localStorage` (choix pragmatique pour cette
V1 ; une version ultérieure pourrait migrer vers un cookie httpOnly pour
plus de sécurité).

## Gestion des erreurs

Chaque appel API est normalisé par `services/api.js` : les erreurs
techniques (AxiosError, messages Sequelize) ne sont jamais affichées
telles quelles. Un code 401 déconnecte automatiquement l'utilisateur et le
redirige vers `/connexion` avec un message "Votre session a expiré".

## Matching & recommandations (Phase 7)

Le score de compatibilité 🎯 affiché partout dans l'application (détail
d'offre, candidatures, dashboard, recommandations) vient **exclusivement**
du moteur de matching backend — aucun calcul client factice ne subsiste.

- **Page `/recommendations`** — offres classées par compatibilité, avec
  filtres (score minimum, domaine, région, type, télétravail) et tri
- **Dashboard étudiant** — section "🎯 Recommandé pour vous" (3 meilleures
  offres), affiche un état dédié si le profil est trop incomplet pour un
  matching fiable
- **Dashboard entreprise** — depuis "Mes offres", bouton "Candidats
  recommandés" (icône ✨) sur chaque offre : liste des étudiants classés
  par compatibilité, avec lien vers leur profil public
- **Composant `MatchScore`** (`src/components/MatchScore.jsx`) — score +
  détail dépliable ("Pourquoi ce score ?") avec barres par dimension,
  points forts et points à améliorer

## Profil professionnel étudiant (Phase 6)

Chaque étudiant dispose maintenant d'un vrai profil professionnel,
inspiré d'un profil type LinkedIn mais spécialisé pour la recherche de
stage : formations, expériences, projets, certifications, compétences
(avec niveau), langues, préférences de stage, CV (upload PDF réel), photo
de profil, et liens professionnels (LinkedIn/GitHub/Portfolio).

- **Page privée** `/dashboard/etudiant/profil` — édition complète, section
  par section, sans rechargement de page (modales pour les entrées
  formulaire, ajout/suppression inline pour compétences et langues)
- **Page publique** `/etudiants/:id` — consultable par les entreprises
  (notamment depuis une candidature reçue), masque automatiquement le
  téléphone et la date de naissance
- **Partage** : bouton "Partager mon profil" qui copie le lien public
- Composants dans `src/components/profile/`, service dédié
  `src/services/studentProfileService.js`

## Limites connues (transparence)

- **Upload de CV lors d'une candidature** : le formulaire de candidature
  (`ApplyModal`) permet toujours de sélectionner un fichier, mais celui-ci
  n'est pas envoyé au serveur — seuls la lettre de motivation et le
  message le sont. En revanche, le CV du **profil** étudiant (section
  "Mon CV") est bien un vrai upload de fichier PDF stocké côté serveur ;
  une amélioration naturelle serait de réutiliser ce CV de profil comme
  pièce jointe automatique lors d'une candidature plutôt que de
  redemander un fichier.
- **Page "Entreprises" (annuaire public)** et **"Candidats"** (recherche de
  profils côté entreprise) restent sur données mockées : le backend
  n'expose pas d'endpoint de liste pour ces deux ressources (seulement
  `GET /companies/:id` par identifiant). La page "Candidats" pourrait
  être connectée à `GET /students/:id` au cas par cas, mais une vraie
  recherche/liste de candidats nécessiterait un nouvel endpoint backend.

## Prochaine étape

Le profil étudiant est maintenant riche et structuré en tables
relationnelles côté base de données — c'est la fondation prévue pour la
Phase 7 (moteur de matching et recommandations de stages).
