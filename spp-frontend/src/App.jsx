import { NavLink, Route, Routes } from "react-router-dom";
import { GraduationCap } from "lucide-react";
import Predict from "./pages/Predict.jsx";
import Insights from "./pages/Insights.jsx";

export default function App() {
  return (
    <>
      <header className="top">
        <div className="wrap bar">
          <NavLink to="/" className="brand"><GraduationCap size={22} aria-hidden /> Student Performance Predictor</NavLink>
          <nav>
            <NavLink to="/" end>Predict</NavLink>
            <NavLink to="/insights">Model insights</NavLink>
          </nav>
        </div>
      </header>
      <main className="wrap">
        <Routes>
          <Route path="/" element={<Predict />} />
          <Route path="/insights" element={<Insights />} />
        </Routes>
      </main>
      <footer className="wrap foot">
        Built for the AI/ML with Python minor project. Models: Logistic Regression, Decision Tree, Random Forest. Figures on the insights page are sample data until you connect your trained model.
      </footer>
    </>
  );
}
