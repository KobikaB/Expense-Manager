
import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression


def predict_next_month(expenses):
    """
    expenses format:
    [
        {"date": "2026-01-10", "amount": 120},
        {"date": "2026-01-20", "amount": 80}
    ]
    """

    df = pd.DataFrame(expenses)

    if df.empty or not {"date", "amount"}.issubset(df.columns):
        raise ValueError("Expenses must contain date and amount.")

    df["date"] = pd.to_datetime(df["date"], errors="coerce")
    df["amount"] = pd.to_numeric(df["amount"], errors="coerce")

    df = df.dropna(subset=["date", "amount"])
    df = df[df["amount"] >= 0]

    if df.empty:
        raise ValueError("No valid expense records found.")

    # Calculate total spending for each month
    df["month"] = df["date"].dt.to_period("M")

    monthly = (
        df.groupby("month")["amount"]
        .sum()
        .sort_index()
    )

    # Fill missing months with zero
    all_months = pd.period_range(
        monthly.index.min(),
        monthly.index.max(),
        freq="M"
    )

    monthly = monthly.reindex(all_months, fill_value=0)

    if len(monthly) < 3:
        raise ValueError(
            "At least 3 months of expense history is required."
        )

    # Prepare machine learning data
    X = np.arange(len(monthly)).reshape(-1, 1)
    y = monthly.values

    # Train Linear Regression model
    model = LinearRegression()
    model.fit(X, y)

    # Predict next month
    next_month_index = np.array([[len(monthly)]])
    prediction = model.predict(next_month_index)[0]

    prediction = max(0, float(prediction))

    # Historical average
    average = float(monthly.mean())

    # Month-by-month actual values
    history = [
        {
            "month": str(month),
            "actual": round(float(amount), 2)
        }
        for month, amount in monthly.items()
    ]

    return {
        "predicted_expense": round(prediction, 2),
        "average_monthly_expense": round(average, 2),
        "next_month": str(monthly.index[-1] + 1),
        "history": history,
        "historical_months": len(monthly),
        "model": "Linear Regression"
    }
