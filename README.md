# Fiches Produits IA · V1

**PFE · E-commerce et IA générative** — Un atelier local pour passer des caractéristiques d’un produit à une fiche relue, versionnée et exportable.

> Prototype mono-utilisateur, sans authentification. Garder le serveur sur `127.0.0.1`. Ne pas le publier sur Internet. Le mode par défaut utilise un gabarit, sans IA ni clé API.

## Démarrage rapide

Prérequis : Python 3.11 à 3.13, Node.js 22.12+ et npm. Depuis un terminal :

```bash
git clone -b v1 https://github.com/ahmedaitblaq62-lang/PFE-idd.git
cd PFE-idd
python -m venv .venv
# macOS / Linux :
source .venv/bin/activate
# Windows PowerShell : .\.venv\Scripts\Activate.ps1
python -m pip install -r backend/requirements.txt
npm ci --prefix frontend
npm run build --prefix frontend
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000
```

Ouvrir [l’atelier](http://127.0.0.1:8000) ou la [documentation API](http://127.0.0.1:8000/docs). Relancer la compilation après modification du frontend.

## Démonstration en deux minutes

1. Cliquer sur **Charger un exemple**, puis **Générer la fiche**.
2. Relire le titre, le résumé, la description et les mots-clés. Corriger puis **Enregistrer le brouillon**. Le produit apparaît dans le catalogue.
3. Comparer les affirmations aux données source. Cliquer sur **Valider cette version**, puis **Exporter en CSV**.
4. Modifier le titre et enregistrer. La V2 est un brouillon : la V1 reste consultable mais n’est plus exportable. Modifier les données source impose une nouvelle génération dans l’interface.

Seules les modifications enregistrées sont conservées. L’API autorise l’export de la dernière version enregistrée et validée uniquement. Le CSV utilise UTF-8 avec BOM et le séparateur `;`.

## IA locale facultative

Installer et démarrer Ollama sur la même machine, puis exécuter `ollama pull qwen2.5:3b`. Avant de redémarrer le serveur dans le même terminal, définir `export OLLAMA_MODEL=qwen2.5:3b` (PowerShell : `$env:OLLAMA_MODEL="qwen2.5:3b"`).

L’API transmet les trois champs produit à `127.0.0.1:11434/api/generate`. Pydantic contrôle le format, pas la véracité. Si le modèle est inaccessible ou la réponse invalide, l’atelier affiche une erreur. Supprimer la variable et redémarrer pour revenir au gabarit. L’adaptateur a été testé avec des réponses simulées, pas avec un modèle installé.

## Architecture et tests

```mermaid
flowchart LR
  UI[React + TypeScript] --> API[FastAPI + Pydantic]
  API --> DB[(SQLite)]
  API --> G{Génération}
  G --> T[Gabarit de démonstration]
  G --> L[Ollama local]
  API --> E[CSV après validation]
```

- `frontend/src/` : formulaire, édition, catalogue et historique.
- `backend/app/main.py` : API, génération, stockage et export. La base `catalogue.sqlite` est créée dans le répertoire de lancement. Chemin configurable avec `PFE_DB`.
- `backend/tests/` : lancer `python -m pytest -q` à la racine. Les tests utilisent une base temporaire.

## Prochaines étapes

- [ ] Évaluer les résultats d’un vrai modèle sur un jeu de produits vérifiés.
- [ ] Ajouter les comptes vendeurs et isoler les catalogues.
- [ ] Préparer PostgreSQL, les migrations et le déploiement.
- [ ] Étudier les images, l’export Excel et la publication en boutique.

## Équipe

| Membre | Répartition proposée |
| --- | --- |
| **Ahmed Ait Blaq** | Utilisateurs, catalogue et socle technique |
| **Ihssane Ettamli** | Génération IA, modèles et contrôle des sorties |
| **Malak Ait Fateh** | Versions, validation, export et interface commune |

**Encadrant :** M. Amrouch  
**Année universitaire :** 2026–2027

La conception, les tests de bout en bout et la préparation de la soutenance sont réalisés en équipe. La répartition reste adaptable selon les besoins du projet.

## Contribution

1. Créer une branche dédiée à la tâche.
2. Effectuer des changements ciblés et les tester lorsque des tests sont disponibles.
3. Ouvrir une pull request claire et demander une relecture.
4. Ne pas ajouter de secrets, de données sensibles ou de fichiers générés inutiles au dépôt.

---

*Projet académique de fin d’études — document de présentation évolutif.*
