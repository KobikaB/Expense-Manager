
import React, { Component } from "react";
import { BrowserRouter as Router, Switch, Route } from "react-router-dom";
import { firebase } from "../firebase/index";
import { defaults } from "react-chartjs-2";
import Trianglify from "trianglify";

import "font-awesome/css/font-awesome.min.css";
import "bootstrap/dist/css/bootstrap.min.css";
import "../assets/css/index.css";
import "../assets/css/signin.css";

import Navigation from "./Navigation/index";
import SignUpPage from "./signUp/index";
import SignInPage from "./signIn/index";
import ShopPage from "./Shop/index";
import PasswordForgetPage from "./forgotPassword/index";
import HomePage from "./Home/index";
import UpdatePassword from "./Settings/UpdatePassword";
import MonthViewPage from "./MonthView/index";
import DailyViewPage from "./DailyView/index";
import FilterViewPage from "./FilterView/index";
import UserVerification from "./UserVerification/index";
import StatisticsPage from "./Statistics/index";
import LoanPage from "./Loan/index";
import SettingsPage from "./Settings/index";
import SavingsPage from "./Savings/index";
import ErrorPage from "./Error/index";

// NEW: Prediction page
import PredictionPage from "./Prediction/prediction";

import * as routes from "../constants/routes";
import * as db from "../firebase/db";
import * as utils from "./Util";
import * as analytics from "./../analytics/analytics";

class App extends Component {
    constructor(props) {
        super(props);

        this.state = {
            authUser: null,
            users: null,
            expenses: null,
            loans: null,
            defaultCategoriesNames: null,
            defaultCategoriesColors: null,
            settings: null,
            savings: null
        };
    }

    componentDidMount() {
        document.title = "Expense Manager";

        analytics.initGA();
        analytics.logPageView();

        firebase.auth.onAuthStateChanged(authUser => {
            this.setState({ authUser: authUser || null });

            if (authUser) {
                db.onceGetUsers().then(snapshot => {
                    this.setState({
                        users: snapshot.val()
                    });
                });

                // Get user settings
                firebase.db.ref(`settings/${authUser.uid}`).on("value", data => {
                    const defaultCategories = {
                        "Food": "",
                        "Automobile": "",
                        "Entertainment": "",
                        "Clothing": "",
                        "Healthcare": "",
                        "Travel": "",
                        "Shopping": "",
                        "Personal Care": "",
                        "Investment": "",
                        "Gifts & Donations": "",
                        "Bills & Utilities": "",
                        "Others": ""
                    };

                    if (data.val() !== null) {
                        this.setState({
                            settings: data.val()
                        });

                        if (!data.val().editedCategories) {
                            db.doCreateSettingsForUser(
                                authUser.uid,
                                data.val().font,
                                data.val().mode,
                                data.val().currency,
                                data.val().travelMode,
                                data.val().fromCurrency,
                                data.val().monthLimit,
                                defaultCategories
                            );
                        }

                        defaults.global.defaultFontFamily =
                            data.val().font || "sans-serif";

                    } else {
                        db.doCreateSettingsForUser(
                            authUser.uid,
                            "sans-serif",
                            "night",
                            "Indian Rupees",
                            "off",
                            "Indian Rupees",
                            15000,
                            defaultCategories
                        );
                    }
                });

                // Get user expenses
                firebase.db.ref(`expenseTable/${authUser.uid}`).on("value", data => {
                    if (data.val() !== null) {
                        this.setState({
                            expenses: data.val()
                        });
                    } else {
                        firebase.db.ref("expenses").on("value", oldData => {
                            if (oldData.val() !== null) {
                                const eachExpense = utils.eachExpense(oldData.val());

                                const thisUsersExpenses =
                                    utils.currentUsersExpenses(eachExpense, authUser);

                                thisUsersExpenses.forEach(elem => {
                                    db.doCreateExpenseTable(
                                        elem.value.uid,
                                        elem.value.date,
                                        elem.value.expense,
                                        elem.value.category,
                                        elem.value.comments,
                                        elem.value.day,
                                        elem.key
                                    );
                                });

                                thisUsersExpenses.forEach(elem => {
                                    firebase.db.ref(`expenses/${elem.key}`).remove();
                                });
                            }
                        });
                    }
                });

                // Get savings
                firebase.db.ref(`savingsTable/${authUser.uid}`).on("value", data => {
                    this.setState({
                        savings: data.val()
                    });
                });

                // Get default categories
                firebase.db.ref("defaultCategories").on("value", data => {
                    if (data.val() !== null) {
                        this.setState({
                            defaultCategoriesNames: Object.keys(data.val()),
                            defaultCategoriesColors: Object.values(data.val())
                        });
                    }
                });

                // Get loans
                firebase.db.ref(`loanTable/${authUser.uid}`).on("value", data => {
                    this.setState({
                        loans: data.val()
                    });
                });

                // Listen for removed expenses
                const expensesRef =
                    firebase.db.ref(`expenseTable/${authUser.uid}`);

                expensesRef.on("child_removed", () => {
                    expensesRef.once("value", data => {
                        this.setState({
                            expenses: data.val()
                        });
                    });
                });

                // Listen for removed loans
                const loansRef =
                    firebase.db.ref(`loanTable/${authUser.uid}`);

                loansRef.on("child_removed", () => {
                    loansRef.once("value", data => {
                        this.setState({
                            loans: data.val()
                        });
                    });
                });
            }
        });
    }

