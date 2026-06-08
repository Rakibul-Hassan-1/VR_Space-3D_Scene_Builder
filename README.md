# VR Space — 3D Scene Builder

A full-stack 3D web application where users can build and save interactive virtual scenes. Built with React, Three.js, Express.js, and MongoDB.

![Tech Stack](https://img.shields.io/badge/React-18-61DAFB?logo=react) 
![Three.js](https://img.shields.io/badge/Three.js-0.160-black?logo=threedotjs) ![Express](https://img.shields.io/badge/Express-4-green?logo=express) 
![MongoDB](https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb)

---

## Features

- **Authentication** — Sign up / log in with email & password; sessions stored in MongoDB via `connect-mongo`
- **3D Scene** — Interactive Three.js scene with OrbitControls (orbit, zoom)
- **Add Objects** — Cubes, Spheres, and 3 custom procedural models (Chair, Table, Lamp)
- **Drag & Drop** — Click and drag any object to reposition it in 3D space
- **Visual Feedback** — Objects glow/highlight on hover, scale up when dragged
- **Idle Animation** — Objects gently float when not interacted with
- **Persistent Saves** — Click Save (or press `S`) to persist scene to MongoDB
- **Auto-Load** — Scene reloads from DB on every login
- **Keyboard Shortcuts** — `A` to add, `S` to save

---

## Project Structure

```
vr-app/
├── backend/
│   ├── models/
│   │   ├── User.js          # Mongoose user schema (bcrypt hashed passwords)
│   │   └── Scene.js         # Mongoose scene schema (objects array)
│   ├── routes/
│   │   ├── auth.js          # POST /signup, /login, /logout; GET /me
│   │   └── scene.js         # GET / (load), POST / (save)
│   ├── middleware/
│   │   └── auth.js          # requireAuth middleware
│   ├── server.js            # Express app entry point
│   ├── .env.example
│   └── package.json
│
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── ThreeScene.js      # Canvas, Room, Lights, Stars
│   │   │   ├── SceneObject.js     # Per-object drag+drop + geometries
│   │   │   ├── AddObjectModal.js  # Radio button dialog
│   │   │   └── Toast.js           # Notification component
│   │   ├── hooks/
│   │   │   └── useAuth.js         # AuthContext + Provider
│   │   ├── pages/
│   │   │   ├── AuthPage.js        # Login / Signup form
│   │   │   └── ScenePage.js       # Main HUD + scene
│   │   ├── utils/
│   │   │   └── api.js             # Fetch wrapper for all API calls
│   │   ├── App.js                 # Router + protected routes
│   │   ├── index.js
│   │   └── index.css              # All global styles + dark theme
│   └── package.json
│
├── package.json             # Root scripts (concurrently)
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### 1. Clone & install

```bash
git clone <your-repo-url>
cd vr-app
npm run install:all
```

### 2. Configure environment

```bash
cp backend/.env.example backend/.env
# Edit backend/.env with your values:
#   MONGODB_URI=mongodb://localhost:27017/vr-app
#   SESSION_SECRET=some-random-secret
#   CLIENT_URL=http://localhost:3000
```

### 3. Run in development

```bash
npm run dev
# Backend: http://localhost:5000
# Frontend: http://localhost:3000
```

---

## API Endpoints

| Method | Path               | Auth | Description                   |
|--------|--------------------|------|-------------------------------|
| POST   | /api/auth/signup   | No   | Create account, auto-login    |
| POST   | /api/auth/login    | No   | Login, set session cookie     |
| POST   | /api/auth/logout   | Yes  | Destroy session               |
| GET    | /api/auth/me       | Yes  | Get current user              |
| GET    | /api/scene         | Yes  | Load user's saved scene       |
| POST   | /api/scene         | Yes  | Save (upsert) user's scene    |

---

## Deployment (Render + MongoDB Atlas)

### Backend (Render Web Service)
1. Create a new Web Service pointing to `/backend`
2. Set environment variables: `MONGODB_URI`, `SESSION_SECRET`, `CLIENT_URL`, `NODE_ENV=production`
3. Build command: `npm install`
4. Start command: `npm start`

### Frontend (Vercel)
1. Set root directory to `frontend`
2. Add env var: `REACT_APP_API_URL=https://your-backend.onrender.com`
3. The CRA proxy only works in dev; in production all API calls use `REACT_APP_API_URL`

---

## Tech Decisions

- **Session auth over JWT** — Simpler, server-side invalidation, stored in MongoDB via `connect-mongo`
- **@react-three/fiber** — Declarative React bindings for Three.js; cleaner component model
- **@react-three/drei** — Helper abstractions (Grid, Stars, OrbitControls, etc.)
- **Procedural custom models** — Built from primitives (BoxGeometry, CylinderGeometry) instead of loading GLTF files, avoiding CORS/CDN dependencies
- **Upsert pattern** for scene saves — `findOneAndUpdate` with `upsert: true` keeps one scene document per user
- **Raycaster drag** — Mouse events projected onto a horizontal drag plane using Three.js `Raycaster.ray.intersectPlane`

---

## Keyboard Shortcuts

| Key | Action     |
|-----|------------|
| `A` | Add Object |
| `S` | Save Scene |
| Left drag (canvas) | Orbit camera |
| Scroll | Zoom in/out |
| Click + drag (object) | Move object |
