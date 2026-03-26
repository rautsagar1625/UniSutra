# UniSutra – College Management System

A full-stack College Management System with **Face Recognition Attendance** built as a Final Year BSc CS Project.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js (Vite) + Tailwind CSS |
| Backend | Node.js + Express.js + JWT |
| Database | MongoDB + Mongoose |
| AI Service | Python + Flask + OpenCV + face_recognition |

## Project Structure

```
UniSutra/
├── client/          → React Frontend (Vite + Tailwind)
├── server/          → Node.js REST API (Express + JWT)
├── python_service/  → Face Recognition AI (Flask + OpenCV)
├── docs/            → Architecture & API docs
└── README.md
```

## Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)
- Python 3.9+

### 1. Backend Setup
```bash
cd server
npm install
cp .env.example .env        # fill in your MongoDB URI & JWT Secret
npm run dev
```

### 2. Frontend Setup
```bash
cd client
npm install
npm run dev
```

### 3. Python AI Service (Phase 4)
```bash
cd python_service
python -m venv venv
venv\Scripts\activate        # Windows
pip install -r requirements.txt
python app.py
```

## Development Phases

| Phase | Status | Description |
|---|---|---|
| Phase 1 | ✅ | Project Setup & Authentication |
| Phase 2 | ✅ | College Management Modules |
| Phase 3 | ✅ | Timetable & Manual Attendance |
| Phase 4 | ✅ | Face Recognition AI Service |
| Phase 5 | ✅ | Reporting & Analytics |
| Phase 6 | ✅ | Enterprise RBAC & UI Redesign |

## Default Roles
- **Admin** – Full access to all modules
- **Faculty** – Manage attendance, view timetable
- **Student** – View own attendance and timetable

## License
Academic project – BSc CS Final Year
