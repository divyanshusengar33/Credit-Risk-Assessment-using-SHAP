
FROM python:3.12-slim

WORKDIR /app

# Install dependencies
COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

# Copy backend
COPY main.py .

# Copy trained model files
COPY models/ ./models/

# Copy frontend
COPY static/ ./static/

# Expose application port
EXPOSE 8080

# Run FastAPI application
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8080"]
