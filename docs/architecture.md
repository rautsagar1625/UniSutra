# UniSutra – System Architecture

## Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                     │
│            React.js + Vite + Tailwind CSS                   │
│         http://localhost:5173                               │
└─────────────────────┬───────────────────────────────────────┘
                      │  REST API (JSON)
                      ▼
┌─────────────────────────────────────────────────────────────┐
│                    BACKEND SERVER                           │
│            Node.js + Express.js + JWT                       │
│         http://localhost:5000                               │
│                                                             │
│  Routes:                                                    │
│    POST /api/auth/register                                  │
│    POST /api/auth/login                                     │
│    GET  /api/auth/me                                        │
└──────────┬──────────────────────┬──────────────────────────┘
           │  Mongoose ODM        │  HTTP (Phase 4)
           ▼                      ▼
┌─────────────────┐    ┌──────────────────────────────────────┐
│    MONGODB      │    │        PYTHON AI SERVICE             │
│   (Database)    │    │    Flask + OpenCV + face_recognition │
│  Port: 27017    │    │       http://localhost:5001          │
└─────────────────┘    │                                      │
                       │  POST /register-face                 │
                       │  POST /match-face                    │
                       └──────────────────────────────────────┘
```

## Data Flow

### Normal Request (Auth)
1. User submits login form on React
2. Axios sends `POST /api/auth/login` to Node server
3. Express validates input → queries MongoDB
4. Returns JWT token
5. Token stored in `localStorage`, attached to all future requests

### Face Recognition (Phase 4)
1. Faculty opens attendance page
2. React captures webcam frame
3. Sends image to Node: `POST /api/attendance/face`
4. Node forwards to Python: `POST /match-face`
5. Python compares face encodings
6. Returns matched student ID
7. Node marks attendance in MongoDB

## Security Layers
- **JWT** – All protected APIs require Bearer token
- **bcrypt** – Passwords hashed with salt factor 12
- **Role Guard** – `authorize('admin')` middleware
- **Input Validation** – express-validator on all endpoints
- **CORS** – Whitelist only frontend origin
