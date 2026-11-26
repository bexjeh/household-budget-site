/* Hearth & Ledger — the six views.
   Each view renders into #view from the shared state, and every button
   and form on it works: add, delete, toggle, save, and filter. */
(function () {
  "use strict";

  var S = window.HearthLedgerState;
  var D = window.HearthLedgerData;
  var C = window.HearthLedgerCharts;

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function moneyClass(amount) {
    return amount < 0 ? "neg" : "pos";
  }

  function shortDate(iso) {
    var parts = iso.split("-");
    return parts[2] + " " + ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][parseInt(parts[1], 10) - 1];
  }

  /* ---- shared pieces ---- */

  function budgetBarRow(category, spent, limit, showLabel) {
    var pct = limit > 0 ? Math.min(100, Math.round((spent / limit) * 100)) : 0;
    var over = spent > limit;
    var near = !over && spent / limit >= 0.85;
    var cls = over ? "bar over" : (near ? "bar near" : "bar");
    var right = over
      ? "<span class=\"over-txt\">" + S.money(spent - limit) + " over</span>"
      : "<span class=\"left-txt\">" + S.money(limit - spent) + " left</span>";
    var labelRow = showLabel === false
      ? "<div class=\"bar-row\"><span></span><span>" + S.money(spent) + " of " + S.money(limit) + "</span></div>"
      : "<div class=\"bar-row\"><span>" + esc(D.categoryName(category)) + "</span><span>" +
        S.money(spent) + " of " + S.money(limit) + "</span></div>";
    return labelRow +
      "<div class=\"" + cls + "\" role=\"progressbar\" aria-valuenow=\"" + pct +
      "\" aria-valuemin=\"0\" aria-valuemax=\"100\"><span style=\"width:" + pct + "%\"></span></div>" +
      "<div class=\"bar-row\"><span>" + pct + "% used</span>" + right + "</div>";
  }

  function transactionRows(list) {
    if (list.length === 0) return "<tr><td colspan=\"5\" class=\"empty\">Nothing matches yet — add a transaction below.</td></tr>";
    return list.map(function (t) {
      var cat = t.category === "income"
        ? "<span class=\"cat-chip\">Income</span>"
        : "<span class=\"cat-chip\">" + esc(D.categoryName(t.category)) + "</span>";
      return "<tr><td>" + esc(shortDate(t.date)) + "</td><td>" + esc(t.payee) +
        (t.note ? "<br><span class=\"stat-note\">" + esc(t.note) + "</span>" : "") +
        "</td><td>" + cat + "</td><td class=\"num\"><span class=\"" + moneyClass(t.amount) +
        "\">" + S.money(t.amount) + "</span></td>" +
        "<td class=\"row-actions\"><button type=\"button\" class=\"small danger\" data-delete=\"" +
        esc(t.id) + "\">Delete</button></td></tr>";
    }).join("");
  }

  /* ---- Dashboard ---- */

  function renderDashboard(view) {
    var income = S.totalIncome();
    var spent = S.totalSpent();
    var left = S.remaining();
    var budgeted = S.totalBudgeted();
    var spentMap = S.spentByCategory();
    var recent = S.monthTransactions().slice(0, 6);
    var due = S.billsDue();
    var dueTotal = 0;
    due.forEach(function (b) { dueTotal += b.amount; });
    var pctSpent = budgeted > 0 ? Math.round((spent / budgeted) * 100) : 0;

    var budgetRows = D.budgets.slice(0, 4).map(function (b) {
      return "<div style=\"margin-bottom:0.9rem\">" +
        budgetBarRow(b.category, spentMap[b.category] || 0, b.limit) + "</div>";
    }).join("");

    view.innerHTML =
      "<h1>November household dashboard</h1>" +
      "<p class=\"lede\">Income, spending and what is left for " + esc(S.monthLabel(S.state.month)) +
      ". Everything below is live: add a transaction and these figures move.</p>" +
      "<div class=\"grid stats\">" +
      "<div class=\"card\"><div class=\"stat-label\">Monthly income</div><div class=\"stat-value\">" + S.money(income) + "</div><div class=\"stat-note\">Two salaries, after tax</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Spent so far</div><div class=\"stat-value\">" + S.money(spent) + "</div><div class=\"stat-note\">" + pctSpent + "% of the " + S.money(budgeted) + " plan</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Left to spend</div><div class=\"stat-value " + (left >= 0 ? "good" : "warn") + "\">" + S.money(left) + "</div><div class=\"stat-note\">Income minus spending</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Bills still due</div><div class=\"stat-value\">" + S.money(dueTotal) + "</div><div class=\"stat-note\">" + due.length + " bill" + (due.length === 1 ? "" : "s") + " unpaid this month</div></div>" +
      "</div>" +
      "<div class=\"grid two\" style=\"margin-top:1rem\">" +
      "<div class=\"card\"><h2>Recent transactions</h2><div class=\"table-wrap\"><table><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class=\"num\">Amount</th><th></th></tr></thead><tbody>" +
      transactionRows(recent) +
      "</tbody></table></div><p style=\"margin-top:0.8rem\"><a href=\"#/transactions\">See all transactions &rarr;</a></p></div>" +
      "<div class=\"card\"><h2>Budget at a glance</h2>" + budgetRows +
      "<p><a href=\"#/budgets\">Open all budgets &rarr;</a></p></div>" +
      "</div>" +
      "<div class=\"grid two\" style=\"margin-top:1rem\">" +
      "<div class=\"card\"><h2>Spending by category</h2><canvas id=\"dashDonut\" class=\"chart\" width=\"600\" height=\"260\" aria-label=\"Donut chart of spending by category\"></canvas></div>" +
      "<div class=\"card\"><h2>Up next</h2>" + nextBillsHtml(due) +
      "<div class=\"tip\" style=\"margin-top:0.9rem\"><strong>Tip:</strong> groceries are the biggest flexible cost. The sample household shops once a week at GreenMart — try moving $40 from dining out into groceries and watch the bars move.</div></div>" +
      "</div>";
    var donut = view.querySelector("#dashDonut");
    if (donut) C.drawSpendingDonut(donut, spentMap);
  }

  function nextBillsHtml(due) {
    if (due.length === 0) return "<p>All bills are paid for this month. Well done.</p>";
    return due.slice(0, 4).map(function (b) {
      return "<div class=\"bill\"><div class=\"bill-info\"><div class=\"bill-name\">" + esc(b.name) +
        "</div><div class=\"bill-meta\">Due day " + b.dueDay + " · " + (b.autopay ? "autopay on" : "pay by hand") +
        "</div></div><span class=\"bill-amount\">" + S.money(b.amount) + "</span></div>";
    }).join("") + "<p><a href=\"#/bills\">See all bills &rarr;</a></p>";
  }

  /* ---- Transactions ---- */

  var txFilter = { category: "all", query: "" };

  function renderTransactions(view) {
    var all = S.monthTransactions();
    var filtered = all.filter(function (t) {
      var okCat = txFilter.category === "all" || t.category === txFilter.category;
      var q = txFilter.query.trim().toLowerCase();
      var okQ = !q || t.payee.toLowerCase().indexOf(q) !== -1 ||
        (t.note && t.note.toLowerCase().indexOf(q) !== -1);
      return okCat && okQ;
    });
    var options = "<option value=\"all\">All categories</option>" +
      D.categories.map(function (c) {
        return "<option value=\"" + c.id + "\"" + (txFilter.category === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
      }).join("") +
      "<option value=\"income\"" + (txFilter.category === "income" ? " selected" : "") + ">Income</option>";

    view.innerHTML =
      "<h1>Transactions</h1>" +
      "<p class=\"lede\">Every movement of money in " + esc(S.monthLabel(S.state.month)) +
      ". Add one, filter by category, or search by payee.</p>" +
      "<div class=\"card wide\"><h2>Add a transaction</h2>" +
      "<form id=\"txForm\" class=\"inline-form\">" +
      "<div><label for=\"fDate\">Date</label><input id=\"fDate\" type=\"date\" value=\"" + S.state.month + "-25\" required></div>" +
      "<div><label for=\"fPayee\">Payee</label><input id=\"fPayee\" type=\"text\" placeholder=\"e.g. GreenMart\" required></div>" +
      "<div><label for=\"fCategory\">Category</label><select id=\"fCategory\">" +
      D.categories.map(function (c) { return "<option value=\"" + c.id + "\">" + esc(c.name) + "</option>"; }).join("") +
      "<option value=\"income\">Income</option></select></div>" +
      "<div><label for=\"fAmount\">Amount ($, negative = spending)</label><input id=\"fAmount\" type=\"number\" step=\"0.01\" placeholder=\"-45.00\" required></div>" +
      "<div><label for=\"fNote\">Note</label><input id=\"fNote\" type=\"text\" placeholder=\"Optional note\"></div>" +
      "<div><button type=\"submit\">Add transaction</button></div>" +
      "</form><p id=\"txMsg\" class=\"stat-note\" aria-live=\"polite\"></p></div>" +
      "<div class=\"card wide\" style=\"margin-top:1rem\"><h2>All transactions — " + filtered.length + " shown</h2>" +
      "<div class=\"toolbar\"><select id=\"txCat\" aria-label=\"Filter by category\">" + options + "</select>" +
      "<input id=\"txSearch\" type=\"search\" placeholder=\"Search payee or note\" value=\"" + esc(txFilter.query) + "\" aria-label=\"Search transactions\">" +
      "<span class=\"spacer\"></span><span class=\"stat-note\">" + all.length + " transactions this month</span></div>" +
      "<div class=\"table-wrap\"><table><thead><tr><th>Date</th><th>Payee</th><th>Category</th><th class=\"num\">Amount</th><th></th></tr></thead><tbody>" +
      transactionRows(filtered) + "</tbody></table></div></div>";

    view.querySelector("#txCat").addEventListener("change", function (e) {
      txFilter.category = e.target.value;
      renderTransactions(view);
    });
    view.querySelector("#txSearch").addEventListener("input", function (e) {
      txFilter.query = e.target.value;
      var rows = view.querySelector("tbody");
      var allTx = S.monthTransactions().filter(function (t) {
        var okCat = txFilter.category === "all" || t.category === txFilter.category;
        var q = txFilter.query.trim().toLowerCase();
        return okCat && (!q || t.payee.toLowerCase().indexOf(q) !== -1 ||
          (t.note && t.note.toLowerCase().indexOf(q) !== -1));
      });
      rows.innerHTML = transactionRows(allTx);
    });
    view.querySelector("#txForm").addEventListener("submit", function (e) {
      e.preventDefault();
      var amount = S.parseAmount(view.querySelector("#fAmount").value);
      if (amount === null) {
        view.querySelector("#txMsg").textContent = "Enter an amount, for example -45.00 for spending.";
        return;
      }
      S.addTransaction({
        date: view.querySelector("#fDate").value || (S.state.month + "-25"),
        payee: view.querySelector("#fPayee").value.trim(),
        category: view.querySelector("#fCategory").value,
        amount: amount,
        note: view.querySelector("#fNote").value.trim()
      });
      renderTransactions(view);
      var msg = view.querySelector("#txMsg");
      if (msg) msg.textContent = "Added. Saved in this browser.";
    });
  }

  /* ---- Budgets ---- */

  function renderBudgets(view) {
    var spentMap = S.spentByCategory();
    var rows = D.budgets.map(function (b) {
      var spent = spentMap[b.category] || 0;
      return "<div class=\"card\"><h3>" + esc(D.categoryName(b.category)) + "</h3>" +
        budgetBarRow(b.category, spent, b.limit, false) +
        "<form class=\"add-money\" data-budget=\"" + esc(b.category) + "\">" +
        "<input type=\"number\" min=\"0\" step=\"5\" value=\"" + b.limit + "\" aria-label=\"Monthly limit for " + esc(D.categoryName(b.category)) + "\">" +
        "<button type=\"submit\">Set limit</button></form></div>";
    }).join("");

    view.innerHTML =
      "<h1>Budgets</h1>" +
      "<p class=\"lede\">Monthly limits per category for " + esc(S.monthLabel(S.state.month)) +
      ". Bars turn amber past 85% and red when a limit is passed — change any limit and it saves at once.</p>" +
      "<div class=\"grid stats\" style=\"margin-bottom:1rem\">" +
      "<div class=\"card\"><div class=\"stat-label\">Total planned</div><div class=\"stat-value\">" + S.money(S.totalBudgeted()) + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Total spent</div><div class=\"stat-value\">" + S.money(S.totalSpent()) + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Income</div><div class=\"stat-value\">" + S.money(S.totalIncome()) + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Left over</div><div class=\"stat-value " + (S.remaining() >= 0 ? "good" : "warn") + "\">" + S.money(S.remaining()) + "</div></div>" +
      "</div><div class=\"grid three\">" + rows + "</div>";

    view.querySelectorAll("form[data-budget]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var limit = S.parseAmount(form.querySelector("input").value);
        if (limit === null || limit < 0) return;
        S.setBudget(form.getAttribute("data-budget"), limit);
        renderBudgets(view);
      });
    });
  }

  /* ---- Bills ---- */

  function renderBills(view) {
    var due = S.billsDue();
    var dueTotal = 0;
    due.forEach(function (b) { dueTotal += b.amount; });
    var paidTotal = S.billsPaidTotal();
    var rows = S.state.bills.slice().sort(function (a, b) { return a.dueDay - b.dueDay; }).map(function (b) {
      return "<div class=\"bill\"><div class=\"bill-info\"><div class=\"bill-name\">" + esc(b.name) +
        "</div><div class=\"bill-meta\">Due day " + b.dueDay + " of the month · " +
        (b.autopay ? "autopay on" : "pay by hand") + "</div></div>" +
        "<span class=\"bill-amount\">" + S.money(b.amount) + "</span>" +
        (b.paid ? "<span class=\"paid-tag\">Paid ✓</span>" :
          "<span class=\"due-tag\">Due</span>") +
        "<button type=\"button\" class=\"small " + (b.paid ? "ghost" : "") + "\" data-bill=\"" + esc(b.id) + "\">" +
        (b.paid ? "Mark unpaid" : "Mark paid") + "</button></div>";
    }).join("");

    view.innerHTML =
      "<h1>Bills</h1>" +
      "<p class=\"lede\">Recurring household bills for " + esc(S.monthLabel(S.state.month)) +
      ". Tick each one off as you pay it — the dashboard total updates with you.</p>" +
      "<div class=\"grid stats\" style=\"margin-bottom:1rem\">" +
      "<div class=\"card\"><div class=\"stat-label\">Still to pay</div><div class=\"stat-value\">" + S.money(dueTotal) + "</div><div class=\"stat-note\">" + due.length + " bill" + (due.length === 1 ? "" : "s") + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Already paid</div><div class=\"stat-value good\">" + S.money(paidTotal) + "</div><div class=\"stat-note\">" + (S.state.bills.length - due.length) + " of " + S.state.bills.length + " bills</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">All bills this month</div><div class=\"stat-value\">" + S.money(dueTotal + paidTotal) + "</div><div class=\"stat-note\">Rent is the largest share</div></div>" +
      "</div><div class=\"card\">" + rows + "</div>";

    view.querySelectorAll("[data-bill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        S.toggleBill(btn.getAttribute("data-bill"));
        renderBills(view);
      });
    });
  }

  /* ---- Savings goals ---- */

  function renderGoals(view) {
    var cards = S.state.goals.map(function (g) {
      var pct = Math.min(100, Math.round((g.saved / g.target) * 100));
      var toGo = Math.max(0, g.target - g.saved);
      return "<div class=\"card\"><div class=\"goal-head\"><h3>" + esc(g.name) + "</h3><span>" + pct + "%</span></div>" +
        "<p class=\"goal-amounts\">" + S.money(g.saved) + " saved of " + S.money(g.target) +
        (toGo > 0 ? " · " + S.money(toGo) + " to go" : " · goal reached!") + "</p>" +
        "<div class=\"bar\"><span style=\"width:" + pct + "%\"></span></div>" +
        "<p class=\"stat-note\">" + esc(g.note) + "</p>" +
        "<form class=\"add-money\" data-goal=\"" + esc(g.id) + "\">" +
        "<input type=\"number\" min=\"1\" step=\"5\" placeholder=\"Amount to add\" aria-label=\"Amount to add to " + esc(g.name) + "\" required>" +
        "<button type=\"submit\">Add money</button></form></div>";
    }).join("");

    var totalSaved = S.totalGoalsSaved();
    var totalTarget = S.totalGoalsTarget();

    view.innerHTML =
      "<h1>Savings goals</h1>" +
      "<p class=\"lede\">What the household is saving towards. Add money whenever you can — progress is saved in this browser.</p>" +
      "<div class=\"grid stats\" style=\"margin-bottom:1rem\">" +
      "<div class=\"card\"><div class=\"stat-label\">Saved across goals</div><div class=\"stat-value\">" + S.money(totalSaved) + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Total targets</div><div class=\"stat-value\">" + S.money(totalTarget) + "</div></div>" +
      "<div class=\"card\"><div class=\"stat-label\">Monthly savings budget</div><div class=\"stat-value\">" + S.money(S.budgetFor("savings")) + "</div><div class=\"stat-note\">Standing order on the 10th</div></div>" +
      "</div><div class=\"grid three\">" + cards + "</div>";

    view.querySelectorAll("form[data-goal]").forEach(function (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var amount = S.parseAmount(form.querySelector("input").value);
        if (amount === null || amount <= 0) return;
        S.addToGoal(form.getAttribute("data-goal"), amount);
        renderGoals(view);
      });
    });
  }

  /* ---- Reports ---- */

  function renderReports(view) {
    var spentMap = S.spentByCategory();
    var totals = S.state.monthlyTotals.slice();
    var current = totals.find(function (m) { return m.month === S.state.month; });
    if (current) current.spent = S.totalSpent();
    var top = Object.keys(spentMap).map(function (k) {
      return { category: k, spent: spentMap[k] };
    }).sort(function (a, b) { return b.spent - a.spent; });

    view.innerHTML =
      "<h1>Reports</h1>" +
      "<p class=\"lede\">Where the money went in " + esc(S.monthLabel(S.state.month)) +
      ", and how spending has moved over the last six months.</p>" +
      "<div class=\"grid two\">" +
      "<div class=\"card\"><h2>Spending by category</h2><canvas id=\"repDonut\" class=\"chart\" width=\"600\" height=\"260\" aria-label=\"Donut chart of spending by category\"></canvas><ul class=\"legend\" id=\"repLegend\"></ul></div>" +
      "<div class=\"card\"><h2>Monthly spending trend</h2><canvas id=\"repBars\" class=\"chart\" width=\"600\" height=\"240\" aria-label=\"Bar chart of monthly spending\"></canvas>" +
      "<p class=\"stat-note\">Bars show total spending each month. The amber bar is the current month; it updates as you add transactions.</p></div>" +
      "</div>" +
      "<div class=\"card wide\" style=\"margin-top:1rem\"><h2>Biggest categories this month</h2>" +
      (top.length === 0 ? "<p class=\"empty\">No spending recorded yet.</p>" :
        "<table><thead><tr><th>Category</th><th class=\"num\">Spent</th><th class=\"num\">Share of spending</th></tr></thead><tbody>" +
        top.map(function (row) {
          var share = S.totalSpent() > 0 ? Math.round((row.spent / S.totalSpent()) * 100) : 0;
          return "<tr><td>" + esc(D.categoryName(row.category)) + "</td><td class=\"num\">" + S.money(row.spent) + "</td><td class=\"num\">" + share + "%</td></tr>";
        }).join("") + "</tbody></table>") +
      "<p class=\"stat-note\">Housing is the fixed cost; groceries and transport are the costs the household can steer week to week.</p></div>";

    var donut = view.querySelector("#repDonut");
    var drawn = donut ? C.drawSpendingDonut(donut, spentMap) : [];
    var legend = view.querySelector("#repLegend");
    if (legend) {
      legend.innerHTML = drawn.map(function (e) {
        return "<li><span><span class=\"swatch\" style=\"background:" + e.color + "\"></span>" + esc(e.name) +
          "</span><span>" + S.money(e.value) + "</span></li>";
      }).join("");
    }
    var bars = view.querySelector("#repBars");
    if (bars) C.drawMonthlyBars(bars, totals, S.state.month);
  }

  /* ---- router ---- */

  var ROUTES = {
    dashboard: renderDashboard,
    transactions: renderTransactions,
    budgets: renderBudgets,
    bills: renderBills,
    goals: renderGoals,
    reports: renderReports
  };

  function renderRoute() {
    var view = document.getElementById("view");
    var hash = window.location.hash || "#/dashboard";
    var name = hash.replace(/^#\//, "").split("/")[0];
    if (!ROUTES[name]) name = "dashboard";
    document.querySelectorAll(".mainnav a").forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("data-nav") === name);
    });
    ROUTES[name](view);
  }

  window.HearthLedgerViews = {
    renderRoute: renderRoute,
    routes: ROUTES
  };
})();
