# Thread — revue de documents avec RAG et sources citées

Thread analyse un brouillon de procès-verbal, retrouve les précédents et le contexte du dossier, puis produit une revue : clauses attendues, score selon une grille explicite, corrections proposées et références aux sources. Le projet réunit un moteur Python, une interface Next.js et un serveur MCP.

## Installation du moteur

Depuis la racine du dépôt :

```bash
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
export MISTRAL_API_KEY="votre_clé"
```

Le moteur lit aussi les variables d'un fichier `.env` local, sans remplacer celles déjà exportées dans le shell.

## Préparer et indexer un corpus

Organisez vos documents par catégorie, par exemple :

```text
docs/
  modeles_pv/
  guides_internes/
  juridique/
```

Prévisualisez le découpage sans appel API ni écriture :

```bash
.venv/bin/python ingest.py docs/ --dry-run
```

Les scans sans texte sont signalés dans cette prévisualisation ; l'OCR intervient lors de l'ingestion réelle.

```bash
.venv/bin/python ingest.py docs/
.venv/bin/python ingest.py docs/ --skip-annexes
```

La réingestion remplace l'ancienne version d'un fichier pour le même dossier. `--reset` repart d'une base vide. Pour indexer le contexte d'un dossier particulier :

```bash
.venv/bin/python ingest.py /chemin/vers/le-dossier --dossier mon-dossier
```

## Analyser et corriger un brouillon

Rapport Markdown avec sources :

```bash
.venv/bin/python analyze.py mon_pv.pdf -o rapport.md
.venv/bin/python analyze.py mon_pv.docx --categorie modeles_pv
```

Contexte structuré pour une application ou un agent :

```bash
.venv/bin/python pipeline.py mon_pv.pdf --exigence standard --dossier mon-dossier
```

Revue complète avec qualification, cas similaires, feedback et fichier Word corrigé :

```bash
.venv/bin/python scripts/review.py mon_pv.docx --exigence standard --dossier mon-dossier --id revue001
```

Cette dernière commande écrit `reviews/revue001.docx` et renvoie un résultat JSON. Les étapes de progression sont écrites sur stderr pour l'interface web. Les traitements d'analyse, d'indexation et d'OCR utilisent l'API Mistral.

## Modèles et réglages

Les valeurs ci-dessous sont les identifiants configurés dans [config.py](config.py). L'accès dépend du compte Mistral ; utilisez les variables d'environnement pour choisir les modèles accessibles à votre compte.

| Variable | Valeur par défaut | Usage |
|---|---|---|
| `CHAT_MODEL` | `ministral-14b-latest` | Analyse, qualification et rédaction |
| `EMBED_MODEL` | `mistral-embed` | Indexation et recherche vectorielle |
| `OCR_MODEL` | `mistral-ocr-latest` | PDF sans couche texte |

Le découpage et la recherche se règlent avec `UNIT_MIN_CHARS`, `UNIT_MAX_CHARS`, `PARENT_MAX_CHARS`, `CHUNK_OVERLAP`, `TOP_K_PER_QUERY`, `TOP_K_PER_SECTION` et `MAX_DISTANCE`. `RAG_DB_PATH` choisit le répertoire ChromaDB.

## Fonctionnalités

| Étape | Implémentation |
|---|---|
| Lecture | PDF texte et Word ; Mistral OCR avec cache pour les PDF sans couche texte |
| Ingestion | PDF, mails `.eml`, notes et transcriptions `.txt`/`.md` ; métadonnées de source, catégorie et dossier |
| Découpage | Unités juridiques, articles, décisions et tableaux ; petits passages dans ChromaDB, unités parentes dans SQLite |
| Recherche | Requêtes multiples, fusion des résultats et filtre de distance ; recherche de cas similaires et de leur historique |
| Revue | Qualification du document, vérification des clauses, score et corrections appuyées sur les précédents |
| Sorties | Rapport Markdown, contexte JSON et document Word corrigé selon le point d'entrée |
| Interfaces | CLI Python, [workspace web](ui/README.md) et outils MCP |

Les scores expriment la couverture de la grille du projet. Ils servent à comparer les brouillons et guider la revue ; leur qualité dépend du corpus et de la détection des clauses.

## Interface web et MCP

Le [guide du workspace](ui/README.md) explique comment lancer l'interface, connecter le moteur Python et utiliser les routes de recherche et de revue.

Le serveur MCP propose `scorer_pv`, `scorer_pv_document` et `grille` :

```bash
.venv/bin/python mcp_server.py
# Ou HTTP local, sur http://127.0.0.1:8000/mcp :
.venv/bin/python mcp_server.py --http --port 8000
```

[retrieval.py](retrieval.py) fournit également `TOOL_SPEC` et `call_tool` pour exposer la recherche `search_best_practices` à un modèle utilisant le function calling.

## Vérification et prochaines évaluations

Les tests couvrent notamment l'ingestion, la recherche, les sources, l'analyse et le scoring avec des bases temporaires, des PDF synthétiques et des appels simulés. Les tests `real_api` sont exclus par défaut dans [pytest.ini](pytest.ini).

```bash
.venv/bin/python -m pip install pytest
.venv/bin/python -m pytest
# Vérification avec l'API Mistral :
.venv/bin/python -m pytest -m real_api
```

La prochaine évaluation du retrieval consiste à constituer 20 à 30 questions du corpus avec réponses et sources attendues, puis comparer découpage, embeddings, recherche hybride et reranking. Les mises en page inhabituelles et la détection des différentes familles d'actes font partie de cette validation.

## Données et périmètre

Les documents et passages utilisés par l'analyse sont transmis à Mistral ; le corpus et ses annexes sont à sélectionner selon les règles de confidentialité du projet. `--skip-annexes` permet d'exclure les annexes de l'indexation. La revue fournit une aide à la rédaction et reste soumise à validation juridique.

Le dossier [V1/](V1/) conserve une version antérieure du RAG. Les instructions ci-dessus décrivent le moteur actuel à la racine.
