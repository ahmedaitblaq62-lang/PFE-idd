# Fiches Produits IA · V2 pour Netlify

Atelier privé de démonstration : données produit → rédaction par Groq → correction humaine → validation → export CSV. L’interface React utilise une Netlify Function et Netlify Blobs. Pas de serveur Python à héberger pour cette version. Le dossier `backend/` hérité de la V1 ne fait pas partie du déploiement. Pour la démo hors ligne, utiliser la branche `v1` avec son interface d’origine.

## Déployer depuis GitHub

1. Révoquer toute clé déjà divulguée et créer une [nouvelle clé Groq](https://console.groq.com/keys). Ne pas la transmettre par chat.
2. Dans [Netlify](https://app.netlify.com/start), importer `ahmedaitblaq62-lang/PFE-idd` depuis GitHub. Choisir **v2** comme branche de production. Garder la racine comme répertoire de base. Le fichier `netlify.toml` définit Node 22, la commande `npm test && npm run build`, la sortie `frontend/dist` et les fonctions `netlify/functions`.
3. Dans les variables d’environnement du projet, définir les valeurs ci-dessous pour la **production**, avec accès aux **Functions**. Marquer les secrets comme sensibles. Ne jamais utiliser de préfixe `VITE_` pour eux. Ne pas transmettre ces valeurs aux déploiements de prévisualisation.
4. Déployer ou relancer le déploiement après modification des variables. Utiliser HTTPS. Ne pas déposer seulement le dossier `dist` : il ne contient pas l’API.

| Variable | Valeur |
|---|---|
| `GROQ_API_KEY` | Nouvelle clé privée Groq, nécessaire pour générer |
| `ATELIER_PASSWORD` | Mot de passe unique et aléatoire de 16 caractères minimum, distinct de la clé |
| `GROQ_MODEL` | Facultatif : `llama-3.3-70b-versatile` par défaut. Choisir un modèle compatible JSON. |

## Recette sur le site publié

- Se connecter avec le mot de passe de l’atelier, jamais avec la clé Groq. Charger l’exemple et générer. Seuls le nom, la catégorie et les caractéristiques produit sont envoyés à Groq avec les instructions de rédaction. Ne pas saisir de données sensibles.
- Corriger, enregistrer, valider et exporter. Se déconnecter puis se reconnecter pour contrôler la persistance. Modifier la fiche : la nouvelle version exige une nouvelle validation. Les archives sont en lecture seule.
- Si la génération échoue, vérifier la clé, le modèle, les quotas et le dernier déploiement. Le format est contrôlé, pas la véracité des affirmations.

## Vérification locale et limites

Avec Node 22.12+ à la racine : `npm ci`, `npm test` et `npm run build`. Les tests simulent Groq et le stockage. Un test sur Netlify avec une clé valide reste nécessaire. Références : [Groq](https://console.groq.com/docs/text-chat) · [Netlify Blobs](https://docs.netlify.com/build/data-and-storage/netlify-blobs/).

Un seul atelier partagé, pas de comptes individuels. Le mot de passe est conservé en mémoire dans l’onglet et envoyé en HTTPS à chaque requête API. La déconnexion l’efface de l’application. Tous les détenteurs ont les mêmes droits. Les versions sont stockées ensemble dans un objet limité ici à 3,5 Mo, sans migration automatique de SQLite. Prévoir comptes individuels, limites de requêtes et stockage paginé avant un usage public à grande échelle.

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
