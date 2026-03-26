# 🎓 UniSutra: College Management System - Setup Guide

Welcome! This guide will help you get the **UniSutra** project up and running on your computer. Don't worry if you're not a "tech person"—just follow these steps one by one!

---

## 🛠️ Step 1: Install the "Tools"
Before we start, your computer needs three main tools to run this project. Click the links below to download and install them:

1.  **Node.js**: [Download here](https://nodejs.org/) (Choose the "LTS" version).
2.  **MongoDB**: [Download Community Server](https://www.mongodb.com/try/download/community).
3.  **Python**: [Download here](https://www.python.org/downloads/) (Make sure to check the box that says **"Add Python to PATH"** during installation).

---

## ⚙️ Step 2: Setting up the Backend (The "Brain")
The backend handles all the data and logic.

1.  Open your project folder.
2.  Go inside the folder named `server`.
3.  Find a file named `.env.example`. **Rename it** to just `.env`.
4.  Open a terminal (or Command Prompt) in this `server` folder and type:
    ```bash
    npm install
    ```
5.  Wait for it to finish, then type:
    ```bash
    npm run dev
    ```
    *If you see "Server running on port 5000", you're good!*

---

## 🎨 Step 3: Setting up the Frontend (The "Face")
This is what you see in your browser.

1.  Go back to the main project folder.
2.  Go inside the folder named `client`.
3.  Open a **new** terminal in this folder and type:
    ```bash
    npm install
    ```
4.  Wait for it to finish, then type:
    ```bash
    npm run dev
    ```
    *It will give you a link like `http://localhost:5173`. Open this in your browser!*

---

## 🤖 Step 4: Setting up the AI Service (Face Recognition)
This part handles the face detection for attendance.

1.  Go back to the main project folder.
2.  Go inside the folder named `python_service`.
3.  Open a **third** terminal in this folder and type these commands one by one:
    ```bash
    python -m venv venv
    venv\Scripts\activate
    pip install -r requirements.txt
    python app.py
    ```
    *This might take a minute as it installs the AI libraries.*

---

## 🚀 How to Run Every Time
To use the app, you must have **three terminals** open at the same time:
1.  **Terminal 1** (in `server` folder): `npm run dev`
2.  **Terminal 2** (in `client` folder): `npm run dev`
3.  **Terminal 3** (in `python_service` folder): `python app.py`

---

## ❓ Troubleshooting
- **Database Error?** Make sure you installed MongoDB and it's running.
- **Python Error?** Ensure you checked "Add Python to PATH" when installing Python.
- **Port Error?** If it says a port is already in use, close any other open terminals and try again.

---
*Created with ❤️ for your BSc CS Project.*
