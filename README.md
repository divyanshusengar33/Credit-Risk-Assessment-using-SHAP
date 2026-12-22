# Credit Risk Assessment Using SHAP

An end-to-end Machine Learning application that predicts the probability of loan default and classifies applicants into **Low Risk** or **High Risk** categories. The project combines predictive modelling with SHAP-based explainability to make credit-risk predictions easier to understand.

## Overview

Credit risk assessment helps financial institutions evaluate the likelihood that a borrower may fail to repay a loan.

This project uses applicant and loan-related information to estimate default probability. A trained machine learning model generates predictions, while a threshold-based classification system determines the final risk category.

The project also explores **SHAP (SHapley Additive exPlanations)** to understand how different input features influence model predictions.

## Key Features

- **Credit Default Prediction:** Predicts the probability of loan default using a trained ML model.
- **Risk Classification:** Classifies applicants as High Risk or Low Risk using an optimized decision threshold.
- **SHAP Explainability:** Uses SHAP to interpret model predictions and understand feature contributions.
- **Interactive Web Interface:** Allows users to enter loan applicant information through a web application.
- **REST API:** Provides predictions through a FastAPI endpoint.
- **Input Validation:** Uses Pydantic models to validate incoming application data.
- **Dockerized Application:** Packages the application and its dependencies into a Docker container.

## Tech Stack

| Category | Technologies |
|---|---|
| Programming Language | Python |
| Machine Learning | Scikit-learn, XGBoost |
| Explainable AI | SHAP |
| Data Processing | Pandas, NumPy |
| Backend | FastAPI |
| Data Validation | Pydantic |
| Model Serialization | Joblib |
| Frontend | HTML, CSS, JavaScript |
| Server | Uvicorn |
| Containerization | Docker |

## Project Structure

```text
Credit-Risk-Assessment-using-SHAP/
│
├── data/
│   └── credit_risk_dataset.csv
│
├── models/
│   ├── best_threshold.pkl
│   └── credit_risk_model.pkl
│
├── notebooks/
│   └── Credit_Risk.ipynb
│
├── static/
│   ├── index.html
│   ├── script.js
│   └── style.css
│
├── main.py
├── requirements.txt
├── Dockerfile
├── .dockerignore
├── .gitignore
├── README.md
├── render.yaml
└── runtime.txt
```

## Input Features

| Feature | Description |
|---|---|
| person_age | Applicant's age |
| person_income | Annual income |
| person_home_ownership | Home ownership status |
| person_emp_length | Employment length |
| loan_intent | Purpose of the loan |
| loan_grade | Loan grade |
| loan_amnt | Loan amount |
| loan_int_rate | Loan interest rate |
| loan_percent_income | Loan amount as a percentage of income |
| cb_person_default_on_file | Previous default history |
| cb_person_cred_hist_length | Credit history length |

## How It Works

1. The user enters applicant and loan information through the web interface.
2. The frontend sends the information to the FastAPI backend.
3. Pydantic validates the incoming data.
4. The trained machine learning model generates a default probability.
5. The probability is compared with the saved classification threshold.
6. The application returns the predicted risk category and probability.
7. SHAP analysis in the machine learning workflow helps interpret feature contributions.

## Prediction API

**Endpoint**

```http
POST /predict
```

**Example Request**

```json
{
  "person_age": 25,
  "person_income": 60000,
  "person_home_ownership": "RENT",
  "person_emp_length": 3.0,
  "loan_intent": "EDUCATION",
  "loan_grade": "B",
  "loan_amnt": 10000,
  "loan_int_rate": 11.5,
  "loan_percent_income": 0.17,
  "cb_person_default_on_file": "N",
  "cb_person_cred_hist_length": 4
}
```

Use categorical values supported by the model's training data.

**Example Response**

```json
{
  "default_probability": 0.18,
  "default_prediction": 0,
  "threshold": 0.35,
  "Result": "Low Risk"
}
```

*The response values above are illustrative, not a verified prediction.*

## Run Locally

### 1. Clone the repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
cd Credit-Risk-Assessment-using-SHAP
```

### 2. Create a virtual environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.venv\Scripts\activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the application

```bash
uvicorn main:app --reload
```

Open the application:

- Web interface: `http://localhost:8000`
- API documentation: `http://localhost:8000/docs`

## Run Using Docker

### 1. Build the Docker image

```bash
docker build -t credit-risk-assessment .
```

### 2. Run the container

```bash
docker run -d -p 8080:8080 --name credit-risk-app credit-risk-assessment
```

### 3. Access the application

`http://localhost:8080`

### 4. Check running containers

```bash
docker ps
```

### 5. View application logs

```bash
docker logs credit-risk-app
```

### 6. Stop the container

```bash
docker stop credit-risk-app
```

## Model Explainability

SHAP (SHapley Additive exPlanations) is an explainable AI technique based on Shapley values from cooperative game theory.

It helps explain how individual features contribute to a machine learning model's predictions.

SHAP can help answer questions such as:

- Which features have the greatest influence on credit-risk predictions?
- How does applicant income affect a prediction?
- How do loan amount and interest rate influence model output?
- Which features increase or decrease predicted default risk?

## Future Improvements

- Add SHAP-based explanations directly to the prediction interface.
- Improve model evaluation and threshold optimization.
- Add prediction history and downloadable reports.
- Implement automated model monitoring.
- Add authentication and user management.

## Disclaimer

This project is developed for educational and demonstration purposes. Its predictions should not be treated as professional financial advice or used as the sole basis for real-world lending decisions.

## Author

**Divyanshu Sengar**

- GitHub: [Your GitHub Profile](https://github.com/)
- LinkedIn: [Your LinkedIn Profile](https://www.linkedin.com/)

---

If you find this project useful, consider giving the repository a ⭐.
