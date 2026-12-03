import { useState } from "react";
import {
  Loader2,
  RotateCcw,
  Sparkles,
  User,
  GraduationCap,
  Award,
  AlertTriangle,
  CheckCircle2,
  Printer,
  BookOpen,
  Calendar,
  BookmarkCheck,
} from "lucide-react";
import { CATEGORIES, PRESET_STUDENTS, SUBJECTS, predict } from "../data.js";

const INIT = {
  name: "Aarav Sharma",
  rollNo: "SPP-2026-001",
  attendance: 88,
  study: 3.5,
  marks: 78,
  assignments: 85,
  participation: "Medium",
  subjects: { Maths: 76, Science: 82, English: 78 },
};

const GRADE_TONES = {
  "Grade A": "good",
  "Grade B": "good",
  "Grade C": "avg",
  "Grade D": "low",
};

function Slider({ label, unit, min = 0, max = 100, step = 1, value, onChange }) {
  return (
    <label className="field">
      <span className="flabel">
        {label}
        <b>
          {value}
          {unit}
        </b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export default function Predict() {
  const [f, setF] = useState(INIT);
  const [res, setRes] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  async function run(e) {
    e.preventDefault();
    setBusy(true);
    setRes(await predict(f));
    setBusy(false);
  }

  const tone = res ? GRADE_TONES[res.category] || "good" : "good";

  return (
    <>
      <section className="hero">
        <h1>Student Performance Predictor</h1>
        <p>
          Enter the student's name and academic indicators below. Our trained Machine Learning models (Linear &amp; Logistic Regression) from the dataset will evaluate and showcase an executive report card.
        </p>
      </section>

      <div className="grid">
        {/* Left Form Panel */}
        <form className="panel" onSubmit={run}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
            <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <User size={20} color="var(--blue)" /> Student Details &amp; Metrics
            </h2>
          </div>

          {/* Student Name & Roll No */}
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: "0.75rem", marginBottom: "1.2rem" }}>
            <div className="field" style={{ margin: 0 }}>
              <label className="flabel" htmlFor="studentName">
                Student Full Name
              </label>
              <div className="name-input-wrap">
                <User size={18} />
                <input
                  id="studentName"
                  className="name-input"
                  type="text"
                  placeholder="e.g. Aarav Sharma"
                  value={f.name || ""}
                  onChange={(e) => set("name")(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="field" style={{ margin: 0 }}>
              <label className="flabel" htmlFor="rollNo">
                Roll / ID
              </label>
              <input
                id="rollNo"
                className="name-input"
                style={{ paddingLeft: "0.85rem" }}
                type="text"
                placeholder="SPP-2026-001"
                value={f.rollNo || ""}
                onChange={(e) => set("rollNo")(e.target.value)}
              />
            </div>
          </div>

          {/* Quick-load dataset presets */}
          <div style={{ marginBottom: "1.4rem", padding: "0.85rem", background: "var(--bg)", borderRadius: "10px", border: "1px solid var(--line)" }}>
            <span style={{ fontSize: "0.82rem", fontWeight: "700", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.03em", display: "block", marginBottom: "0.5rem" }}>
              Load Archetypes from Dataset:
            </span>
            <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
              {PRESET_STUDENTS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  className="btn"
                  style={{
                    fontSize: "0.8rem",
                    padding: "0.35rem 0.7rem",
                    background: "#ffffff",
                    borderColor: f.name === preset.name ? "var(--blue)" : "var(--line)",
                    color: f.name === preset.name ? "var(--blue)" : "inherit",
                    fontWeight: f.name === preset.name ? "700" : "500",
                  }}
                  onClick={() => {
                    setF(preset);
                    setRes(null);
                  }}
                >
                  {preset.name.split(" ")[0]} ({preset.tag})
                </button>
              ))}
            </div>
          </div>

          {/* Academic Sliders */}
          <Slider label="Attendance Percentage" unit="%" value={f.attendance} onChange={set("attendance")} />
          <Slider
            label="Daily Self-Study Hours"
            unit={` h/day (~${f.study * 7} h/wk)`}
            max={12}
            step={0.5}
            value={f.study}
            onChange={set("study")}
          />
          <Slider label="Midterm Examination Marks" unit="%" value={f.marks} onChange={set("marks")} />
          <Slider label="Assignment Completion Rate" unit="%" value={f.assignments} onChange={set("assignments")} />

          <div className="field">
            <span className="flabel">Classroom Participation Level</span>
            <div className="seg" role="radiogroup" aria-label="Classroom participation">
              {["Low", "Medium", "High"].map((p) => (
                <button
                  type="button"
                  key={p}
                  role="radio"
                  aria-checked={f.participation === p}
                  className={f.participation === p ? "on" : ""}
                  onClick={() => set("participation")(p)}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span className="flabel">Subject Component Scores</span>
            <div className="subs">
              {SUBJECTS.map((s) => (
                <label key={s}>
                  {s}
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={f.subjects[s]}
                    onChange={(e) =>
                      setF((p) => ({
                        ...p,
                        subjects: {
                          ...p.subjects,
                          [s]: Math.min(100, Math.max(0, Number(e.target.value))),
                        },
                      }))
                    }
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="actions">
            <button className="btn primary" disabled={busy}>
              {busy ? <Loader2 className="spin" size={18} /> : <Sparkles size={18} />}
              {busy ? `Evaluating ${f.name || "Student"}...` : `Predict Performance for ${f.name?.split(" ")[0] || "Student"}`}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setF(INIT);
                setRes(null);
              }}
            >
              <RotateCcw size={16} /> Reset Form
            </button>
          </div>
        </form>

        {/* Right Showcase Card */}
        <section className="card" aria-live="polite">
          {!res ? (
            <div className="empty">
              <GraduationCap size={48} color="var(--blue)" style={{ margin: "0 auto 1rem", display: "block", opacity: 0.8 }} />
              <h3 style={{ margin: "0 0 0.5rem" }}>Ready for Student Evaluation</h3>
              <p style={{ margin: 0, maxWidth: "34ch", marginInline: "auto" }}>
                Enter the student's name on the left and select <b>Predict Performance</b> to generate their personalized AI performance dossier.
              </p>
            </div>
          ) : (
            <div className="report-dossier">
              {/* Dossier Header with Student Name and Avatar */}
              <div className="dossier-header">
                <div className="student-meta">
                  <div className={`student-avatar ${tone}`}>{res.initials}</div>
                  <div className="student-info">
                    <h3>{res.studentName}</h3>
                    <p>
                      <span>ID: <b>{res.studentRoll}</b></span>
                      <span>•</span>
                      <span className="status-pill pass">
                        <Calendar size={13} /> {res.metadata?.generatedDate}
                      </span>
                    </p>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <button
                    type="button"
                    className="btn"
                    style={{ fontSize: "0.82rem", padding: "0.4rem 0.8rem" }}
                    onClick={() => window.print()}
                    title="Print or Save PDF"
                  >
                    <Printer size={15} /> Print Report
                  </button>
                </div>
              </div>

              {/* Honors Standing Banner */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: tone === "good" ? "var(--green-bg)" : tone === "avg" ? "var(--amber-bg)" : "var(--red-bg)",
                  color: tone === "good" ? "#047857" : tone === "avg" ? "#b45309" : "#b91c1c",
                  padding: "0.65rem 1rem",
                  borderRadius: "10px",
                  marginBottom: "1.2rem",
                  fontWeight: "600",
                  fontSize: "0.92rem",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Award size={18} />
                  <span>Standing: <b>{res.honorsTitle}</b></span>
                </div>
                <span className={`status-pill ${res.isAtRisk ? "risk" : "pass"}`}>
                  {res.isAtRisk ? <AlertTriangle size={13} /> : <CheckCircle2 size={13} />}
                  {res.riskLabel}
                </span>
              </div>

              {/* Key Stat Cards Grid */}
              <div className="stat-grid">
                <div className="stat-card highlight">
                  <span className="label">Predicted Score</span>
                  <div className="val">
                    {res.predictedScore} <small>/ 100</small>
                  </div>
                  <span className="sub">Linear Regression Model</span>
                </div>

                <div className="stat-card">
                  <span className="label">Grade Classification</span>
                  <div className="val" style={{ color: tone === "good" ? "var(--green)" : tone === "avg" ? "var(--amber)" : "var(--red)" }}>
                    {res.category}
                  </div>
                  <span className="sub">Highest probability tier</span>
                </div>

                <div className="stat-card">
                  <span className="label">Pass Probability</span>
                  <div className="val">
                    {(res.passProbability * 100).toFixed(1)} <small>%</small>
                  </div>
                  <span className="sub">{res.isAtRisk ? "Intervention Needed" : "Course On Track"}</span>
                </div>
              </div>

              {/* Grade Probability Distribution */}
              <div style={{ marginBottom: "1.4rem" }}>
                <h3 style={{ margin: "0 0 0.6rem", display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "1rem" }}>
                  <BookOpen size={17} color="var(--blue)" /> Grade Probability Distribution (Logistic Classifier)
                </h3>
                <div className="probs">
                  {CATEGORIES.map((c, i) => (
                    <div key={c}>
                      <span style={{ fontWeight: res.category === c ? "700" : "500" }}>{c}</span>
                      <div className="track">
                        <i
                          className={GRADE_TONES[c]}
                          style={{ width: `${(res.probabilities[i] * 100).toFixed(0)}%` }}
                        />
                      </div>
                      <b>{(res.probabilities[i] * 100).toFixed(1)}%</b>
                    </div>
                  ))}
                </div>
              </div>

              {/* Subject Breakdown Badges */}
              <div style={{ marginBottom: "1.4rem" }}>
                <span style={{ fontSize: "0.82rem", fontWeight: "700", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.03em", display: "block", marginBottom: "0.4rem" }}>
                  Subject Component Profile:
                </span>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.5rem" }}>
                  {SUBJECTS.map((s) => (
                    <div key={s} style={{ background: "#f8fafc", padding: "0.5rem 0.7rem", borderRadius: "8px", border: "1px solid var(--line)", textAlign: "center" }}>
                      <span style={{ fontSize: "0.78rem", color: "var(--muted)", display: "block" }}>{s}</span>
                      <b style={{ fontSize: "1.1rem", color: f.subjects[s] >= 75 ? "var(--green)" : f.subjects[s] >= 50 ? "var(--ink)" : "var(--red)" }}>
                        {f.subjects[s]}%
                      </b>
                    </div>
                  ))}
                </div>
              </div>

              {/* Personalized Teacher Notes */}
              <div>
                <h3 style={{ margin: "0 0 0.6rem", display: "flex", alignItems: "center", gap: "0.45rem", fontSize: "1rem" }}>
                  <GraduationCap size={18} color="var(--blue)" /> AI Advisor Insights for {res.studentName.split(" ")[0]}
                </h3>
                <ul className="notes">
                  {res.suggestions.map((s, i) => (
                    <li key={i} className={s.tone}>
                      {s.text}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Model Attribution Footer */}
              <div
                style={{
                  marginTop: "1.5rem",
                  paddingTop: "0.9rem",
                  borderTop: "1px dashed var(--line)",
                  fontSize: "0.8rem",
                  color: "var(--muted)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  flexWrap: "wrap",
                  gap: "0.5rem",
                }}
              >
                <span style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <BookmarkCheck size={14} color="var(--blue)" /> Verified with <code>{res.metadata?.modelSource}</code>
                </span>
                <span>Dataset: {res.metadata?.trainingSamples} train / {res.metadata?.testSamples} test records</span>
              </div>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
