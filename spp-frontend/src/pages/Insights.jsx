import { useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BY_STUDY, CLASS_DIST, CORR, MODELS } from "../data.js";

const INK = "#14213d",
  RED = "#c8372d",
  GREEN = "#2e7d5b",
  AMBER = "#d99a1e",
  BLUE = "#3b6ea5";

const MODEL_LABELS = [
  ["High", "Medium", "Low"],
  ["A", "B", "C", "D"],
  ["Fail", "Pass"],
];

export default function Insights() {
  const [m, setM] = useState(0);
  const best = MODELS.reduce((a, b) => (b.accuracy > a.accuracy ? b : a));
  const rows = MODELS.map(({ name, accuracy, precision, recall, f1 }) => ({
    name: name.split(" ")[0],
    Accuracy: accuracy,
    Precision: precision,
    Recall: recall,
    "F1-Score": f1,
  }));

  const currentModel = MODELS[m] || MODELS[0];
  const cm = currentModel.cm;
  const colCount = cm[0]?.length || 0;
  const labels = (MODEL_LABELS[m] || MODEL_LABELS[0]).slice(0, colCount);
  const max = Math.max(...cm.flat()) || 1;

  return (
    <>
      <section className="hero">
        <h1>Trained Dataset Model Insights</h1>
        <p>
          Trained on 800 student records with 200 holdout test evaluations (from{" "}
          <code>dataset/archive (2)/models</code>).
        </p>
      </section>

      <section className="card">
        <h2>Evaluation Results Across Models</h2>
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>Precision</th>
                <th>Recall</th>
                <th>F1-Score</th>
                <th>5-fold CV</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((x) => (
                <tr key={x.name} className={x === best ? "best" : ""}>
                  <td>
                    {x.name}
                    {x === best && <em>Top Accuracy</em>}
                  </td>
                  <td>{x.accuracy}%</td>
                  <td>{x.precision}%</td>
                  <td>{x.recall}%</td>
                  <td>{x.f1}%</td>
                  <td>{x.cv}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="chart">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={rows}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis domain={[80, 100]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="Accuracy" fill={INK} />
              <Bar dataKey="Precision" fill={BLUE} />
              <Bar dataKey="Recall" fill={AMBER} />
              <Bar dataKey="F1-Score" fill={RED} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="card">
        <h2>Confusion matrix</h2>
        <div className="seg" role="tablist">
          {MODELS.map((x, i) => (
            <button
              key={x.name}
              role="tab"
              aria-selected={m === i}
              className={m === i ? "on" : ""}
              onClick={() => setM(i)}
            >
              {x.name.split(" ")[0]}
            </button>
          ))}
        </div>
        <div
          className="cm"
          style={{
            gridTemplateColumns: `repeat(${labels.length + 1}, 1fr)`,
          }}
        >
          <span />
          {labels.map((l) => (
            <b key={l}>
              Pred.
              <br />
              {l}
            </b>
          ))}
          {cm.map((r, i) => (
            <div key={i} className="cmrow">
              <b>
                Act.
                <br />
                {labels[i]}
              </b>
              {r.map((v, j) => (
                <span
                  key={j}
                  className={i === j ? "hit" : ""}
                  style={{ opacity: 0.35 + 0.65 * (v / max) }}
                >
                  {v}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <div className="grid2">
        <section className="card">
          <h2>Average score by daily study time</h2>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={BY_STUDY}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="hours" unit=" h" />
              <YAxis domain={[30, 100]} />
              <Tooltip />
              <Line type="monotone" dataKey="score" stroke={RED} strokeWidth={3} dot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </section>

        <section className="card">
          <h2>Class distribution in dataset</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={CLASS_DIST}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                paddingAngle={2}
              >
                {[GREEN, BLUE, AMBER, RED].map((c) => (
                  <Cell key={c} fill={c} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </section>
      </div>

      <section className="card">
        <h2>Dataset Feature Weights &amp; Importance</h2>
        <p className="muted">Regression weights and correlation with student final score.</p>
        <div className="corr">
          {CORR.map((c) => (
            <div key={c.name}>
              <span>{c.name}</span>
              <div className="track">
                <i className="good" style={{ width: `${c.r * 100}%` }} />
              </div>
              <b>{c.r.toFixed(2)}</b>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
