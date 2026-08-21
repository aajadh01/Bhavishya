# 🚀 BHAVISHYA Deployment Guide

Follow either **Method 1 (Easiest)** or **Method 2** below to deploy your live platform.

---

## Method 1: 1-Click Unified Full-Stack Deployment on Render (Recommended)

Because the backend is configured to serve the frontend production build directly, you can deploy the entire application as a **single unified Web Service on Render** (100% free, zero CORS issues, perfect for Web2APK Pro).

### Step 1: Push Code to GitHub
1. Initialize git and push your project to a new GitHub repository:
   ```bash
   git init
   git add .
   git commit -m "Deploy BHAVISHYA platform"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/bhavishya.git
   git push -u origin main
   ```

### Step 2: Deploy on Render
1. Go to **[dashboard.render.com](https://dashboard.render.com/)** and click **New +** $\to$ **Web Service**.
2. Connect your **GitHub repository**.
3. Configure the settings:
   - **Name**: `bhavishya` (or any name you like)
   - **Language / Runtime**: `Node`
   - **Branch**: `main`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
4. Under **Environment Variables**, add:
   - `MONGODB_URI` = `your_mongodb_atlas_connection_string`
   - `GEMINI_API_KEY` = `your_gemini_api_key` *(optional, for live AI responses)*
   - `JWT_SECRET` = `bhavishya_secure_jwt_secret_2026`
   - `NODE_ENV` = `production`
5. Click **Create Web Service**.
6. Render will build and launch your live URL:
   `https://bhavishya.onrender.com`

---

## Method 2: Split Deployment (Frontend on Vercel + Backend on Render)

### A. Deploy Backend to Render
1. In Render, select **Root Directory**: `backend`
2. **Build Command**: `npm install`
3. **Start Command**: `npm start`
4. Add environment variables (`MONGODB_URI`, `GEMINI_API_KEY`, `JWT_SECRET`).
5. Copy your live backend URL (e.g. `https://bhavishya-api.onrender.com`).

### B. Deploy Frontend to Vercel
1. Go to **[vercel.com](https://vercel.com/)** $\to$ **Add New Project**.
2. Import your GitHub repository.
3. Set **Root Directory** to `frontend`.
4. Add an **Environment Variable**:
   - `VITE_API_URL` = `https://bhavishya-api.onrender.com/api`
5. Click **Deploy**.
6. Your frontend is live at `https://bhavishya.vercel.app`!

---

## 📱 Convert Live Deployed App to Android APK with Web2APK Pro

1. Open **Web2APK Pro**.
2. Enter your live deployed URL (e.g., `https://bhavishya.onrender.com` or `https://bhavishya.vercel.app`).
3. Set **App Name**: `BHAVISHYA`.
4. Choose [`frontend/public/icon.svg`](./frontend/public/icon.svg) for the icon.
5. Enable **File Uploads** and **Hardware Acceleration**.
6. Click **Build APK** and download your native Android installer!
