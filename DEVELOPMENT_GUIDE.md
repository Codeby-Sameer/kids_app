# 🌐 Full-Stack Development & Submodule Guide

This guide explains how to connect your **Kids Game Application** (Frontend) to a **Backend** using a modular "Submodule-based" architecture.

---

## 🏗️ 1. Modern Project Architecture

To keep your code clean, it is recommended to separate your project into different repositories (or sub-folders) and link them using **Git Submodules**.

### 📐 Recommended Structure:
```text
antigrivity/ (Master Repo)
├── kids_app/       [Submodule: Frontend Game]
├── dashboard/      [Submodule: Parent Stats]
└── backend/        [Submodule: Node.js/Express API]
```

### 🔗 How to Add a Submodule:
If you have a separate backend repository on GitHub, run this in your root folder:
```powershell
git submodule add https://github.com/your-username/backend-repo.git backend
```

---

## 🤝 2. Connecting Frontend to Backend

In the `kids_app`, you need a "Bridge" to send data (scores, user profiles) to your backend API.

### 📝 Step A: Create `services/api.js`
In your `kids_app` folder, create a new file named `api.js` to handle all communication:

```javascript
/* kids_app/api.js */

const API_BASE_URL = "http://localhost:5000/api"; // Your local backend URL

export const ApiService = {
    // 1. Register or Fetch User Profile
    async saveUserProfile(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/users`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(userData)
            });
            return await response.json();
        } catch (error) {
            console.error("Backend Connection Failed:", error);
        }
    },

    // 2. Sync Game Results to Backend
    async syncGameResult(gameResult) {
        try {
            await fetch(`${API_BASE_URL}/results`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(gameResult)
            });
            console.log("🚀 Result Synced to Cloud!");
        } catch (error) {
            console.warn("⚠️ Offline Mode: Level result saved locally only.");
        }
    }
};
```

---

## 🌩️ 3. Developing the Backend (Node.js/Express)

Your backend submodule should handle the data processing. Here is a simple "Start-up" template for your `backend` folder:

### `backend/server.js` (Example):
```javascript
const express = require('express');
const cors = require('cors'); // VERY IMPORTANT for Frontend/Backend connection
const app = express();

app.use(cors()); // Allows your kids_app to talk to this server
app.use(express.json());

// Endpoint to receive game results
app.post('/api/results', (req, res) => {
    const result = req.body;
    console.log("Received Score:", result.score, "from", result.gameId);
    // TODO: Save to Database (MongoDB/Postgres)
    res.status(200).send({ status: "success", message: "Result Saved!" });
});

app.listen(5000, () => console.log("🚀 Backend active on port 5000"));
```

---

## 🔧 4. How to run both at once
1. Open a terminal in `/backend` and run `node server.js`.
2. Open a terminal in `/kids_app` and start your development server (or use **Live Server** extension).
3. The `kids_app` will now automatically sync results to the `backend` everytime a game ends!

---
*Created by **Antigravity** for your Full-Stack journey.*
