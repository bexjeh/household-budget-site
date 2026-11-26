/* Hearth & Ledger — boot.
   Wires the month picker, the footer tools, and hash routing together,
   then renders the view the link points at. */
(function () {
  "use strict";

  var S = window.HearthLedgerState;
  var V = window.HearthLedgerViews;

  function fillMonthPicker() {
    var select = document.getElementById("monthSelect");
    var months = S.availableMonths();
    select.innerHTML = months.map(function (m) {
      return "<option value=\"" + m + "\"" + (m === S.state.month ? " selected" : "") + ">" +
        S.monthLabel(m) + "</option>";
    }).join("");
    select.addEventListener("change", function () {
      S.state.month = select.value;
      S.saveState();
      V.renderRoute();
    });
  }

  function wireFooter() {
    var resetBtn = document.getElementById("resetSample");
    resetBtn.addEventListener("click", function () {
      if (window.confirm("Restore the original sample household? Your edits will be replaced.")) {
        S.resetState();
        fillMonthPicker();
        V.renderRoute();
      }
    });

    var exportBtn = document.getElementById("exportData");
    exportBtn.addEventListener("click", function () {
      var blob = new Blob([JSON.stringify(S.state, null, 2)], { type: "application/json" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = "hearth-ledger-budget.json";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    });
  }

  function boot() {
    fillMonthPicker();
    wireFooter();
    window.addEventListener("hashchange", function () {
      window.scrollTo(0, 0);
      V.renderRoute();
    });
    V.renderRoute();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
