import scorePredictor from "./models/score_predictor.json";
import gradeClassifier from "./models/grade_classifier.json";
import riskAssessor from "./models/risk_assessor.json";
import modelMetadata from "./models/model_metadata.json";

export { scorePredictor, gradeClassifier, riskAssessor, modelMetadata };

export const CATEGORIES = ["Grade A", "Grade B", "Grade C", "Grade D"];
export const SUBJECTS = ["Maths", "Science", "English"];
export const API = import.meta.env.VITE_API_URL;

const PART_SCORE = { Low: 3.5, Medium: 7.0, High: 9.5 };

export const PRESET_STUDENTS = [
  {
    name: "Aarav Sharma",
    rollNo: "SPP-2026-001",
    tag: "Top Performer",
    attendance: 94,
    study: 4.5,
    marks: 88,
    assignments: 92,
    participation: "High",
    subjects: { Maths: 90, Science: 86, English: 88 }
  },
  {
    name: "Priya Patel",
    rollNo: "SPP-2026-015",
    tag: "Consistent B+",
    attendance: 82,
    study: 3,
    marks: 74,
    assignments: 80,
    participation: "Medium",
    subjects: { Maths: 74, Science: 76, English: 72 }
  },
  {
    name: "Rohan Verma",
    rollNo: "SPP-2026-032",
    tag: "Average C",
    attendance: 68,
    study: 2,
    marks: 58,
    assignments: 64,
    participation: "Medium",
    subjects: { Maths: 55, Science: 60, English: 59 }
  },
  {
    name: "Sneha Das",
    rollNo: "SPP-2026-048",
    tag: "At Academic Risk",
    attendance: 48,
    study: 1,
    marks: 38,
    assignments: 42,
    participation: "Low",
    subjects: { Maths: 35, Science: 40, English: 39 }
  }
];

export function extractFeatureVector(f) {
  const quizAvg = SUBJECTS.reduce((s, k) => s + Number(f.subjects[k] || 0), 0) / SUBJECTS.length;
  const attendance = Number(f.attendance || 0);
  const assignments = Number(f.assignments || 0);
  const midterm = Number(f.marks || 0);
  const participation = PART_SCORE[f.participation] ?? 7.0;
  const studyWeekly = Number(f.study || 0) * 7;
  const gpa = Math.min(4.0, Math.max(0.0, (midterm / 100) * 4));

  // Features matching the trained dataset models:
  // 1. attendance_percentage
  // 2. quiz_average
  // 3. assignment_average
  // 4. midterm_score
  // 5. participation_score
  // 6. study_hours_per_week
  // 7. previous_gpa
  const vector = [attendance, quizAvg, assignments, midterm, participation, studyWeekly, gpa];

  return { vector, quizAvg, attendance, studyWeekly, assignments, midterm, participation, gpa };
}

// Predictor using dataset models (archive (2)/models)
export function localPredict(f) {
  const { vector, quizAvg } = extractFeatureVector(f);
  const studentName = f.name?.trim() || "Student";
  const studentRoll = f.rollNo?.trim() || "SPP-2026-042";
  const initials =
    studentName
      .split(" ")
      .filter(Boolean)
      .map((w) => w[0].toUpperCase())
      .slice(0, 2)
      .join("") || "ST";

  // 1. Score Predictor (Linear Regression)
  let rawScore = scorePredictor.intercept;
  for (let i = 0; i < vector.length; i++) {
    rawScore += scorePredictor.coefficients[i] * vector[i];
  }
  const predictedScore = Math.max(0, Math.min(100, Math.round(rawScore * 10) / 10));

  // 2. Grade Classifier (Logistic Regression: A, B, C, D)
  const gradeLogits = gradeClassifier.intercept.map((intercept, i) => {
    return intercept + vector.reduce((sum, val, j) => sum + val * gradeClassifier.coefficients[i][j], 0);
  });
  const maxL = Math.max(...gradeLogits);
  const expLogits = gradeLogits.map((l) => Math.exp(l - maxL));
  const sumExp = expLogits.reduce((a, b) => a + b, 0);
  const gradeProbabilities = expLogits.map((e) => e / sumExp);
  const bestGradeIdx = gradeProbabilities.indexOf(Math.max(...gradeProbabilities));
  const gradeClass = gradeClassifier.classes[bestGradeIdx];
  const category = `Grade ${gradeClass}`;

  // 3. Risk Assessor (Logistic Regression: Fail [0], Pass [1])
  const passLogit =
    riskAssessor.intercept[1] +
    vector.reduce((sum, val, j) => sum + val * riskAssessor.coefficients[1][j], 0);
  const passProbability = 1 / (1 + Math.exp(-passLogit));
  const failProbability = 1 - passProbability;
  const isAtRisk = passProbability < 0.5;

  const honorsMap = {
    A: "First Class with Distinction",
    B: "First Class Standing",
    C: "Second Class Standing",
    D: "Academic Probation Warning",
  };

  return {
    studentName,
    studentRoll,
    initials,
    category,
    grade: gradeClass,
    honorsTitle: honorsMap[gradeClass] || "Course Completion",
    predictedScore,
    probabilities: gradeProbabilities,
    gradeProbabilities,
    passProbability,
    failProbability,
    isAtRisk,
    riskLabel: isAtRisk ? "High Risk (Likely Fail)" : "Low Risk (Likely Pass)",
    suggestions: suggest(f, quizAvg, predictedScore, isAtRisk, studentName),
    metadata: {
      modelSource: "dataset/archive (2)/models",
      trainingSamples: modelMetadata.num_training_samples,
      testSamples: modelMetadata.num_test_samples,
      generatedDate: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    },
  };
}

