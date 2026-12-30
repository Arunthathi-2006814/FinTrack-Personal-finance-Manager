let transactions = [];
let budgets = [];
let savingsGoals = [];
let subscriptions = [];

const categories = [
    "Food",
    "Travel",
    "Shopping",
    "Education",
    "Entertainment",
    "Other"
];

// BACKEND API URLS

const API_BASE_URL = "http://localhost:8080/api/transactions";
const BUDGET_API_URL = "http://localhost:8080/api/budgets";
const SAVINGS_GOAL_API_URL = "http://localhost:8080/api/savings-goals";
const SUBSCRIPTION_API_URL = "http://localhost:8080/api/subscriptions";


// COMMON FUNCTION

function formatCurrency(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });
}


// =====================================================
// FEATURE 1: INCOME AND EXPENSE MANAGEMENT
// =====================================================

// LOAD TRANSACTIONS

async function loadTransactions() {
    try {
        const response = await fetch(API_BASE_URL);

        if (!response.ok) {
            throw new Error("Could not load transactions.");
        }

        transactions = await response.json();

        transactions = transactions.map(function(transaction) {
            return {
                ...transaction,
                amount: Number(transaction.amount)
            };
        });

        displayTransactions();
        updateSummary();
        displayBudgets();
        displaySpendingAnalysis();
        calculateFinancialHealth();

    } catch (error) {
        console.error("Error loading transactions:", error);
        alert("Could not connect to the FinTrack backend. Make sure Spring Boot is running.");
    }
}


// ADD TRANSACTION

document.getElementById("transactionForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const description = document.getElementById("description").value.trim();
    const amount = Number(document.getElementById("amount").value);
    const type = document.getElementById("type").value;
    const category = document.getElementById("category").value;

    if (!description || amount <= 0 || !Number.isFinite(amount)) {
        alert("Enter valid transaction details.");
        return;
    }

    const transaction = {
        description: description,
        amount: amount,
        type: type,
        category: category,
        date: new Date().toISOString().split("T")[0]
    };

    try {

        const response = await fetch(API_BASE_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(transaction)
        });

        if (!response.ok) {
            throw new Error("Could not save transaction.");
        }

        const savedTransaction = await response.json();

        transactions.push({
            ...savedTransaction,
            amount: Number(savedTransaction.amount)
        });

        this.reset();

        displayTransactions();
        updateSummary();
        displayBudgets();
        displaySpendingAnalysis();
        calculateFinancialHealth();

        alert("Transaction saved successfully!");

    } catch (error) {

        console.error("Error saving transaction:", error);
        alert("Unable to save transaction. Check that the backend is running.");

    }
});


// DISPLAY TRANSACTIONS

function displayTransactions() {

    const list = document.getElementById("transactionList");

    list.innerHTML = "";

    transactions.forEach(function(transaction) {

        const row = document.createElement("tr");

        [
            transaction.description,
            formatCurrency(transaction.amount),
            transaction.type,
            transaction.category
        ].forEach(function(value) {

            const cell = document.createElement("td");

            cell.textContent = value;

            row.appendChild(cell);

        });

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        list.appendChild(row);

    });
}


// DELETE TRANSACTION

