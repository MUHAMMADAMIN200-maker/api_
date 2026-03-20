# NexAI API Platform

A full-stack, aesthetic, production-ready AI API Provider platform built with Node.js, Express, MongoDB, and Vanilla HTML/CSS/JS.

## Features
- **User Authentication:** JWT based secure login/registration.
- **Credit & Billing System:** Generates `x-api-key`. 20 free credits, deducts dynamically per usage.
- **AI Endpoints Integration:** Uses OpenAI (`/chat`, `/text`, `/code`, `/image`).
- **Admin Panel:** User logs, ban/unban mechanism, assigning manual credits.
- **Modern Interface:** Glassmorphism UI, Dark/Light theme toggles, Toasts, fully responsive HTML/CSS/JS without heavyweight frameworks.

## Project Structure
- `/client`: Frontend files (HTML, Vanilla JS, Custom CSS)
- `/server/routes`: API definitions
- `/server/controllers`: Business logic and AI connection
- `/server/models`: Mongoose schemas (User, Log)

## Requirements
- Node.js installed
- MongoDB URI (local or Atlas cluster)
- OpenAI API Key

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Rename `.env.example` to `.env` and fill in your details:
   ```bash
   MONGO_URI=mongodb://localhost:27017/ai-api-platform
   JWT_SECRET=super_secret_key
   OPENAI_API_KEY=sk-...
   ```

3. **Run the Server**
   ```bash
   npm run dev
   ```
   Or simply:
   ```bash
   node server.js
   ```

## 🚀 Deployment Guide (Render / Railway)

This project is ready to be deployed to **Render**, **Railway**, or **Heroku**.

### 1. GitHub / Git
Push your code to a GitHub repository (excluding `.env` as it's in `.gitignore`).

### 2. Prepare Database
Use **MongoDB Atlas** for a remote database. Get your `MONGO_URI` connection string.

### 3. Deploy to Render (Recommended)
1. Go to [Render](https://render.com) and create a new **Web Service**.
2. Connect your GitHub repository.
3. **Environment:** Node
4. **Build Command:** `npm install`
5. **Start Command:** `npm start`
6. **Environment Variables:** Add `MONGO_URI`, `JWT_SECRET`, and `OPENAI_API_KEY` (and Firebase keys if used) in the Render dashboard.

### 4. Deploy to Railway
1. Go to [Railway](https://railway.app) and create a new project.
2. Select **Deploy from GitHub repo**.
3. Railway will automatically detect the `Procfile` and `package.json`.
4. Add your Environment Variables in the **Variables** tab.

### 5. Final Step
Once deployed, update the URLs in your `docs.html` (if you hardcoded any) to point to your new production domain.

---
Built with ❤️ by NexAI Team.
