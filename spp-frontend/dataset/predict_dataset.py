"""
Dataset Predictor Script
Fetches trained models from the dataset folder and predicts results.
"""

import json
import math
import os

MODELS_DIR = os.path.join(os.path.dirname(__file__), "archive (2)", "models")

def load_models():
    with open(os.path.join(MODELS_DIR, "score_predictor.json"), "r") as f:
        score_model = json.load(f)
    with open(os.path.join(MODELS_DIR, "grade_classifier.json"), "r") as f:
        grade_model = json.load(f)
    with open(os.path.join(MODELS_DIR, "risk_assessor.json"), "r") as f:
        risk_model = json.load(f)
    with open(os.path.join(MODELS_DIR, "model_metadata.json"), "r") as f:
        metadata = json.load(f)
    return score_model, grade_model, risk_model, metadata

def predict_student(student_data, score_model, grade_model, risk_model):
    features = [
        student_data["attendance_percentage"],
        student_data["quiz_average"],
        student_data["assignment_average"],
        student_data["midterm_score"],
        student_data["participation_score"],
        student_data["study_hours_per_week"],
        student_data["previous_gpa"]
    ]

    # 1. Linear Regression - Predicted Score
    score = score_model["intercept"]
    for i, coef in enumerate(score_model["coefficients"]):
        score += coef * features[i]
    predicted_score = max(0.0, min(100.0, round(score, 1)))

    # 2. Logistic Regression - Grade Classification
    logits = []
    for i, intercept in enumerate(grade_model["intercept"]):
        l = intercept
        for j, coef in enumerate(grade_model["coefficients"][i]):
            l += coef * features[j]
        logits.append(l)

    max_l = max(logits)
    exp_logits = [math.exp(l - max_l) for l in logits]
    sum_exp = sum(exp_logits)
    probs = [e / sum_exp for e in exp_logits]
    best_idx = probs.index(max(probs))
    predicted_grade = grade_model["classes"][best_idx]

    # 3. Logistic Regression - Risk Assessment (Pass / Fail)
    pass_logit = risk_model["intercept"][1]
    for j, coef in enumerate(risk_model["coefficients"][1]):
        pass_logit += coef * features[j]
    pass_prob = 1.0 / (1.0 + math.exp(-pass_logit))
    risk_status = "Pass" if pass_prob >= 0.5 else "Fail (At Risk)"

    return {
        "predicted_score": predicted_score,
        "predicted_grade": predicted_grade,
        "grade_probabilities": {grade_model["classes"][i]: round(probs[i] * 100, 1) for i in range(len(probs))},
        "risk_status": risk_status,
        "pass_probability": round(pass_prob * 100, 1)
    }

if __name__ == "__main__":
    score_model, grade_model, risk_model, metadata = load_models()
    print("=" * 70)
    print("AI Student Performance Predictor - Dataset Inference Engine")
    print("=" * 70)
    print(f"Loaded Models from: {MODELS_DIR}")
    print(f"Training Samples: {metadata['num_training_samples']} | Test Samples: {metadata['num_test_samples']}")
    print(f"Features: {', '.join(metadata['feature_columns'])}")
    print("=" * 70)

    # Sample dataset records
    dataset_records = [
        {
            "student_id": "STU_1001",
            "name": "Aarav Sharma",
            "attendance_percentage": 94,
            "quiz_average": 88,
            "assignment_average": 92,
            "midterm_score": 88,
            "participation_score": 9.5,
            "study_hours_per_week": 28,
            "previous_gpa": 3.8
        },
        {
            "student_id": "STU_1002",
            "name": "Priya Patel",
            "attendance_percentage": 82,
            "quiz_average": 74,
            "assignment_average": 80,
            "midterm_score": 74,
            "participation_score": 7.0,
            "study_hours_per_week": 21,
            "previous_gpa": 3.1
        },
        {
            "student_id": "STU_1003",
            "name": "Rohan Verma",
            "attendance_percentage": 68,
            "quiz_average": 58,
            "assignment_average": 64,
            "midterm_score": 58,
            "participation_score": 6.5,
            "study_hours_per_week": 14,
            "previous_gpa": 2.4
        },
        {
            "student_id": "STU_1004",
            "name": "Sneha Das",
            "attendance_percentage": 48,
            "quiz_average": 38,
            "assignment_average": 42,
            "midterm_score": 38,
            "participation_score": 3.5,
            "study_hours_per_week": 7,
            "previous_gpa": 1.6
        },
        {
            "student_id": "STU_1005",
            "name": "Kunal Sen",
            "attendance_percentage": 76,
            "quiz_average": 70,
            "assignment_average": 68,
            "midterm_score": 65,
            "participation_score": 7.0,
            "study_hours_per_week": 18,
            "previous_gpa": 2.8
        }
    ]

    print("\nPredicting results for dataset students:")
    print("-" * 70)
    for s in dataset_records:
        res = predict_student(s, score_model, grade_model, risk_model)
        print(f"Student: {s['name']} ({s['student_id']})")
        print(f"  Inputs: Attendance={s['attendance_percentage']}%, Quiz={s['quiz_average']}%, Assignments={s['assignment_average']}%, Midterm={s['midterm_score']}%, Study={s['study_hours_per_week']}h/wk, GPA={s['previous_gpa']}")
        print(f"  -> Predicted Score: {res['predicted_score']}/100")
        print(f"  -> Predicted Grade: Grade {res['predicted_grade']} (A: {res['grade_probabilities']['A']}%, B: {res['grade_probabilities']['B']}%, C: {res['grade_probabilities']['C']}%, D: {res['grade_probabilities']['D']}%)")
        print(f"  -> Risk Assessment: {res['risk_status']} (Pass Prob: {res['pass_probability']}%)")
        print("-" * 70)