async function deleteTransaction(id) {

    try {

        const response = await fetch(`${API_BASE_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) {
            throw new Error("Could not delete transaction.");
        }

        transactions = transactions.filter(function(transaction) {
            return transaction.id !== id;
        });

        displayTransactions();
        updateSummary();
        displayBudgets();
        displaySpendingAnalysis();
        calculateFinancialHealth();

    } catch (error) {

        console.error("Error deleting transaction:", error);
        alert("Unable to delete transaction. Please try again.");

    }
}


// UPDATE INCOME AND EXPENSE SUMMARY

function updateSummary() {

    let income = 0;
    let expenses = 0;

    transactions.forEach(function(transaction) {

        if (transaction.type === "Income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }

    });

    document.getElementById("totalIncome").textContent =
        formatCurrency(income);

    document.getElementById("totalExpenses").textContent =
        formatCurrency(expenses);

    document.getElementById("balance").textContent =
        formatCurrency(income - expenses);

}



// =====================================================
// FEATURE 2: FLEXIBLE BUDGET PLANNER
// =====================================================


// LOAD BUDGETS

async function loadBudgets() {

    try {

        const response = await fetch(BUDGET_API_URL);

        if (!response.ok) {
            throw new Error("Could not load budgets.");
        }

        const data = await response.json();

        budgets = data.map(function(budget) {

            return {
                id: budget.id,
                category: budget.category,
                amount: Number(budget.budgetAmount),
                spentAmount: Number(budget.spentAmount || 0),
                month: budget.month
            };

        });

        displayBudgets();
        calculateFinancialHealth();

    } catch (error) {

        console.error("Error loading budgets:", error);
        alert("Unable to load budgets.");

    }
}


// ADD OR UPDATE BUDGET

document.getElementById("budgetForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const category = document.getElementById("budgetCategory").value;

    const amount = Number(document.getElementById("budgetAmount").value);

    if (amount <= 0 || !Number.isFinite(amount)) {
        alert("Enter a valid budget amount.");
        return;
    }

    const existingBudget = budgets.find(function(budget) {
        return budget.category === category;
    });

    try {

        // Delete previous budget if the category already exists

        if (existingBudget) {

            const deleteResponse = await fetch(
                `${BUDGET_API_URL}/${existingBudget.id}`,
                {
                    method: "DELETE"
                }
            );

            if (!deleteResponse.ok) {
                throw new Error("Could not update existing budget.");
            }

            budgets = budgets.filter(function(budget) {
                return budget.id !== existingBudget.id;
            });

        }

        const budget = {

            category: category,

            budgetAmount: amount,

            spentAmount: 0,

            month: new Date().getFullYear() + "-" +
                String(new Date().getMonth() + 1).padStart(2, "0") + "-01"

        };

        const response = await fetch(BUDGET_API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(budget)

        });

        if (!response.ok) {
            throw new Error("Could not save budget.");
        }

        const savedBudget = await response.json();

        budgets.push({

            id: savedBudget.id,

            category: savedBudget.category,

            amount: Number(savedBudget.budgetAmount),

            spentAmount: Number(savedBudget.spentAmount || 0),

            month: savedBudget.month

        });

        this.reset();

        displayBudgets();
        calculateFinancialHealth();

        alert("Budget saved successfully!");

    } catch (error) {

        console.error("Error saving budget:", error);
        alert("Unable to save budget.");

    }

});


// DISPLAY BUDGETS

function displayBudgets() {

    const list = document.getElementById("budgetList");

    list.innerHTML = "";

    budgets.forEach(function(budget) {

        const spent = transactions

            .filter(function(transaction) {

                return transaction.type === "Expense" &&
                    transaction.category === budget.category;

            })

            .reduce(function(total, transaction) {

                return total + transaction.amount;

            }, 0);


        const remaining = budget.amount - spent;

        const percentage = (spent / budget.amount) * 100;


        const card = document.createElement("div");

        card.className = "item-card";


        const title = document.createElement("h3");

        title.textContent = budget.category;


        const budgetText = document.createElement("p");

        budgetText.textContent =
            "Budget: " + formatCurrency(budget.amount);


        const spentText = document.createElement("p");

        spentText.textContent =
            "Spent: " + formatCurrency(spent);


        const remainingText = document.createElement("p");

        remainingText.textContent =
            "Remaining: " + formatCurrency(remaining);


        const progressTrack = document.createElement("div");

        progressTrack.className = "progress-track";


        const progressFill = document.createElement("div");

        progressFill.className = "progress-fill";

        progressFill.style.width =
            Math.min(percentage, 100) + "%";


        progressTrack.appendChild(progressFill);


        const status = document.createElement("p");

        status.className = "status";


        if (percentage >= 100) {

            status.textContent = "Budget Exceeded!";

        } else if (percentage >= 80) {

            status.textContent = "Warning: Budget Almost Used!";

        } else {

            status.textContent = "Within Budget";

        }


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";


        deleteButton.addEventListener("click", function() {

            deleteBudget(budget.id);

        });


        card.append(

            title,

            budgetText,

            spentText,

            remainingText,

            progressTrack,

            status,

            deleteButton

        );

        list.appendChild(card);

    });

}


// DELETE BUDGET

async function deleteBudget(id) {

    try {

        const response = await fetch(`${BUDGET_API_URL}/${id}`, {

            method: "DELETE"

        });

        if (!response.ok) {
            throw new Error("Could not delete budget.");
        }

        budgets = budgets.filter(function(budget) {

            return budget.id !== id;

        });

        displayBudgets();

        calculateFinancialHealth();

        alert("Budget deleted successfully!");

    } catch (error) {

        console.error("Error deleting budget:", error);

        alert("Unable to delete budget.");

    }

}



// =====================================================
// FEATURE 3: SAVINGS GOAL TRACKER
// =====================================================


// LOAD SAVINGS GOALS

async function loadSavingsGoals() {

    try {

        const response = await fetch(SAVINGS_GOAL_API_URL);

        if (!response.ok) {
            throw new Error("Could not load savings goals.");
        }

        savingsGoals = await response.json();

        savingsGoals = savingsGoals.map(function(goal) {

            return {

                ...goal,

                target: Number(goal.target),

                saved: Number(goal.saved)

            };

        });

        displaySavingsGoals();

    } catch (error) {

        console.error("Error loading savings goals:", error);

        alert("Unable to load savings goals.");

    }

}


// ADD SAVINGS GOAL

document.getElementById("savingsForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("goalName").value.trim();

    const target = Number(document.getElementById("targetAmount").value);

    if (!name || target <= 0 || !Number.isFinite(target)) {

        alert("Enter valid savings goal details.");

        return;

    }

    const goal = {

        name: name,

        target: target,

        saved: 0

    };

    try {

        const response = await fetch(SAVINGS_GOAL_API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(goal)

        });

        if (!response.ok) {

            throw new Error("Could not save savings goal.");

        }

        const savedGoal = await response.json();

        savingsGoals.push({

            ...savedGoal,

            target: Number(savedGoal.target),

            saved: Number(savedGoal.saved)

        });

        this.reset();

        displaySavingsGoals();

        alert("Savings goal saved successfully!");

    } catch (error) {

        console.error("Error saving savings goal:", error);

        alert("Unable to save savings goal.");

    }

});


// DISPLAY SAVINGS GOALS
// UPDATED PROFESSIONAL CARD LAYOUT

function displaySavingsGoals() {

    const list = document.getElementById("savingsList");

    list.innerHTML = "";

    savingsGoals.forEach(function(goal) {

        const remaining = Math.max(goal.target - goal.saved, 0);

        const percentage = goal.target > 0
            ? Math.min((goal.saved / goal.target) * 100, 100)
            : 0;

        const card = document.createElement("div");
        card.className = "item-card savings-card";

        const title = document.createElement("h3");
        title.textContent = goal.name;

        // SAVINGS DETAILS

        const details = document.createElement("div");
        details.className = "savings-details";

        const targetText = document.createElement("p");

        const targetLabel = document.createElement("span");
        targetLabel.textContent = "Target Amount";

        const targetValue = document.createElement("strong");
        targetValue.textContent = formatCurrency(goal.target);

        targetText.append(targetLabel, targetValue);


        const savedText = document.createElement("p");

        const savedLabel = document.createElement("span");
        savedLabel.textContent = "Amount Saved";

        const savedValue = document.createElement("strong");
        savedValue.textContent = formatCurrency(goal.saved);

        savedText.append(savedLabel, savedValue);


        const remainingText = document.createElement("p");

        const remainingLabel = document.createElement("span");
        remainingLabel.textContent = "Remaining";

        const remainingValue = document.createElement("strong");
        remainingValue.textContent = formatCurrency(remaining);

        remainingText.append(remainingLabel, remainingValue);


        details.append(
            targetText,
            savedText,
            remainingText
        );


        // PROGRESS BAR

        const progressTrack = document.createElement("div");
        progressTrack.className = "progress-track";

        const progressFill = document.createElement("div");
        progressFill.className = "progress-fill";

        progressFill.style.width = percentage + "%";

        progressTrack.appendChild(progressFill);


        // STATUS

        const status = document.createElement("p");

        status.className = "status";

        status.textContent = goal.saved >= goal.target
            ? "Goal Achieved!"
            : "Keep Saving!";


        // CONTRIBUTION ACTIONS

        const actions = document.createElement("div");

        actions.className = "savings-actions";


        const contributionInput = document.createElement("input");

        contributionInput.type = "number";

        contributionInput.placeholder = "Enter contribution";

        contributionInput.min = "0.01";

        contributionInput.step = "0.01";


        const addButton = document.createElement("button");

        addButton.type = "button";

        addButton.textContent = "Add Savings";


        addButton.addEventListener("click", function() {

            const contribution = Number(contributionInput.value);

            if (contribution <= 0 || !Number.isFinite(contribution)) {

                alert("Enter a valid contribution amount.");

                return;

            }

            updateSavingsGoal(goal, contribution);

        });


        // DELETE BUTTON

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";


        deleteButton.addEventListener("click", function() {

            deleteSavingsGoal(goal.id);

        });


        actions.append(
            contributionInput,
            addButton,
            deleteButton
        );


        card.append(
            title,
            details,
            progressTrack,
            status,
            actions
        );

        list.appendChild(card);

    });

}


// UPDATE SAVINGS GOAL

async function updateSavingsGoal(goal, contribution) {

    const updatedGoal = {

        name: goal.name,

        target: goal.target,

        saved: goal.saved + contribution

    };

    try {

        const response = await fetch(
            `${SAVINGS_GOAL_API_URL}/${goal.id}`,
            {

                method: "PUT",

                headers: {

                    "Content-Type": "application/json"

                },

                body: JSON.stringify(updatedGoal)

            }
        );

        if (!response.ok) {

            throw new Error("Could not update savings goal.");

        }

        const savedGoal = await response.json();

        goal.saved = Number(savedGoal.saved);

        displaySavingsGoals();

        alert("Savings updated successfully!");

    } catch (error) {

        console.error("Error updating savings:", error);

        alert("Unable to update savings.");

    }

}


// DELETE SAVINGS GOAL

async function deleteSavingsGoal(id) {

    try {

        const response = await fetch(
            `${SAVINGS_GOAL_API_URL}/${id}`,
            {

                method: "DELETE"

            }
        );

        if (!response.ok) {

            throw new Error("Could not delete savings goal.");

        }

        savingsGoals = savingsGoals.filter(function(goal) {

            return goal.id !== id;

        });

        displaySavingsGoals();

        alert("Savings goal deleted successfully!");

    } catch (error) {

        console.error("Error deleting savings goal:", error);

        alert("Unable to delete savings goal.");

    }

}



// =====================================================
// FEATURE 4: SUBSCRIPTION AND RECURRING PAYMENT MANAGER
// =====================================================


// LOAD SUBSCRIPTIONS

async function loadSubscriptions() {

    try {

        const response = await fetch(SUBSCRIPTION_API_URL);

        if (!response.ok) {

            throw new Error("Could not load subscriptions.");

        }

        subscriptions = await response.json();

        subscriptions = subscriptions.map(function(subscription) {

            return {

                ...subscription,

                amount: Number(subscription.amount)

            };

        });

        displaySubscriptions();

        calculateFinancialHealth();

    } catch (error) {

        console.error("Error loading subscriptions:", error);

        alert("Unable to load subscriptions.");

    }

}


// ADD SUBSCRIPTION

document.getElementById("subscriptionForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = document.getElementById("subscriptionName").value.trim();

    const amount = Number(document.getElementById("subscriptionAmount").value);

    const cycle = document.getElementById("billingCycle").value;

    const date = document.getElementById("nextPaymentDate").value;


    if (!name || amount <= 0 || !Number.isFinite(amount) || !date) {

        alert("Enter valid subscription details.");

        return;

    }

    const subscription = {

        name: name,

        amount: amount,

        cycle: cycle,

        date: date

    };

    try {

        const response = await fetch(SUBSCRIPTION_API_URL, {

            method: "POST",

            headers: {

                "Content-Type": "application/json"

            },

            body: JSON.stringify(subscription)

        });

        if (!response.ok) {

            throw new Error("Could not save subscription.");

        }

        const savedSubscription = await response.json();

        subscriptions.push({

            ...savedSubscription,

            amount: Number(savedSubscription.amount)

        });

        this.reset();

        displaySubscriptions();

        calculateFinancialHealth();

        alert("Subscription saved successfully!");

    } catch (error) {

        console.error("Error saving subscription:", error);

        alert("Unable to save subscription.");

    }

});


// DISPLAY SUBSCRIPTIONS

function displaySubscriptions() {

    const list = document.getElementById("subscriptionList");

    list.innerHTML = "";

    let monthlyTotal = 0;


    subscriptions.forEach(function(subscription) {

        monthlyTotal += subscription.cycle === "Yearly"

            ? subscription.amount / 12

            : subscription.amount;


        const card = document.createElement("div");

        card.className = "item-card";


        const title = document.createElement("h3");

        title.textContent = subscription.name;


        const amountText = document.createElement("p");

        amountText.textContent =
            "Amount: " + formatCurrency(subscription.amount);


        const cycleText = document.createElement("p");

        cycleText.textContent =
            "Billing: " + subscription.cycle;


        const dateText = document.createElement("p");

        dateText.textContent =
            "Next Payment: " + subscription.date;


        const paymentDate = new Date(subscription.date + "T00:00:00");

        const today = new Date();

        today.setHours(0, 0, 0, 0);


        const difference = Math.round(

            (paymentDate - today) / (1000 * 60 * 60 * 24)

        );


        const status = document.createElement("p");

        status.className = "status";


        if (difference < 0) {

            status.textContent = "Payment Date Passed";

        } else if (difference === 0) {

            status.textContent = "Payment Due Today!";

        } else {

            status.textContent = "Due in " + difference + " days";

        }


        const deleteButton = document.createElement("button");

        deleteButton.className = "delete-btn";

        deleteButton.textContent = "Delete";


        deleteButton.addEventListener("click", function() {

            deleteSubscription(subscription.id);

        });


        card.append(

            title,

            amountText,

            cycleText,

            dateText,

            status,

            deleteButton

        );

        list.appendChild(card);

    });


    document.getElementById("monthlySubscriptionCost").textContent =

        formatCurrency(monthlyTotal);

}


// DELETE SUBSCRIPTION

async function deleteSubscription(id) {

    try {

        const response = await fetch(
            `${SUBSCRIPTION_API_URL}/${id}`,
            {

                method: "DELETE"

            }
        );

        if (!response.ok) {

            throw new Error("Could not delete subscription.");

        }

        subscriptions = subscriptions.filter(function(subscription) {

            return subscription.id !== id;

        });

        displaySubscriptions();

        calculateFinancialHealth();

        alert("Subscription deleted successfully!");

    } catch (error) {

        console.error("Error deleting subscription:", error);

        alert("Unable to delete subscription.");

    }

}



// =====================================================
// FEATURE 5: SPENDING PATTERN ANALYZER
// =====================================================

function displaySpendingAnalysis() {

    const expenses = transactions.filter(function(transaction) {

        return transaction.type === "Expense";

    });


    const totalExpenses = expenses.reduce(function(total, transaction) {

        return total + transaction.amount;

    }, 0);


    const categoryTotals = {};

    categories.forEach(function(category) {

        categoryTotals[category] = 0;

    });


    expenses.forEach(function(transaction) {

        categoryTotals[transaction.category] =

            (categoryTotals[transaction.category] || 0) +
            transaction.amount;

    });


    document.getElementById("analyzedExpenses").textContent =

        formatCurrency(totalExpenses);


    const breakdown = document.getElementById("spendingBreakdown");

    const chart = document.getElementById("spendingChart");


    breakdown.innerHTML = "";

    chart.innerHTML = "";


    if (totalExpenses === 0) {

        document.getElementById("highestCategory").textContent = "No data";


        const message = document.createElement("p");

        message.className = "empty-message";

        message.textContent =
            "Add expense transactions to view your spending analysis.";


        chart.appendChild(message);

        return;

    }


    let highestCategory = "";

    let highestAmount = 0;


    categories.forEach(function(category) {

        if (categoryTotals[category] > highestAmount) {

            highestAmount = categoryTotals[category];

            highestCategory = category;

        }

    });


    document.getElementById("highestCategory").textContent =

        highestCategory + " (" + formatCurrency(highestAmount) + ")";


    categories.forEach(function(category) {

        const amount = categoryTotals[category];

        if (amount === 0) {

            return;

        }

        const percentage = (amount / totalExpenses) * 100;


        const row = document.createElement("tr");


        const categoryCell = document.createElement("td");

        categoryCell.textContent = category;


        const amountCell = document.createElement("td");

        amountCell.textContent = formatCurrency(amount);


        const percentageCell = document.createElement("td");

        percentageCell.textContent = percentage.toFixed(1) + "%";


        row.append(

            categoryCell,

            amountCell,

            percentageCell

        );

        breakdown.appendChild(row);


        const chartRow = document.createElement("div");

        chartRow.className = "chart-row";


        const categoryLabel = document.createElement("span");

        categoryLabel.className = "chart-category";

        categoryLabel.textContent = category;


        const track = document.createElement("div");

        track.className = "chart-track";


        const bar = document.createElement("div");

        bar.className = "chart-bar";

        bar.style.width = percentage + "%";


        track.appendChild(bar);


        const amountLabel = document.createElement("span");

        amountLabel.className = "chart-amount";

        amountLabel.textContent = formatCurrency(amount);


        chartRow.append(

            categoryLabel,

            track,

            amountLabel

        );

        chart.appendChild(chartRow);

    });

}



// =====================================================
// FEATURE 6: FINANCIAL HEALTH SCORECARD
// =====================================================

function calculateFinancialHealth() {

    let income = 0;

    let expenses = 0;


    transactions.forEach(function(transaction) {

        if (transaction.type === "Income") {

            income += transaction.amount;

        } else {

            expenses += transaction.amount;

        }

    });


    let monthlySubscriptions = 0;


    subscriptions.forEach(function(subscription) {

        monthlySubscriptions += subscription.cycle === "Yearly"

            ? subscription.amount / 12

            : subscription.amount;

    });


    // SAVINGS RATE

    const savingsRate = income > 0

        ? Math.max(0, ((income - expenses) / income) * 100)

        : 0;


    // BUDGET PERFORMANCE

    let budgetScore = 0;


    if (budgets.length > 0) {

        let budgetsWithinLimit = 0;


        budgets.forEach(function(budget) {

            const spent = transactions

                .filter(function(transaction) {

                    return transaction.type === "Expense" &&

                        transaction.category === budget.category;

                })

                .reduce(function(total, transaction) {

                    return total + transaction.amount;

                }, 0);


            if (spent <= budget.amount) {

                budgetsWithinLimit++;

            }

        });


        budgetScore =

            (budgetsWithinLimit / budgets.length) * 100;

    }


    // SUBSCRIPTION IMPACT

    const subscriptionRate = income > 0

        ? (monthlySubscriptions / income) * 100

        : 0;


    // INDIVIDUAL SCORES

    const savingsScore = Math.min(savingsRate / 20, 1) * 40;

    const finalBudgetScore = budgetScore * 0.35;


    let subscriptionScore = 0;


    if (income > 0) {

        if (subscriptionRate <= 5) {

            subscriptionScore = 25;

        } else if (subscriptionRate <= 10) {

            subscriptionScore = 20;

        } else if (subscriptionRate <= 20) {

            subscriptionScore = 12;

        } else {

            subscriptionScore = 5;

        }

    }


    // TOTAL SCORE

    const totalScore = Math.round(

        savingsScore + finalBudgetScore + subscriptionScore

    );


    // DISPLAY SCORE

    document.getElementById("healthScore").textContent = totalScore;


    let status = "";

    let message = "";


    if (income === 0) {

        status = "Add Income Details";

        message =
            "Add your income and expense transactions to calculate your financial health.";

    } else if (totalScore >= 80) {

        status = "Excellent!";

        message =
            "Great work! Your financial habits look healthy. Keep maintaining them.";

    } else if (totalScore >= 60) {

        status = "Good";

        message =
            "You are doing well. A few improvements can make your finances stronger.";

    } else if (totalScore >= 40) {

        status = "Average";

        message =
            "Try improving your savings habits and keeping your expenses within budget.";

    } else {

        status = "Needs Improvement";

        message =
            "Focus on controlling expenses, building savings and managing subscriptions.";

    }


    document.getElementById("healthStatus").textContent = status;

    document.getElementById("healthMessage").textContent = message;


    // DISPLAY SAVINGS RATE

    document.getElementById("savingsRate").textContent =

        savingsRate.toFixed(1) + "%";


    document.getElementById("savingsProgress").style.width =

        Math.min(savingsRate, 100) + "%";


    // DISPLAY BUDGET PERFORMANCE

    document.getElementById("budgetPerformance").textContent =

        budgets.length > 0

            ? budgetScore.toFixed(0) + "% within budget"

            : "No budgets created";


    document.getElementById("budgetProgress").style.width =

        budgetScore + "%";


    // DISPLAY SUBSCRIPTION IMPACT

    document.getElementById("subscriptionImpact").textContent =

        subscriptionRate.toFixed(1) + "% of income";


    document.getElementById("subscriptionProgress").style.width =

        Math.min(subscriptionRate, 100) + "%";


    // IMPROVEMENT TIPS

    const tips = [];


    if (income === 0) {

        tips.push(
            "Add your income details to start your financial health analysis."
        );

    } else {

        if (savingsRate < 20) {

            tips.push(
                "Try to increase your savings rate towards 20% of your income."
            );

        } else {

            tips.push(
                "Great savings habit! Continue setting aside money regularly."
            );

        }


        if (budgets.length === 0) {

            tips.push(
                "Create category-wise budgets to control your expenses."
            );

        } else if (budgetScore < 100) {

            tips.push(
                "Some expenses have exceeded their budgets. Review those categories."
            );

        } else {

            tips.push(
                "Great job! All your tracked categories are within budget."
            );

        }


        if (subscriptionRate > 10) {

            tips.push(
                "Review your subscriptions and consider cancelling services you rarely use."
            );

        } else {

            tips.push(
                "Your subscription costs are relatively controlled."
            );

        }


        if (expenses > income) {

            tips.push(
                "Your expenses are higher than your income. Review your spending."
            );

        }

    }


    const tipsContainer = document.getElementById("healthTips");

    tipsContainer.innerHTML = "";


    tips.forEach(function(tip) {

        const card = document.createElement("div");

        card.className = "tip-card";


        const text = document.createElement("p");

        text.textContent = "💡 " + tip;


        card.appendChild(text);

        tipsContainer.appendChild(card);

    });

}



// =====================================================
// REFRESH FINANCIAL HEALTH SCORE BUTTON
// =====================================================

document.getElementById("refreshHealth").addEventListener("click", function() {

    calculateFinancialHealth();

    alert("Financial Health Score Updated!");

});



// =====================================================
// INITIAL DISPLAY
// =====================================================

// Load all saved information from the backend

loadTransactions();

loadBudgets();

loadSavingsGoals();

loadSubscriptions();