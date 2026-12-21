
from pathlib import Path
from contextlib import asynccontextmanager

import joblib
import pandas as pd

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel


# Project paths
BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "credit_risk_model.pkl"
THRESHOLD_PATH = BASE_DIR / "models" / "best_threshold.pkl"
STATIC_DIR = BASE_DIR / "static"

ml_model = {}


# Load saved model when application starts
@asynccontextmanager
async def lifespan(app: FastAPI):
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model not found: {MODEL_PATH}")

    if not THRESHOLD_PATH.exists():
        raise FileNotFoundError(f"Threshold not found: {THRESHOLD_PATH}")

    ml_model["model"] = joblib.load(MODEL_PATH)
    ml_model["threshold"] = float(joblib.load(THRESHOLD_PATH))

    yield

    ml_model.clear()


app = FastAPI(
    title="Credit Risk Assessment API",
    description="Credit default prediction using XGBoost",
    version="1.0.0",
    lifespan=lifespan
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Input data validation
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


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "model_loaded": "model" in ml_model
    }


# Credit risk prediction endpoint
@app.post("/predict")
def predict(data: LoanApplication):

    if "model" not in ml_model:
        raise HTTPException(
            status_code=503,
            detail="Model is not loaded"
        )

    try:
        input_df = pd.DataFrame([data.model_dump()])

        probability = float(
            ml_model["model"].predict_proba(input_df)[0, 1]
        )

        threshold = ml_model["threshold"]

        prediction = int(probability >= threshold)

        return {
            "default_probability": probability,
            "default_prediction": prediction,
            "threshold": threshold,
            "Result": "High Risk" if prediction == 1 else "Low Risk"
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Prediction failed: {str(error)}"
        )


# Serve frontend files
app.mount(
    "/",
    StaticFiles(directory=str(STATIC_DIR), html=True),
    name="static"
)
