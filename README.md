# StageLink Sénégal — Projet complet (Frontend + Backend)

```
stagelink-senegal-full/
├── stagelink-senegal/   ← Frontend React/Vite (port 5173)
└── backend/               ← Backend Node.js/Express + API (port 5000)
```

Deux projets Node.js indépendants, à lancer en même temps dans deux
terminaux séparés.

## Démarrage rapide

### Backend
```bash
cd backend
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

### Frontend
```bash
cd stagelink-senegal
npm install
npm run dev
```

Ouvre `http://localhost:5173`.

## Nouveauté : Proposition d'entretien (complément Phase 9)

En plus des candidatures/demandes spontanées déjà livrées :

- L'entreprise peut désormais **proposer un entretien** (date, heure,
  mode : présentiel/visio/téléphone, lieu ou lien, message) depuis la
  page de détail d'une candidature
- L'étudiant reçoit une notification et peut **accepter ou refuser**
  ce créneau directement depuis `/applications/:id`
- Action explicite "Marquer comme consultée" disponible côté entreprise
- Le logo de l'entreprise s'affiche désormais sur la page de détail
  quand il est renseigné

Voir `backend/README.md` section routes `/applications` pour le détail.

## Documentation détaillée

- `stagelink-senegal/README.md`
- `backend/README.md`
- `backend/StageLink.postman_collection.json`
