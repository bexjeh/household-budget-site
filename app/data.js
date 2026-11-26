/* Hearth & Ledger — sample household data.
   A two-adult household in November 2026. Every figure is a plausible
   starting point the household edits to match its own money. */
(function () {
  "use strict";

  var SAMPLE_MONTH = "2026-11";

  var CATEGORIES = [
    { id: "housing", name: "Housing", color: "#1d4d3b" },
    { id: "groceries", name: "Groceries", color: "#2e7d4f" },
    { id: "utilities", name: "Utilities", color: "#2f6f8f" },
    { id: "transport", name: "Transport", color: "#7a5c1e" },
    { id: "dining", name: "Dining out", color: "#d9930d" },
    { id: "entertainment", name: "Entertainment", color: "#7c4a8a" },
    { id: "health", name: "Health", color: "#b3372a" },
    { id: "clothing", name: "Clothing", color: "#5f6f66" },
    { id: "savings", name: "Savings", color: "#14382a" },
    { id: "other", name: "Other", color: "#9aa79f" }
  ];

  function categoryName(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i].name;
    }
    return "Other";
  }

  function categoryColor(id) {
    for (var i = 0; i < CATEGORIES.length; i++) {
      if (CATEGORIES[i].id === id) return CATEGORIES[i].color;
    }
    return "#9aa79f";
  }

  /* Monthly take-home pay, split by earner. */
  var INCOME_SOURCES = [
    { id: "inc-1", label: "Salary — Maya (teacher)", amount: 3250 },
    { id: "inc-2", label: "Salary — Jordan (electrician)", amount: 2600 }
  ];

  /* Monthly budget targets per category. */
  var BUDGETS = [
    { category: "housing", limit: 1650 },
    { category: "groceries", limit: 720 },
    { category: "utilities", limit: 285 },
    { category: "transport", limit: 340 },
    { category: "dining", limit: 260 },
    { category: "entertainment", limit: 150 },
    { category: "health", limit: 180 },
    { category: "clothing", limit: 120 },
    { category: "savings", limit: 600 },
    { category: "other", limit: 200 }
  ];

  /* Recurring bills with due day of month. paidThisMonth starts false. */
  var BILLS = [
    { id: "bill-rent", name: "Rent — Maple Court flat", amount: 1650, dueDay: 1, autopay: true },
    { id: "bill-electric", name: "Electric — City Power", amount: 118, dueDay: 12, autopay: false },
    { id: "bill-internet", name: "Internet — NorthLink 300", amount: 62, dueDay: 15, autopay: true },
    { id: "bill-water", name: "Water & sewer", amount: 54, dueDay: 20, autopay: false },
    { id: "bill-phone", name: "Mobile — two lines", amount: 96, dueDay: 22, autopay: true },
    { id: "bill-insurance", name: "Home insurance", amount: 87, dueDay: 28, autopay: false },
    { id: "bill-gym", name: "Gym — Riverside Fitness", amount: 45, dueDay: 5, autopay: true }
  ];

  /* Savings goals with target and saved so far. */
  var GOALS = [
    { id: "goal-emergency", name: "Emergency fund", target: 10000, saved: 6400, note: "Six months of essentials, kept in a separate savings account." },
    { id: "goal-holiday", name: "Summer holiday — coast trip", target: 2400, saved: 1150, note: "Train tickets, a cottage for a week, and spending money." },
    { id: "goal-car", name: "Replace the old car", target: 8000, saved: 2300, note: "A reliable used hatchback when the current one gives up." }
  ];

  /* Realistic November transactions, newest first. */
  var TRANSACTIONS = [
    { id: "t-19", date: "2026-11-25", payee: "Farmers market", category: "groceries", amount: -24.60, note: "Vegetables and eggs" },
    { id: "t-01", date: "2026-11-24", payee: "GreenMart supermarket", category: "groceries", amount: -86.40, note: "Weekly shop" },
    { id: "t-02", date: "2026-11-23", payee: "City Power", category: "utilities", amount: -118.00, note: "October usage" },
    { id: "t-03", date: "2026-11-22", payee: "Pasta House", category: "dining", amount: -54.75, note: "Dinner with friends" },
    { id: "t-04", date: "2026-11-21", payee: "Fuel — North Station", category: "transport", amount: -42.10, note: "Petrol" },
    { id: "t-05", date: "2026-11-20", payee: "Salary — Maya", category: "income", amount: 3250.00, note: "November pay" },
    { id: "t-06", date: "2026-11-19", payee: "GreenMart supermarket", category: "groceries", amount: -112.30, note: "Weekly shop" },
    { id: "t-07", date: "2026-11-18", payee: "Cinema — Riverside", category: "entertainment", amount: -28.00, note: "Two tickets" },
    { id: "t-08", date: "2026-11-17", payee: "Pharmacy — High Street", category: "health", amount: -36.50, note: "Prescriptions" },
    { id: "t-09", date: "2026-11-15", payee: "NorthLink", category: "utilities", amount: -62.00, note: "Internet, monthly" },
    { id: "t-10", date: "2026-11-14", payee: "Salary — Jordan", category: "income", amount: 2600.00, note: "November pay" },
    { id: "t-11", date: "2026-11-13", payee: "Bus pass — monthly", category: "transport", amount: -78.00, note: "November pass" },
    { id: "t-12", date: "2026-11-12", payee: "GreenMart supermarket", category: "groceries", amount: -94.85, note: "Weekly shop" },
    { id: "t-13", date: "2026-11-10", payee: "Transfer to savings", category: "savings", amount: -600.00, note: "Standing order" },
    { id: "t-14", date: "2026-11-08", payee: "Corner Bakery", category: "dining", amount: -18.40, note: "Saturday breakfast" },
    { id: "t-15", date: "2026-11-07", payee: "Water & sewer", category: "utilities", amount: -54.00, note: "Quarterly bill" },
    { id: "t-16", date: "2026-11-05", payee: "High Street Outfitters", category: "clothing", amount: -64.00, note: "Winter coat for Maya" },
    { id: "t-17", date: "2026-11-03", payee: "GreenMart supermarket", category: "groceries", amount: -103.20, note: "Weekly shop" },
    { id: "t-18", date: "2026-11-01", payee: "Rent — Maple Court", category: "housing", amount: -1650.00, note: "November rent" }
  ];

  /* Monthly spending totals for the trend chart (Jun–Nov 2026). */
  var MONTHLY_TOTALS = [
    { month: "2026-06", spent: 4180 },
    { month: "2026-07", spent: 4425 },
    { month: "2026-08", spent: 4310 },
    { month: "2026-09", spent: 4650 },
    { month: "2026-10", spent: 4390 },
    { month: "2026-11", spent: 0 }
  ];

  window.HearthLedgerData = {
    sampleMonth: SAMPLE_MONTH,
    categories: CATEGORIES,
    categoryName: categoryName,
    categoryColor: categoryColor,
    incomeSources: INCOME_SOURCES,
    budgets: BUDGETS,
    bills: BILLS,
    goals: GOALS,
    transactions: TRANSACTIONS,
    monthlyTotals: MONTHLY_TOTALS
  };
})();
