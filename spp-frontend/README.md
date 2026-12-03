# Student Performance Predictor: Frontend

React + Vite frontend for the AI-Powered Student Performance Prediction System.

## Run
```bash
npm install
npm run dev
```
Open the URL Vite prints (usually http://localhost:5173).

## Connect your trained model
Out of the box, the app uses a built-in sample predictor so you can demo the UI. To use your Joblib model:
1. Copy `.env.example` to `.env` and set `VITE_API_URL` to your backend.
2. Expose `POST /api/predict` that accepts:
   `{ attendance, study, marks, assignments, participation, subjects: {Maths, Science, English} }`
   and returns `{ category, probabilities: [good, average, needs], suggestions: [{tone: "ok"|"warn", text}] }`.
3. Replace the sample numbers in `src/data.js` (MODELS, CLASS_DIST, BY_STUDY, CORR) with results from your `train_model.py` / `eda.py`.

## Pages
- Predict: input form, report-card result with probabilities and suggestions
- Model insights: metrics table, comparison chart, confusion matrices, EDA charts
