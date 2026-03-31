# 🔐 AuthentApp

Application simple d'authentification (inscription / connexion) déployée sur un cluster **Kubernetes** avec **MongoDB**.

## 📁 Structure du projet

```
AuthentApp/
├── src/
│   ├── server.js              # Point d'entrée Express
│   ├── models/User.js         # Modèle Mongoose (utilisateur)
│   ├── routes/auth.js         # Routes API (register, login, profile)
│   └── middleware/auth.js     # Middleware JWT
├── public/
│   ├── index.html             # Frontend (page unique)
│   ├── style.css              # Styles (glassmorphism moderne)
│   └── app.js                 # Logique frontend
├── k8s/
│   ├── mongo-secret.yaml      # Secrets MongoDB
│   ├── mongodb.yaml           # Déploiement + Service MongoDB
│   ├── mongo-express.yaml     # Interface admin MongoDB
│   └── authent-app.yaml       # Déploiement + Service de l'app
├── Dockerfile
├── package.json
└── README.md
```

## 🚀 Déploiement sur Kubernetes

### Pré-requis
- Docker installé
- Kubernetes (Minikube, Kind, ou un cluster existant)
- `kubectl` configuré

### Étapes

#### 1. Construire l'image Docker
```bash
docker build -t authent-app:latest .
```

> **Avec Minikube** : pour que Minikube utilise l'image locale :
> ```bash
> eval $(minikube docker-env)
> docker build -t authent-app:latest .
> ```

#### 2. Déployer sur Kubernetes (dans l'ordre !)
```bash
# 1. Les secrets d'abord
kubectl apply -f k8s/mongo-secret.yaml

# 2. MongoDB (base de données)
kubectl apply -f k8s/mongodb.yaml

# 3. Mongo Express (interface admin - optionnel)
kubectl apply -f k8s/mongo-express.yaml

# 4. L'application
kubectl apply -f k8s/authent-app.yaml
```

#### 3. Vérifier que tout tourne
```bash
kubectl get pods
kubectl get services
```

#### 4. Accéder à l'application
```bash
# Avec Minikube
minikube service authent-app-service

# Avec un LoadBalancer classique, récupérer l'IP externe
kubectl get svc authent-app-service
```

## 🧪 Développement local (sans Kubernetes)

```bash
# Installer les dépendances
npm install

# Lancer MongoDB localement (Docker)
docker run -d -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=supermotdepasse123 \
  --name mongodb mongo:latest

# Lancer l'app en mode développement
npm run dev
```

L'application sera accessible sur **http://localhost:3000**

## 📡 API Endpoints

| Méthode | Route              | Description           | Auth requise |
|---------|--------------------|-----------------------|:------------:|
| POST    | `/api/auth/register` | Créer un compte      | ❌           |
| POST    | `/api/auth/login`    | Se connecter         | ❌           |
| GET     | `/api/auth/profile`  | Voir son profil      | ✅ (JWT)     |

## 🛠 Technologies

- **Backend** : Node.js, Express, Mongoose, JWT, bcrypt
- **Frontend** : HTML/CSS/JS vanilla (glassmorphism UI)
- **Base de données** : MongoDB
- **Conteneurisation** : Docker
- **Orchestration** : Kubernetes
