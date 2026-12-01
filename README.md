# Fiches Produits IA

### De la donnée produit à une fiche commerciale prête à être validée

**Projet de fin d’études · Intelligence artificielle générative · E-commerce**

> **État du projet : conception.** Ce dépôt contient la structure initiale du projet, mais pas encore de code applicatif. Les fonctionnalités et technologies présentées ci-dessous décrivent la solution envisagée : elles ne sont pas encore implémentées.

---

## Le projet en bref

La rédaction de fiches produits peut être longue et produire des descriptions hétérogènes. **Fiches Produits IA** vise à aider les vendeurs à transformer les données d’un produit en contenu commercial structuré, tout en gardant la maîtrise du résultat.

L’application proposera de générer un titre, des descriptions et des mots-clés à partir d’informations vérifiées. Le vendeur pourra ensuite relire, modifier et valider la fiche avant son export ou, si un connecteur est disponible, sa publication.

> **Principe essentiel :** les données du produit restent la source de référence. Une réponse générée par l’IA est une proposition, pas une vérité ; elle doit être contrôlée par un humain.

## Fonctionnalités prévues

| Domaine | Objectif |
| --- | --- |
| 👤 Utilisateurs | Authentification et contrôle des accès aux données |
| 📦 Catalogue | Gestion des produits, catégories, attributs et images |
| ✨ Génération IA | Création d’un titre, de descriptions et de mots-clés à partir des données disponibles |
| 📝 Édition | Modification et prévisualisation des fiches générées |
| ✅ Validation | Validation explicite par le vendeur avant export ou publication |
| 🕘 Historique | Conservation des versions et des données utilisées lors de la génération |
| 📤 Export | Export des fiches validées en CSV ou Excel |
| 🔌 Intégration | API REST et éventuel connecteur vers une boutique, sous réserve de faisabilité |

Ces fonctionnalités sont des **objectifs de conception**, à confirmer et à réaliser au fil du projet.

## Parcours envisagé

```mermaid
flowchart LR
    A["1. Saisie du produit"] --> B["2. Contrôle des données"]
    B --> C["3. Génération IA"]
    C --> D["4. Relecture et modification"]
    D --> E["5. Validation humaine"]
    E --> F["6. Export ou publication"]
```

Si les données du produit changent après validation, une nouvelle vérification et une nouvelle validation sont prévues avant tout nouvel export ou publication.

## Architecture proposée

Le projet s’oriente vers un **monolithe modulaire** : une interface web, un backend organisé par domaine, une base de données et un adaptateur interchangeable pour le fournisseur IA.

```mermaid
flowchart TB
    U["Vendeur"] --> UI["Interface web"]
    UI --> API["API et logique métier"]
    API --> DB[("Base de données")]
    API --> STORAGE["Stockage privé"]
    API --> ADAPTER["Adaptateur IA"]
    ADAPTER --> LLM["Fournisseur de modèle de langage"]
```

### Technologies envisagées

| Couche | Proposition | Rôle |
| --- | --- | --- |
| Frontend | React · TypeScript | Formulaires, aperçu et interface utilisateur |
| Backend | Python · FastAPI · Pydantic | API REST, logique métier et validation |
| Base de données | PostgreSQL | Persistance et intégrité des données |
| IA | Modèle de langage via un adaptateur | Génération de contenu à partir des données autorisées |
| Qualité et environnement | pytest · Git · Docker Compose | Tests, versionnement et environnement de développement |

> Ces choix sont des recommandations issues du dossier de conception et restent à valider avec l’équipe et l’encadrant.

## Organisation cible du dépôt

```text
PFE-idd/
├── frontend/       # Interface web et tests frontend
├── backend/        # API, logique métier et tests backend
├── storage/        # Organisation prévue des fichiers et exports
├── docs/           # Documentation et conception
├── infra/          # Configuration d’infrastructure
├── .github/        # Configuration GitHub du projet
└── README.md
```

Cette structure est présente dans le dépôt. Les fichiers `.gitkeep` permettent de conserver les dossiers vides dans Git.

## Démarrage

Le code et les fichiers de configuration ne sont pas encore disponibles. Il n’existe donc pas encore de procédure d’installation ou de lancement vérifiée.

Pour récupérer le dépôt :

```bash
git clone https://github.com/ahmedaitblaq62-lang/PFE-idd.git
cd PFE-idd
```

Les instructions de configuration, les variables d’environnement, les migrations et les commandes de test seront ajoutées au fur et à mesure de l’implémentation. Ne jamais publier de clés API ou de mots de passe dans le dépôt.

## Feuille de route indicative

- [ ] Valider le périmètre et les choix techniques avec l’encadrant
- [x] Mettre en place la structure initiale du dépôt
- [ ] Développer le socle technique
- [ ] Développer les utilisateurs et le catalogue produits
- [ ] Intégrer la génération IA et les contrôles de sortie
- [ ] Ajouter l’édition, les versions et la validation humaine
- [ ] Implémenter l’export et étudier l’intégration à une boutique
- [ ] Réaliser les tests de bout en bout et préparer la démonstration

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
