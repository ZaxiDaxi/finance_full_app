import { useState } from "react";
import { useFinance } from "../context/useFinance.jsx";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const overviewColors = [
  "#0f766e",
  "#06b6d4",
  "#f59e0b",
  "#0284c7",
  "#94a3b8",
  "#f97316",
  "#14b8a6",
  "#be123c",
];

function getAmount(item) {
  return Number(item.amount) || 0;
}

function getOverviewLabel(item, fallbackLabel) {
  return item.category || item.source || item.title || item.name || fallbackLabel;
}

function getOverviewItems(items, fallbackLabel) {
  const totalsByLabel = items.reduce((totals, item) => {
    const label = getOverviewLabel(item, fallbackLabel);

    totals.set(label, (totals.get(label) || 0) + getAmount(item));

    return totals;
  }, new Map());

  const total = Array.from(totalsByLabel.values()).reduce(
    (sum, amount) => sum + amount,
    0,
  );

  return Array.from(totalsByLabel, ([label, amount]) => ({
    label,
    amount,
    percent: total > 0 ? (amount / total) * 100 : 0,
  }))
    .sort((first, second) => second.amount - first.amount)
    .map((item, index) => ({
      ...item,
      color: overviewColors[index % overviewColors.length],
    }));
}

function getDonutBackground(overviewItems) {
  if (overviewItems.length === 0) {
    return "#e2e8f0";
  }

  let currentPercent = 0;

  const segments = overviewItems.map((item) => {
    const startPercent = currentPercent;
    const endPercent = currentPercent + item.percent;

    currentPercent = endPercent;

    return `${item.color} ${startPercent}% ${endPercent}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

function Dashboard() {
  const [overviewType, setOverviewType] = useState("spending");
  const finance = useFinance();
  const { incomes, expenses, savingsGoals, totalSaving, currentBalance } = finance;

  const totalIncome = incomes.reduce(
    (sum, income) => sum + getAmount(income),
    0,
  );
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + getAmount(expense),
    0,
  );
  const balance = Number(currentBalance) || 0;

  const totalSaved = savingsGoals.reduce(
    (sum, goal) =>
      sum + (Number(goal.currentAmount) || Number(goal.savedAmount) || 0),
    0,
  );

  const totalSavingsTarget = savingsGoals.reduce(
    (sum, goal) =>
      sum + (Number(goal.targetAmount) || Number(goal.goalAmount) || 0),
    0,
  );

  const savingsProgress =
    totalSavingsTarget > 0
      ? Math.min((totalSaved / totalSavingsTarget) * 100, 100)
      : 0;

  const recentTransactions = [
    ...incomes.map((item) => ({ ...item, type: "income" })),
    ...expenses.map((item) => ({ ...item, type: "expense" })),
  ]
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
    .slice(0, 5);

  const isIncomeOverview = overviewType === "income";
  const overviewItems = getOverviewItems(
    isIncomeOverview ? incomes : expenses,
    isIncomeOverview ? "Other Income" : "Other Spending",
  );
  const overviewTotal = overviewItems.reduce((sum, item) => {
    return sum + item.amount;
  }, 0);
  const hasOverviewData = overviewTotal > 0;
  const leadingOverviewItem = overviewItems[0];
  const overviewTitle = isIncomeOverview
    ? "Income Structure"
    : "Spending Structure";

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-8 pt-24 md:ml-64 md:px-6 xl:px-8">
      <section className="mb-5 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-950">Overview</h2>
          <p className="mt-1 text-slate-600">
            Here's what's happening with your finances today.
          </p>
        </div>
      </section>

      <section className="mb-5 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className="flex min-h-[8.5rem] flex-col justify-between rounded-xl bg-slate-950 p-5 text-white shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-sm font-semibold uppercase text-white/75">
              Total Balance
            </span>
            <span className="material-symbols-outlined text-white/75">
              account_balance_wallet
            </span>
          </div>

          <div>
            <h3 className="text-3xl font-bold">{currency.format(balance)}</h3>
            <p className="mt-1 flex items-center gap-1 text-sm text-white/75">
              <span className="material-symbols-outlined text-base">
                trending_up
              </span>
              Current balance
            </p>
          </div>
        </div>

        <div className="flex min-h-[8.5rem] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-sm font-semibold uppercase text-slate-500">
              Total Income
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <span className="material-symbols-outlined text-lg">
                arrow_downward
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-3xl font-bold text-slate-950">
              {currency.format(totalIncome)}
            </h3>
            <p className="mt-1 text-sm text-slate-500">All income recorded</p>
          </div>
        </div>

        <div className="flex min-h-[8.5rem] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-sm font-semibold uppercase text-slate-500">
              Total Expenses
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-100 text-rose-700">
              <span className="material-symbols-outlined text-lg">
                arrow_upward
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-3xl font-bold text-slate-950">
              {currency.format(totalExpenses)}
            </h3>
            <p className="mt-1 text-sm text-slate-500">All expenses recorded</p>
          </div>
        </div>

        <div className="flex min-h-[8.5rem] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-sm font-semibold uppercase text-slate-500">
              Savings Goals
            </span>
            <span className="material-symbols-outlined text-slate-500">
              flag
            </span>
          </div>

          <div>
            <div className="mb-2 flex items-end justify-between">
              <h3 className="text-xl font-bold text-slate-950">
                {currency.format(totalSaved)}
              </h3>
              <span className="text-sm font-bold text-emerald-700">
                {Math.round(savingsProgress)}%
              </span>
            </div>

            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full rounded-full bg-emerald-600"
                style={{ width: `${savingsProgress}%` }}
              ></div>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Target: {currency.format(totalSavingsTarget)}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Total saved: {currency.format(Number(totalSaving) || 0)}
            </p>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h3 className="text-xl font-semibold text-slate-950">
              Cash Flow Overview
            </h3>
            <select
              value={overviewType}
              onChange={(event) => setOverviewType(event.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 sm:w-52"
            >
              <option value="spending">Spending Overview</option>
              <option value="income">Income Overview</option>
            </select>
          </div>
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 sm:p-5">
            {hasOverviewData ? (
              <div className="grid gap-5 lg:grid-cols-[minmax(220px,280px)_minmax(0,1fr)]">
                <div className="flex min-w-0 flex-col justify-between rounded-lg border border-slate-200 bg-white p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-700">
                      {overviewTitle}
                    </p>
                  </div>

                  <div
                    className="relative mx-auto my-4 aspect-square w-full max-w-56 rounded-full"
                    style={{
                      background: getDonutBackground(overviewItems),
                    }}
                    aria-label={
                      isIncomeOverview
                        ? "Income structure chart"
                        : "Spending structure chart"
                    }
                  >
                    <div className="absolute inset-[28%] flex flex-col items-center justify-center rounded-full bg-white text-center shadow-inner">
                      <span className="max-w-28 truncate text-lg font-bold text-slate-950">
                        {currency.format(overviewTotal)}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">
                        Total
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Total
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-slate-950">
                        {currency.format(overviewTotal)}
                      </p>
                    </div>

                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="text-xs font-semibold uppercase text-slate-500">
                        Largest
                      </p>
                      <p className="mt-1 truncate text-sm font-bold text-slate-950">
                        {leadingOverviewItem.label}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 rounded-lg border border-slate-200 bg-white p-4">
                  <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">
                        Breakdown
                      </p>
                      <p className="text-xs text-slate-500">
                        Sorted by total amount
                      </p>
                    </div>

                    <p className="text-sm font-bold text-slate-950">
                      {currency.format(overviewTotal)}
                    </p>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                    {overviewItems.map((item) => (
                      <div
                        key={item.label}
                        className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex min-w-0 items-center gap-2">
                            <span
                              className="h-2.5 w-2.5 flex-none rounded-full"
                              style={{ backgroundColor: item.color }}
                            ></span>
                            <span className="truncate text-sm font-semibold text-slate-700">
                              {item.label}
                            </span>
                          </div>

                          <div className="flex-none text-right">
                            <p className="text-sm font-bold text-slate-950">
                              {currency.format(item.amount)}
                            </p>
                            <p className="text-xs text-slate-500">
                              {Math.round(item.percent)}%
                            </p>
                          </div>
                        </div>

                        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(item.percent, 100)}%`,
                              backgroundColor: item.color,
                            }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex min-h-52 items-center justify-center px-6 text-center text-sm text-slate-500">
                Add {isIncomeOverview ? "income" : "expenses"} to see this
                overview.
              </div>
            )}
          </div>
        </div>
        <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:min-h-[28rem]">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-xl font-semibold text-slate-950">
              Recent Transactions
            </h3>
            <button className="text-sm font-bold text-emerald-700">
              View All
            </button>
          </div>

          <div className="space-y-3 overflow-y-auto pr-1 xl:flex-1">
            {recentTransactions.length === 0 ? (
              <p className="text-sm text-slate-500">No transactions yet.</p>
            ) : (
              recentTransactions.map((transaction, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-slate-50 p-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                      <span className="material-symbols-outlined">
                        {transaction.type === "income"
                          ? "payments"
                          : "receipt_long"}
                      </span>
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950">
                        {transaction.title ||
                          transaction.name ||
                          transaction.category ||
                          "Transaction"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {transaction.type === "income" ? "Income" : "Expense"}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`flex-none text-sm font-bold ${
                      transaction.type === "income"
                        ? "text-emerald-700"
                        : "text-slate-950"
                    }`}
                  >
                    {transaction.type === "income" ? "+" : "-"}
                    {currency.format(getAmount(transaction))}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Dashboard;
