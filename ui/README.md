# Thread — workspace de revue documentaire

Interface Next.js pour rechercher dans un corpus, revoir un brouillon de PV et consulter ses sources. La revue live appelle le moteur Python du dépôt, affiche sa progression, puis propose le rapport et le fichier Word corrigé.

## Démarrer

Installez d'abord le [moteur Python](../README.md#installation-du-moteur) et préparez votre corpus. L'interface cherche par défaut son interpréteur dans `../.venv/bin/python`, depuis `ui/`.

Depuis `ui/` :

```bash
npm install
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000) pour la présentation et [http://localhost:3000/app](http://localhost:3000/app) pour le workspace. La page [architecture](http://localhost:3000/architecture) présente les composants du projet.

Les routes Next.js démarrent les scripts Python à la demande ; aucun serveur Python séparé n'est nécessaire pour ces routes. Le processus Next.js doit avoir accès aux variables de configuration Mistral, ou le moteur à son `.env` local. Les clés sont lues côté serveur.

Pour un autre emplacement du moteur, configurez `REVIEW_ROOT` avec le chemin absolu du dépôt et `REVIEW_PYTHON` avec le chemin de son interpréteur Python.

## Première revue via l’API

Une fois l'interface démarrée, lancez cette requête depuis un terminal où `mon_pv.docx` est accessible :

```bash
curl --no-buffer -X POST http://localhost:3000/api/review \
  -F "file=@mon_pv.docx" \
  -F "exigence=standard" \
  -F "dossier=mon-dossier"
```

La réponse est un flux SSE : les événements `step` indiquent la progression, `result` contient la revue terminée et `error` signale un échec.

## Parcours et routes

| Route | Fonction |
|---|---|
| `POST /api/review` | Formulaire `file` (PDF ou Word), `exigence` (`standard` ou `max`) et `dossier` ; lance `scripts/review.py`, renvoie les événements SSE `step`, `result` ou `error` |
| `POST /api/search` | JSON `{ "q": "votre question" }` ; lance `scripts/search.py` et renvoie les documents retrouvés |
| `GET /api/download?id=...` | Télécharge le Word corrigé écrit dans `reviews/` |
| `GET /api/doc?acte=...&piece=...` | Ouvre une pièce source : acte final, version `V1`/`V2` ou mail de son historique |

Les données de démonstration et les résultats d'une revue live sont deux entrées distinctes. La revue live dépend de la base locale et de l'accès Mistral configuré ; les scores affichés sont ceux de la grille du projet, détaillée dans le [README du moteur](../README.md).

## Commandes

```bash
npm run build
npm run start
npm run lint
```

`build` prépare la version Next.js ; `start` la sert après compilation. Les vérifications du moteur se lancent depuis la racine selon son [guide de test](../README.md#vérification-et-prochaines-évaluations).
