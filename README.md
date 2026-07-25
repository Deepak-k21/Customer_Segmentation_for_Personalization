# 🎯 Customer Segmentation Application - Setup Guide

This guide will help you set up and run the application on any new machine.

## 📋 Prerequisites
Ensure you have the following installed:
1. **Node.js** (v18 or higher)
2. **Python** (3.9 or higher)
3. **MongoDB** (Optional - the app will auto-fallback to local JSON storage if MongoDB is not detected)

---

## 🚀 Step-by-Step Installation

### 1. Extract the Project
*   Unzip the folder to your desired location (e.g., `C:\Projects\Customer_Segmentation`).

### 2. Backend Setup (Python)
1.  Open your terminal/command prompt.
2.  Navigate to the `backend` folder:
    ```bash
    cd backend
    ```
3.  Create a virtual environment:
    ```bash
    python -m venv venv
    ```
4.  Activate the virtual environment:
    *   **Windows:** `venv\Scripts\activate`
    *   **Mac/Linux:** `source venv/bin/activate`
5.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
6.  Start the Backend server:
    ```bash
    python main.py
    ```
    *The backend will now be running at `http://localhost:8001`*

### 3. Frontend Setup (React + Vite)
1.  Open a **NEW** terminal window (keep the backend running).
2.  Navigate to the `frontend` folder:
    ```bash
    cd frontend
    ```
3.  Install dependencies:
    ```bash
    npm install
    ```
4.  Start the Frontend development server:
    ```bash
    npm run dev
    ```
    *The frontend will now be running at `http://localhost:5173`*

---

## 🛠️ Folder Structure
- `/backend`: FastAPI server, ML integration logic, and database handling.
- `/frontend`: React application with Tailwind CSS v4 and interactive charts.
- `/models`: Contains the trained `.joblib` models and training scripts.
- `/data`: (Auto-generated) Stores local JSON data if MongoDB isn't used.

---

## 💡 Troubleshooting
- **Backend Port Error:** If port `8001` is in use, you can change it in `backend/main.py` at the bottom of the file.
- **Node.js Errors:** Ensure you are using a modern version of Node. If `npm install` fails, try `npm install --legacy-peer-deps`.
- **Missing Models:** Ensure `scaler.joblib` and `segmentation_model.joblib` exist in the root or `models` folder as specified in the backend config.

---

## ✅ Feature Checklist
- [x] AI-Powered Customer Prediction
- [x] Interactive Global Heatmap
- [x] A/B Testing Simulator
- [x] Mock CRM Integration (Mailchimp/Hubspot)
- [x] Dynamic Admin Dashboard with Multi-Filtering
