
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

from prediction import predict_next_month

# Create FastAPI application
app = FastAPI(
    title="Expense Manager Prediction API",
    description="Machine Learning Based Expense Prediction",
    version="1.0.0"
)

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3001"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Expense data model
class Expense(BaseModel):
    date: str
    amount: float


# Prediction request model
class PredictionRequest(BaseModel):
    expenses: List[Expense]


# Home API
@app.get("/")
def home():
    return {
        "success": True,
        "message": "Expense Prediction API is running successfully"
    }


# Health check API
@app.get("/health")
def health_check():
    return {
        "success": True,
        "status": "Backend is running"
    }


# Expense prediction API
@app.post("/predict")
def predict(request: PredictionRequest):

    try:
        # Check expense records
        if not request.expenses:
            raise HTTPException(
                status_code=400,
                detail="No expense records provided."
            )

        # Convert Pydantic objects into dictionaries
        expenses = [
            expense.model_dump()
            for expense in request.expenses
        ]

        # Run Machine Learning prediction
        result = predict_next_month(expenses)

        return {
            "success": True,
            "prediction": result
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        )

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=str(error)
        )