    render() {
        const bodyStyle = {
            backgroundColor: this.state.settings
                ? this.state.settings.mode === "night"
                    ? "#484842"
                    : "auto"
                : "auto",
            height: "100vh"
        };

        const patternconfig = {
            height: 300,
            width: 500,
            cell_size: 35
        };

        const pattern = Trianglify({ ...patternconfig });
        const pattern2 = Trianglify({ ...patternconfig });
        const pattern3 = Trianglify({ ...patternconfig });
        const pattern4 = Trianglify({ ...patternconfig });
        const pattern5 = Trianglify({ ...patternconfig });
        const pattern6 = Trianglify({ ...patternconfig });
        const pattern7 = Trianglify({ ...patternconfig });
        const pattern8 = Trianglify({ ...patternconfig });

        const cards = {
            card8: { backgroundImage: `url(${pattern8.png()})` },
            card7: { backgroundImage: `url(${pattern7.png()})` },
            card6: { backgroundImage: `url(${pattern6.png()})` },
            card5: { backgroundImage: `url(${pattern5.png()})` },
            card4: { backgroundImage: `url(${pattern4.png()})` },
            card3: { backgroundImage: `url(${pattern3.png()})` },
            card2: { backgroundImage: `url(${pattern2.png()})` },
            card1: { backgroundImage: `url(${pattern.png()})` }
        };

        return (
            <Router>
                <div style={bodyStyle}>
                    <Navigation
                        authUser={this.state.authUser}
                        settings={this.state.settings}
                    />

                    <Switch>

                        <Route exact path={routes.SIGN_UP}
                            component={() => <SignUpPage />} />

                        <Route exact path={routes.SIGN_IN}
                            component={() => <SignInPage />} />

                        <Route exact path={routes.SHOP}
                            component={() => <ShopPage />} />

                        <Route exact path={routes.PASSWORD_FORGET}
                            component={() => <PasswordForgetPage />} />

                        <Route
                            exact
                            path={routes.UPDATE_PASSWORD}
                            component={() => (
                                <UpdatePassword user={this.state.authUser} />
                            )}
                        />

                        <Route exact path={routes.USER_VERIFICATION}
                            component={() => <UserVerification />} />

                        <Route
                            exact
                            path={routes.HOME}
                            component={() => (
                                <HomePage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.MONTH_VIEW}
                            component={() => (
                                <MonthViewPage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.DAILY_VIEW}
                            component={() => (
                                <DailyViewPage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.FILTER_VIEW}
                            component={() => (
                                <FilterViewPage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.STATISTICS_VIEW}
                            component={() => (
                                <StatisticsPage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.LOAN_VIEW}
                            component={() => (
                                <LoanPage
                                    user={this.state.authUser}
                                    loans={this.state.loans}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.SETTINGS_VIEW}
                            component={() => (
                                <SettingsPage
                                    user={this.state.authUser}
                                    settings={this.state.settings}
                                    cards={cards}
                                />
                            )}
                        />

                        <Route
                            exact
                            path={routes.SAVINGS_VIEW}
                            component={() => (
                                <SavingsPage
                                    user={this.state.authUser}
                                    savings={this.state.savings}
                                    settings={this.state.settings}
                                />
                            )}
                        />

                        {/* NEW: Expense Prediction Route */}
                        <Route
                            exact
                            path={routes.PREDICTION_VIEW}
                            component={() => (
                                <PredictionPage
                                    user={this.state.authUser}
                                    expenses={this.state.expenses}
                                    settings={this.state.settings}
                                />
                            )}
                        />

                        <Route
                            component={() => <ErrorPage />}
                        />

                    </Switch>
                </div>
            </Router>
        );
    }
}

export default App;