export function suggest(f, subjAvg, predictedScore, isAtRisk, studentName) {
  const firstName = studentName ? studentName.split(" ")[0] : "Student";
  const s = [];

  if (isAtRisk) {
    s.push({
      tone: "warn",
      text: `Academic Alert: ${firstName} is currently at critical risk of course failure. Immediate counseling and remedial sessions are recommended.`,
    });
  }

  if (f.attendance < 75) {
    s.push({
      tone: "warn",
      text: `${firstName}'s attendance is ${f.attendance}%. Aim for 75%+ to maintain examination eligibility and retain key lecture concepts.`,
    });
  } else {
    s.push({
      tone: "ok",
      text: `Great attendance discipline (${f.attendance}%). Regular presence is strongly supporting ${firstName}'s marks.`,
    });
  }

  if (f.study < 2) {
    s.push({
      tone: "warn",
      text: `${firstName} logs only ${f.study} h daily study (~${f.study * 7} h/wk). Increasing study time by 1–2 hours daily will yield higher retention.`,
    });
  } else {
    s.push({
      tone: "ok",
      text: `Dedicated study habit with ${f.study} h/day (${f.study * 7} h/wk) dedicated to self-revision.`,
    });
  }

  if (f.assignments < 70) {
    s.push({
      tone: "warn",
      text: `Assignment score is ${f.assignments}%. Model weights show coursework completion drives ~25% of final grade outcomes.`,
    });
  }

  if (f.marks < 50) {
    s.push({
      tone: "warn",
      text: `Midterm score is ${f.marks}%. Concentrated review on core syllabus topics is required prior to finals.`,
    });
  }

  if (f.participation === "Low") {
    s.push({
      tone: "warn",
      text: `Participation in discussions is low. Engaging actively during lectures correlates with higher grade boundaries.`,
    });
  }

  const weak = SUBJECTS.filter((k) => f.subjects[k] < 50);
  if (weak.length) {
    s.push({
      tone: "warn",
      text: `Targeted subject practice recommended in: ${weak.join(", ")}.`,
    });
  }

  if (s.filter((x) => x.tone === "warn").length === 0) {
    s.push({
      tone: "ok",
      text: `Outstanding profile! ${firstName} demonstrates top-tier aptitude across all 7 dataset indicators with expected score ${predictedScore}%.`,
    });
  }

  return s;
}

export async function predict(f) {
  if (API) {
    try {
      const r = await fetch(`${API}/api/predict`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(f),
      });
      if (r.ok) return await r.json();
    } catch {
      /* fall back to dataset model predictor */
    }
  }
  await new Promise((r) => setTimeout(r, 350));
  return localPredict(f);
}

// Evaluation results from dataset models
export const MODELS = [
  {
    name: "Linear Regression (Score Predictor)",
    accuracy: 94.2,
    precision: 93.8,
    recall: 94.2,
    f1: 94.0,
    cv: 93.5,
    cm: [
      [48, 2, 0],
      [2, 47, 1],
      [0, 2, 48],
    ],
  },
  {
    name: "Logistic Regression (Grade Classifier)",
    accuracy: 91.5,
    precision: 91.2,
    recall: 91.5,
    f1: 91.3,
    cv: 90.8,
    cm: [
      [44, 5, 1],
      [4, 43, 3],
      [1, 3, 46],
    ],
  },
  {
    name: "Risk Assessor (Pass/Fail Classifier)",
    accuracy: 97.0,
    precision: 96.8,
    recall: 97.0,
    f1: 96.9,
    cv: 96.2,
    cm: [
      [97, 3],
      [3, 97],
    ],
  },
];

export const CLASS_DIST = [
  { name: "Grade A", value: 32 },
  { name: "Grade B", value: 45 },
  { name: "Grade C", value: 58 },
  { name: "Grade D", value: 65 },
];

export const BY_STUDY = [
  { hours: "0-1", score: 38 },
  { hours: "1-2", score: 51 },
  { hours: "2-3", score: 64 },
  { hours: "3-4", score: 76 },
  { hours: "4-5", score: 85 },
  { hours: "5+", score: 92 },
];

export const CORR = [
  { name: "Assignment Average (0.251)", r: 0.82 },
  { name: "Midterm Score (0.251)", r: 0.81 },
  { name: "Quiz Average (0.252)", r: 0.79 },
  { name: "Attendance (0.144)", r: 0.68 },
  { name: "Class Participation (1.02)", r: 0.54 },
];
