
from pathlib import Path
from contextlib import asynccontextmanager

import joblib
import pandas as pd

from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.staticfiles import StaticFiles


# Project directory
BASE_DIR = Path(__file__).resolve().parent

# Model storage
MODEL_PATH = BASE_DIR / "models" / "credit_risk_model.pkl"
THRESHOLD_PATH = BASE_DIR / "models" / "best_threshold.pkl"

ml_model = {}


# Load ML model during application startup
@asynccontextmanager
async def lifespan(app: FastAPI):

    ml_model["model"] = joblib.load(MODEL_PATH)
    ml_model["threshold"] = joblib.load(THRESHOLD_PATH)

    yield

    ml_model.clear()


app = FastAPI(
    title="Credit Risk Assessment API",
    description="ML-powered Credit Risk Prediction",
    version="1.0.0",
    lifespan=lifespan
)


# Input validation
class LoanApplication(BaseModel):

    person_age: int
    person_income: float
    person_home_ownership: str
    person_emp_length: float
    loan_intent: str
    loan_grade: str
    loan_amnt: float
    loan_int_rate: float
    loan_percent_income: float
    cb_person_default_on_file: str
    cb_person_cred_hist_length: int


# Health check
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "message": "Credit Risk API is running"
    }


# Prediction endpoint
@app.post("/predict")
def predict(data: LoanApplication):

    input_df = pd.DataFrame([data.dict()])

    probability = ml_model["model"].predict_proba(
        input_df
    )[:, 1][0]

    threshold = ml_model["threshold"]

    prediction = int(probability >= threshold)

    return {
        "default_probability": float(probability),
        "default_prediction": prediction,
        "threshold": float(threshold),
        "Result": "High Risk" if prediction == 1 else "Low Risk"
    }


# Serve frontend
app.mount(
    "/",
    StaticFiles(
        directory=str(BASE_DIR / "static"),
        html=True
    ),
    name="static"
)
