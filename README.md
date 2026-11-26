[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/bexjeh/household-budget-site/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/bexjeh/household-budget-site/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

# Hearth & Ledger — Household Budget Site

A working household budget site for make.fun's "Make the best household budget site" bounty. It runs offline in a browser, on desktop and on a phone, from static files — no network requests, no libraries, no build step.

## What it does

- **Dashboard** — month overview: income vs spending, money left, bills still due, recent transactions, and spending by category.
- **Transactions** — add, delete, filter by category, and search. Every figure on the site updates when you add one.
- **Budgets** — a monthly limit per category with a progress bar that turns amber past 85% and red when passed, plus the amount left or over. Limits are editable.
- **Bills** — recurring household bills with due days and paid toggles.
- **Savings Goals** — goals with progress bars and add-money controls.
- **Reports** — spending by category (donut chart) and a six-month spending trend (bar chart), both drawn on plain canvas.

The sample household is a two-adult home in November 2026 ($5,850 monthly income, $1,650 rent, weekly grocery shops). Every edit is saved in the browser with localStorage; the footer offers a reset to the sample and a JSON download of your data.

## Run it

Serve `app/` with any static server, for example:

```sh
python3 -m http.server 8080 --directory app
```

Then open http://localhost:8080 — no build step, no install.

## Layout

- `main.ts` — the make.fun entrypoint: copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.
- `app/index.html` — the single page, with the top navigation.
- `app/style.css` — all styling, including the phone layout.
- `app/data.js` — the sample household: income, budgets, bills, goals, transactions.
- `app/state.js` — state, persistence, and the totals every view reads.
- `app/views.js` — the six views and their controls.
- `app/charts.js` — the canvas donut and bar charts.
- `app/app.js` — boot: month picker, footer tools, hash routing.
- `vendor/makefun-frontend.ts` — the kit's dossier library, unchanged.
- `screenshots/` — real renders of the site in a browser.

## License

MIT — see `LICENSE`.

---

Built for [make.fun](https://make.fun) — enter your own bounty with referral code `feheg61h`.
