# AI-Powered Student Performance Prediction System

Web application and inference engine for predicting student scores, letter grades, and academic pass/fail risk using trained Linear Regression and Logistic Regression models.

---

## Prerequisites

- **Node.js** (v18 or later recommended) and **npm** — required to run the web app.
- **Python 3** *(optional)* — only needed if you want to run the standalone CLI inference script (`spp-frontend/dataset/predict_dataset.py`), which uses only the Python standard library.

---

## Quick Start (Web App)

1. **Open the frontend folder:**
   ```bash
   cd spp-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. Open the local URL shown in the terminal (by default **`http://localhost:5173`**).

---

## Other Useful Commands

Run these from inside `spp-frontend/`:

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |

---

## Running the Standalone Python Inference Script (Optional)

You can test model predictions directly in the terminal without Node.js or external Python packages:

```bash
python spp-frontend/dataset/predict_dataset.py
```

This loads the exported JSON models from `spp-frontend/dataset/archive (2)/models/` (`score_predictor.json`, `grade_classifier.json`, `risk_assessor.json`, and `model_metadata.json`) and prints sample student predictions.

---

## Optional Backend API Integration

Out of the box, the React app runs predictions locally in the browser using the exported JSON model weights in `spp-frontend/src/models/`.

If you want to connect your own Flask/FastAPI backend instead:

1. Copy `spp-frontend/.env.example` to `spp-frontend/.env`:
   ```bash
   cp spp-frontend/.env.example spp-frontend/.env
   ```
   *(On Windows PowerShell: `Copy-Item spp-frontend\.env.example spp-frontend\.env`)*
2. Set `VITE_API_URL` in `.env` (for example, `VITE_API_URL=http://localhost:5000`).
3. Expose a `POST /api/predict` endpoint on that server. If the API is unreachable or returns an error, the frontend automatically falls back to the built-in local model predictor.

---

## App Pages & Features

- **Predict (`/`):** Enter student details, attendance, study hours, midterm marks, assignment average, class participation, and subject scores (or load preset student profiles) to generate a report card with predicted score, grade, pass/fail risk, and tailored suggestions.
- **Model Insights (`/insights`):** View model evaluation metrics (accuracy, precision, recall, F1-score), comparison charts, confusion matrices, and exploratory charts.

---

## Project Structure

```text
AI-powered student performance prediction system/
├── README.md
└── spp-frontend/
    ├── .env.example                 # Optional backend API URL config
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── dataset/
    │   ├── predict_dataset.py       # Standalone Python CLI predictor
    │   └── archive (2)/models/      # Trained .json and .pkl model files
    ├── public/dataset/models/       # Publicly served model assets
    └── src/
        ├── App.jsx                  # Routes and layout
        ├── data.js                  # Local ML inference & insights data
        ├── models/                  # Exported JSON/PKL models & metadata
        └── pages/
            ├── Predict.jsx          # Student performance prediction UI
            └── Insights.jsx         # Model evaluation & EDA charts
```
