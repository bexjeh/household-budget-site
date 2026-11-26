/* Hearth & Ledger — charts drawn on plain canvas, no library.
   One donut (spending by category) and one bar chart (monthly trend). */
(function () {
  "use strict";

  var data = window.HearthLedgerData;

  function fitCanvas(canvas, cssHeight) {
    var ratio = window.devicePixelRatio || 1;
    var width = canvas.clientWidth || canvas.parentElement.clientWidth || 600;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(cssHeight * ratio);
    canvas.style.height = cssHeight + "px";
    var ctx = canvas.getContext("2d");
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { ctx: ctx, width: width, height: cssHeight };
  }

  function drawSpendingDonut(canvas, spent) {
    var box = fitCanvas(canvas, 260);
    var ctx = box.ctx;
    var entries = data.categories
      .map(function (c) { return { name: c.name, color: c.color, value: spent[c.id] || 0 }; })
      .filter(function (e) { return e.value > 0; })
      .sort(function (a, b) { return b.value - a.value; });
    if (entries.length === 0) {
      ctx.fillStyle = "#5f6f66";
      ctx.font = "15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("No spending recorded this month yet.", box.width / 2, box.height / 2);
      return entries;
    }
    var total = 0;
    entries.forEach(function (e) { total += e.value; });
    var cx = box.width / 2;
    var cy = box.height / 2;
    var radius = Math.min(box.width, box.height) / 2 - 14;
    var start = -Math.PI / 2;
    entries.forEach(function (e) {
      var sweep = (e.value / total) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, start + sweep);
      ctx.closePath();
      ctx.fillStyle = e.color;
      ctx.fill();
      start += sweep;
    });
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 0.58, 0, Math.PI * 2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.fillStyle = "#14382a";
    ctx.font = "bold 20px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("$" + Math.round(total).toLocaleString("en-US"), cx, cy - 2);
    ctx.fillStyle = "#5f6f66";
    ctx.font = "13px system-ui, sans-serif";
    ctx.fillText("spent this month", cx, cy + 18);
    return entries;
  }

  function drawMonthlyBars(canvas, monthlyTotals, currentMonth) {
    var box = fitCanvas(canvas, 240);
    var ctx = box.ctx;
    var rows = monthlyTotals.slice(-6);
    var max = 0;
    rows.forEach(function (r) { if (r.spent > max) max = r.spent; });
    if (max === 0) max = 100;
    var padLeft = 8;
    var padBottom = 26;
    var padTop = 26;
    var plotW = box.width - padLeft * 2;
    var plotH = box.height - padTop - padBottom;
    /* Light gridlines at quarters of the tallest bar. */
    ctx.strokeStyle = "#e7efe9";
    [0.25, 0.5, 0.75].forEach(function (f) {
      var gy = padTop + plotH * (1 - f);
      ctx.beginPath();
      ctx.moveTo(padLeft, gy);
      ctx.lineTo(box.width - padLeft, gy);
      ctx.stroke();
    });
    var gap = 10;
    var barW = (plotW - gap * (rows.length - 1)) / rows.length;
    rows.forEach(function (r, i) {
      var h = (r.spent / max) * plotH;
      var x = padLeft + i * (barW + gap);
      var y = padTop + (plotH - h);
      ctx.fillStyle = r.month === currentMonth ? "#d9930d" : "#1d4d3b";
      ctx.fillRect(x, y, barW, h);
      ctx.fillStyle = "#22302a";
      ctx.font = "bold 12px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("$" + Math.round(r.spent).toLocaleString("en-US"), x + barW / 2, y - 6);
      ctx.fillStyle = "#5f6f66";
      ctx.font = "12px system-ui, sans-serif";
      var short = r.month.slice(5) + "/" + r.month.slice(2, 4);
      ctx.fillText(short, x + barW / 2, box.height - 8);
    });
    ctx.strokeStyle = "#dfe6dd";
    ctx.beginPath();
    ctx.moveTo(padLeft, padTop + plotH);
    ctx.lineTo(box.width - padLeft, padTop + plotH);
    ctx.stroke();
  }

  window.HearthLedgerCharts = {
    drawSpendingDonut: drawSpendingDonut,
    drawMonthlyBars: drawMonthlyBars
  };
})();
