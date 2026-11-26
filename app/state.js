/* Hearth & Ledger — household state.
   Holds the working copy of the budget, persists edits to localStorage,
   and answers the questions every view asks: totals, spent per category,
   bills due, and goal progress. */
(function () {
  "use strict";

  var STORAGE_KEY = "hearth-ledger-v1";
  var data = window.HearthLedgerData;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function freshState() {
    return {
      month: data.sampleMonth,
      incomeSources: clone(data.incomeSources),
      budgets: clone(data.budgets),
      bills: clone(data.bills).map(function (b) {
        b.paid = false;
        return b;
      }),
      goals: clone(data.goals),
      transactions: clone(data.transactions),
      monthlyTotals: clone(data.monthlyTotals)
    };
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return freshState();
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
      return parsed;
    } catch (err) {
      return freshState();
    }
  }

  var state = loadState();

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      /* Private browsing or a full store: the site still works in memory. */
    }
  }

  function resetState() {
    state = freshState();
    saveState();
  }

  /* ---- money helpers ---- */
  function money(amount) {
    var sign = amount < 0 ? "-" : "";
    var value = Math.abs(amount);
    return sign + "$" + value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function moneyShort(amount) {
    var sign = amount < 0 ? "-" : "";
    return sign + "$" + Math.abs(Math.round(amount)).toLocaleString("en-US");
  }

  function parseAmount(text) {
    var n = parseFloat(String(text).replace(/[^0-9.\-]/g, ""));
    return isNaN(n) ? null : n;
  }

  /* ---- totals ---- */
  function totalIncome() {
    var sum = 0;
    for (var i = 0; i < state.incomeSources.length; i++) sum += state.incomeSources[i].amount;
    return sum;
  }

  function monthTransactions() {
    return state.transactions.filter(function (t) {
      return t.date.slice(0, 7) === state.month;
    });
  }

  function totalSpent() {
    var sum = 0;
    monthTransactions().forEach(function (t) {
      if (t.amount < 0) sum += -t.amount;
    });
    return sum;
  }

  function spentByCategory() {
    var out = {};
    monthTransactions().forEach(function (t) {
      if (t.amount >= 0 || t.category === "income") return;
      out[t.category] = (out[t.category] || 0) + -t.amount;
    });
    return out;
  }

  function budgetFor(category) {
    for (var i = 0; i < state.budgets.length; i++) {
      if (state.budgets[i].category === category) return state.budgets[i].limit;
    }
    return 0;
  }

  function totalBudgeted() {
    var sum = 0;
    for (var i = 0; i < state.budgets.length; i++) sum += state.budgets[i].limit;
    return sum;
  }

  function remaining() {
    return totalIncome() - totalSpent();
  }

  /* ---- bills ---- */
  function billsDue() {
    return state.bills.filter(function (b) { return !b.paid; });
  }

  function billsPaidTotal() {
    var sum = 0;
    state.bills.forEach(function (b) { if (b.paid) sum += b.amount; });
    return sum;
  }

  function toggleBill(id) {
    for (var i = 0; i < state.bills.length; i++) {
      if (state.bills[i].id === id) {
        state.bills[i].paid = !state.bills[i].paid;
        saveState();
        return;
      }
    }
  }

  /* ---- goals ---- */
  function totalGoalsSaved() {
    var sum = 0;
    state.goals.forEach(function (g) { sum += g.saved; });
    return sum;
  }

  function totalGoalsTarget() {
    var sum = 0;
    state.goals.forEach(function (g) { sum += g.target; });
    return sum;
  }

  function addToGoal(id, amount) {
    for (var i = 0; i < state.goals.length; i++) {
      if (state.goals[i].id === id) {
        state.goals[i].saved = Math.max(0, state.goals[i].saved + amount);
        saveState();
        return state.goals[i];
      }
    }
    return null;
  }

  /* ---- transactions ---- */
  function nextTransactionId() {
    var n = 0;
    state.transactions.forEach(function (t) {
      var m = /^t-(\d+)$/.exec(t.id);
      if (m) n = Math.max(n, parseInt(m[1], 10));
    });
    return "t-" + String(n + 1).padStart(2, "0");
  }

  function addTransaction(tx) {
    tx.id = nextTransactionId();
    state.transactions.unshift(tx);
    state.transactions.sort(function (a, b) { return b.date.localeCompare(a.date); });
    saveState();
    return tx;
  }

  function deleteTransaction(id) {
    state.transactions = state.transactions.filter(function (t) { return t.id !== id; });
    saveState();
  }

  function setBudget(category, limit) {
    for (var i = 0; i < state.budgets.length; i++) {
      if (state.budgets[i].category === category) {
        state.budgets[i].limit = limit;
        saveState();
        return;
      }
    }
    state.budgets.push({ category: category, limit: limit });
    saveState();
  }

  function monthLabel(month) {
    var parts = month.split("-");
    var names = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"];
    return names[parseInt(parts[1], 10) - 1] + " " + parts[0];
  }

  function availableMonths() {
    var months = [];
    state.monthlyTotals.forEach(function (m) { months.push(m.month); });
    if (months.indexOf(state.month) === -1) months.push(state.month);
    return months.sort().reverse();
  }

  window.HearthLedgerState = {
    state: state,
    loadState: loadState,
    saveState: saveState,
    resetState: resetState,
    money: money,
    moneyShort: moneyShort,
    parseAmount: parseAmount,
    totalIncome: totalIncome,
    totalSpent: totalSpent,
    spentByCategory: spentByCategory,
    budgetFor: budgetFor,
    totalBudgeted: totalBudgeted,
    remaining: remaining,
    monthTransactions: monthTransactions,
    billsDue: billsDue,
    billsPaidTotal: billsPaidTotal,
    toggleBill: toggleBill,
    totalGoalsSaved: totalGoalsSaved,
    totalGoalsTarget: totalGoalsTarget,
    addToGoal: addToGoal,
    addTransaction: addTransaction,
    deleteTransaction: deleteTransaction,
    setBudget: setBudget,
    monthLabel: monthLabel,
    availableMonths: availableMonths
  };
})();
