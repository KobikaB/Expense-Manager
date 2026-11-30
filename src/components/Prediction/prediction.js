import React, { Component } from "react";
import { Line } from "react-chartjs-2";

import "./prediction.css";

class PredictionPage extends Component {
    constructor(props) {
        super(props);

        this.state = {
            prediction: null,
            loading: false,
            error: ""
        };
    }

    getExpenseData = () => {
        const expenses = this.props.expenses;

        if (!expenses) return [];

        return Object.values(expenses)
            .filter(item => item && item.date)
            .map(item => ({
                date: item.date,
                amount: Number(item.expense)
            }))
            .filter(item =>
                Number.isFinite(item.amount) &&
                item.amount >= 0
            );
    };

    getPrediction = async () => {
        const expenses = this.getExpenseData();

        if (expenses.length === 0) {
            this.setState({
                error: "You have no expenses yet. Add some expenses, then generate a forecast."
            });
            return;
        }

        this.setState({
            loading: true,
            error: "",
            prediction: null
        });

        try {
            const response = await fetch(
                "http://127.0.0.1:8000/predict",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        expenses: expenses
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "The forecast could not be generated."
                );
            }

            this.setState({
                prediction: data.prediction,
                loading: false
            });

        } catch (error) {
            const isNetworkError =
                !error.message || error.message === "Failed to fetch";

            this.setState({
                error: isNetworkError
                    ? "Couldn't reach the prediction server. Make sure it is running on port 8000, then try again."
                    : error.message,
                loading: false
            });
        }
    };

    render() {
        const {
            prediction,
            loading,
            error
        } = this.state;

        const { settings } = this.props;

        const currency =
            settings && settings.currency
                ? settings.currency
                : "GBP";

        const formatMoney = amount => {
            const currencyCodes = {
                "Indian Rupees": "INR",
                "British Pounds": "GBP",
                "US Dollars": "USD",
                "Euros": "EUR"
            };

            const code = currencyCodes[currency] || currency;

            try {
                return new Intl.NumberFormat("en-GB", {
                    style: "currency",
                    currency: code
                }).format(amount);
            } catch (err) {
                return Number(amount).toFixed(2);
            }
        };

        const mutedText = "#8b98b0";
        const gridColor = "rgba(255, 255, 255, 0.08)";

        const chartData = prediction ? {
            labels: prediction.history.map(
                item => item.month
            ),
            datasets: [
                {
                    label: "Actual spending",
                    data: prediction.history.map(
                        item => item.actual
                    ),
                    borderColor: "#60a5fa",
                    backgroundColor: "rgba(96, 165, 250, 0.12)",
                    pointBackgroundColor: "#60a5fa",
                    pointBorderColor: "#0b1630",
                    pointBorderWidth: 2,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    borderWidth: 2,
                    lineTension: 0.25,
                    fill: true
                }
            ]
        } : null;

        // Chart.js 2 compatible options (dark theme)
        const chartOptions = {
            responsive: true,
            maintainAspectRatio: false,

            legend: {
                display: true,
                position: "top",
                labels: {
                    fontColor: mutedText,
                    boxWidth: 12
                }
            },

            tooltips: {
                enabled: true,
                callbacks: {
                    label: (tooltipItem, data) =>
                        formatMoney(tooltipItem.yLabel)
                }
            },

            scales: {
                xAxes: [
                    {
                        gridLines: {
                            display: false
                        },
                        ticks: {
                            fontColor: mutedText
                        }
                    }
                ],
                yAxes: [
                    {
                        gridLines: {
                            color: gridColor,
                            zeroLineColor: gridColor
                        },
                        ticks: {
                            beginAtZero: true,
                            fontColor: mutedText,
                            callback: value => formatMoney(value)
                        }
                    }
                ]
            }
        };

        return (
            <div className="container-fluid prediction-container">

                {/* Header */}

                <div className="prediction-header">
                    <div>
                        <h2 className="prediction-title">
                            Expense forecast
                        </h2>

                        <p className="prediction-subtitle">
                            See what you're likely to spend next month,
                            based on your past transactions.
                        </p>
                    </div>

                    <div className="prediction-icon" aria-hidden="true">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M3 3v18h18" />
                            <path d="M7 15l4-4 3 3 5-6" />
                        </svg>
                    </div>
                </div>

                {/* Action */}

                <div className="prediction-action">
                    <div className="prediction-action-text">
                        <h3 className="prediction-action-title">
                            Next month's forecast
                        </h3>

                        <p className="prediction-hint">
                            A machine learning model estimates your
                            total spending from your monthly history.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="prediction-button"
                        onClick={this.getPrediction}
                        disabled={loading}
                    >
                        {loading
                            ? "Calculating..."
                            : "Generate forecast"}
                    </button>
                </div>

                {/* Error */}

                {error && (
                    <div className="alert alert-danger prediction-error">
                        {error}
                    </div>
                )}

                {/* Loading */}

                {loading && (
                    <div className="prediction-loading">
                        <div className="prediction-spinner"></div>
                        <p>Reading your expense history...</p>
                    </div>
                )}

                {/* Empty state */}

                {!prediction && !error && !loading && (
                    <div className="prediction-empty">
                        Your forecast will appear here.
                    </div>
                )}

                {/* Results */}

                {prediction && (
                    <div className="prediction-results">

                        <div className="prediction-summary">

                            <div className="prediction-card">
                                <div className="prediction-card-label">
                                    Forecast spending
                                </div>

                                <div className="prediction-card-value">
                                    {formatMoney(
                                        prediction.predicted_expense
                                    )}
                                </div>

                                <div className="prediction-card-note">
                                    {prediction.next_month}
                                </div>
                            </div>

                            <div className="prediction-card">
                                <div className="prediction-card-label">
                                    Monthly average
                                </div>

                                <div className="prediction-card-value">
                                    {formatMoney(
                                        prediction.average_monthly_expense
                                    )}
                                </div>

                                <div className="prediction-card-note">
                                    Across {prediction.historical_months} months of history
                                </div>
                            </div>

                        </div>

                        <div className="prediction-chart">

                            <div className="prediction-section-heading">
                                <h4>Monthly spending</h4>

                                <p>
                                    Total spent in each month
                                </p>
                            </div>

                            <div className="prediction-chart-wrapper">
                                <Line
                                    data={chartData}
                                    options={chartOptions}
                                />
                            </div>

                        </div>

                        <div className="prediction-details">

                            <h4>Forecast details</h4>

                            <div className="prediction-detail-row">
                                <span>Model</span>
                                <strong>
                                    {prediction.model}
                                </strong>
                            </div>

                            <div className="prediction-detail-row">
                                <span>Months of history</span>
                                <strong>
                                    {prediction.historical_months}
                                </strong>
                            </div>

                            <div className="prediction-detail-row">
                                <span>Forecast month</span>
                                <strong>
                                    {prediction.next_month}
                                </strong>
                            </div>

                        </div>

                    </div>
                )}

            </div>
        );
    }
}

export default PredictionPage;