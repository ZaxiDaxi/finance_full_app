import { useMemo, useState } from "react";
import { useFinance } from "../context/useFinance.jsx";
import MonthPicker from "../components/MonthPicker.jsx";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const longDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const monthTitleFormatter = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
});

const reportChartColors = {
  income: "#ec7195",
  expense: "#858df4",
};

function formatMoney(amount) {
  return currencyFormatter.format(Number(amount) || 0);
}

function parseLocalDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTodayDate() {
  return formatDateKey(new Date());
}

function getMonthValue() {
  return getTodayDate().slice(0, 7);
}

function getYearValue() {
  return String(new Date().getFullYear());
}

function getIsoWeekValue(date = new Date()) {
  const target = new Date(date);
  const dayNumber = (target.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNumber + 3);

  const firstThursday = new Date(target.getFullYear(), 0, 4);
  const firstThursdayDayNumber = (firstThursday.getDay() + 6) % 7;
  firstThursday.setDate(firstThursday.getDate() - firstThursdayDayNumber + 3);

  const weekNumber =
    1 + Math.round((target - firstThursday) / (7 * 24 * 60 * 60 * 1000));

  return `${target.getFullYear()}-W${String(weekNumber).padStart(2, "0")}`;
}

function getWeekStartFromIsoValue(value) {
  const [yearPart, weekPart] = value.split("-W");
  const year = Number(yearPart);
  const week = Number(weekPart);

  const januaryFourth = new Date(year, 0, 4);
  const januaryFourthDayNumber = (januaryFourth.getDay() + 6) % 7;
  const weekOneMonday = new Date(januaryFourth);
  weekOneMonday.setDate(januaryFourth.getDate() - januaryFourthDayNumber);

  const weekStart = new Date(weekOneMonday);
  weekStart.setDate(weekOneMonday.getDate() + (week - 1) * 7);

  return weekStart;
}

function getPeriodLabel(periodType, selectedPeriod) {
  if (periodType === "day") {
    return longDateFormatter.format(parseLocalDate(selectedPeriod));
  }

  if (periodType === "week") {
    const weekStart = getWeekStartFromIsoValue(selectedPeriod);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    return `${longDateFormatter.format(weekStart)} - ${longDateFormatter.format(
      weekEnd,
    )}`;
  }

  if (periodType === "month") {
    const [year, month] = selectedPeriod.split("-").map(Number);
    return monthTitleFormatter.format(new Date(year, month - 1, 1));
  }

  return selectedPeriod;
}

function buildTransactions(incomes, expenses) {
  const incomeItems = incomes.map((income, index) => ({
    id: income.id || `income-${index + 1}`,
    title: income.title || income.source || income.name || "Untitled Income",
    category: income.category || "Other",
    amount: Number(income.amount) || 0,
    date: income.date || getTodayDate(),
    type: "income",
  }));

  const expenseItems = expenses.map((expense, index) => ({
    id: expense.id || `expense-${index + 1}`,
    title: expense.title || expense.name || "Untitled Expense",
    category: expense.category || "Other",
    amount: Number(expense.amount) || 0,
    date: expense.date || getTodayDate(),
    type: "expense",
  }));

  return [...incomeItems, ...expenseItems].sort(
    (firstItem, secondItem) =>
      parseLocalDate(secondItem.date) - parseLocalDate(firstItem.date),
  );
}

function matchesPeriod(transactionDate, periodType, selectedPeriod) {
  if (periodType === "day") {
    return transactionDate === selectedPeriod;
  }

  if (periodType === "month") {
    return transactionDate.slice(0, 7) === selectedPeriod;
  }
  if (periodType === "year") {
    return transactionDate.slice(0, 4) === selectedPeriod;
  }

  const weekStart = getWeekStartFromIsoValue(selectedPeriod);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);

  const value = parseLocalDate(transactionDate);
  return value >= weekStart && value <= weekEnd;
}

function getReportChartItems(reportTotals) {
  const chartTotal = reportTotals.incomeTotal + reportTotals.expenseTotal;

  return [
    {
      label: "Income",
      amount: reportTotals.incomeTotal,
      color: reportChartColors.income,
    },
    {
      label: "Expense",
      amount: reportTotals.expenseTotal,
      color: reportChartColors.expense,
    },
  ]
    .filter((item) => item.amount > 0)
    .sort((firstItem, secondItem) => secondItem.amount - firstItem.amount)
    .map((item) => ({
      ...item,
      percent: chartTotal > 0 ? (item.amount / chartTotal) * 100 : 0,
    }));
}

function getDonutBackground(chartItems) {
  if (chartItems.length === 0) {
    return "var(--mw-track)";
  }

  let currentPercent = 0;

  const segments = chartItems.map((item) => {
    const startPercent = currentPercent;
    const endPercent = currentPercent + item.percent;
    currentPercent = endPercent;
    return `${item.color} ${startPercent}% ${endPercent}%`;
  });

  return `conic-gradient(${segments.join(", ")})`;
}

function Reports() {
  const { incomes, expenses } = useFinance();
  const [periodType, setPeriodType] = useState("month");
  const [selectedDay, setSelectedDay] = useState(getTodayDate());
  const [selectedWeek, setSelectedWeek] = useState(getIsoWeekValue());
  const [selectedMonth, setSelectedMonth] = useState(getMonthValue());
  const [selectedYear, setSelectedYear] = useState(getYearValue());

  const selectedPeriod =
    periodType === "day"
      ? selectedDay
      : periodType === "week"
        ? selectedWeek
        : periodType === "month"
          ? selectedMonth
          : selectedYear;

  const allTransactions = useMemo(
    () => buildTransactions(incomes, expenses),
    [incomes, expenses],
  );

  const filteredTransactions = useMemo(
    () =>
      allTransactions.filter((transaction) =>
        matchesPeriod(transaction.date, periodType, selectedPeriod),
      ),
    [allTransactions, periodType, selectedPeriod],
  );

  const reportTotals = useMemo(() => {
    const incomeTotal = filteredTransactions
      .filter((transaction) => transaction.type === "income")
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    const expenseTotal = filteredTransactions
      .filter((transaction) => transaction.type === "expense")
      .reduce((sum, transaction) => sum + transaction.amount, 0);

    return {
      incomeTotal,
      expenseTotal,
      netTotal: incomeTotal - expenseTotal,
    };
  }, [filteredTransactions]);

  const periodLabel = getPeriodLabel(periodType, selectedPeriod);
  const hasTransactions = filteredTransactions.length > 0;
  const reportChartItems = getReportChartItems(reportTotals);
  const reportChartTotal = reportChartItems.reduce((sum, item) => {
    return sum + item.amount;
  }, 0);
  const leadingReportChartItem = reportChartItems[0];
  const hasReportChartData = reportChartTotal > 0;

  const availableYears = useMemo(() => {
    const yearSet = new Set([getYearValue()]);
    allTransactions.forEach((transaction) => {
      yearSet.add(transaction.date.slice(0, 4));
    });
    return [...yearSet].sort(
      (firstYear, secondYear) => Number(secondYear) - Number(firstYear),
    );
  }, [allTransactions]);

  return (
    <main className="min-h-screen bg-[var(--mw-bg)] px-4 pb-10 pt-24 sm:px-7 md:ml-20 xl:px-10">
      <div className="mx-auto max-w-[1380px]">
        <section className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--mw-text)]">
              Reports
            </h2>
            <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
              Visualize your total income and expense by day, week, month, or
              year.
            </p>
          </div>

          <div className="mw-card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[180px_220px]">
            <div>
              <label
                htmlFor="report-period-type"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]"
              >
                Filter by
              </label>
              <select
                id="report-period-type"
                value={periodType}
                onChange={(event) => setPeriodType(event.target.value)}
                className="mw-input"
              >
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
                <option value="year">Year</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="report-period-value"
                className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]"
              >
                Select {periodType}
              </label>

              {periodType === "day" && (
                <input
                  id="report-period-value"
                  type="date"
                  value={selectedDay}
                  onChange={(event) => setSelectedDay(event.target.value)}
                  className="mw-input"
                />
              )}

              {periodType === "week" && (
                <input
                  id="report-period-value"
                  type="week"
                  value={selectedWeek}
                  onChange={(event) => setSelectedWeek(event.target.value)}
                  className="mw-input"
                />
              )}

              {periodType === "month" && (
                <MonthPicker
                  id="report-period-value"
                  value={selectedMonth}
                  onChange={setSelectedMonth}
                  placeholder="MM / YYYY"
                  allowClear={false}
                />
              )}

              {periodType === "year" && (
                <select
                  id="report-period-value"
                  value={selectedYear}
                  onChange={(event) => setSelectedYear(event.target.value)}
                  className="mw-input"
                >
                  {availableYears.map((year) => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </section>

        <section className="mb-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <article className="mw-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
              Total Income
            </p>
            <h3 className="mt-3 text-3xl font-extrabold text-[var(--mw-pink-text)]">
              {formatMoney(reportTotals.incomeTotal)}
            </h3>
            <p className="mt-2 text-xs text-[var(--mw-text-subtle)]">
              {periodLabel}
            </p>
          </article>

          <article className="mw-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
              Total Expense
            </p>
            <h3 className="mt-3 text-3xl font-extrabold text-[var(--mw-blue-text)]">
              {formatMoney(reportTotals.expenseTotal)}
            </h3>
            <p className="mt-2 text-xs text-[var(--mw-text-subtle)]">
              {periodLabel}
            </p>
          </article>

          <article className="mw-card p-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
              Net Result
            </p>
            <h3
              className={`mt-3 text-3xl font-extrabold ${
                reportTotals.netTotal >= 0
                  ? "text-[var(--mw-positive)]"
                  : "text-amber-500"
              }`}
            >
              {formatMoney(reportTotals.netTotal)}
            </h3>
            <p className="mt-2 text-xs text-[var(--mw-text-subtle)]">
              {hasTransactions
                ? "Income minus expense for the selected period."
                : "No transactions recorded for the selected period."}
            </p>
          </article>
        </section>

        <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.6fr_1fr]">
          <article className="mw-card p-6">
            <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-bold text-[var(--mw-text)]">
                  Income vs Expense Chart
                </h3>
                <p className="text-xs text-[var(--mw-text-muted)]">
                  {periodType === "day"
                    ? "Comparison for the selected day."
                    : periodType === "month"
                      ? "Comparison for the selected month."
                      : `Breakdown across the selected ${periodType}.`}
                </p>
              </div>

              <div className="flex items-center gap-4 text-xs font-semibold text-[var(--mw-text-secondary)]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ec7195]" />
                  Income
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#858df4]" />
                  Expense
                </span>
              </div>
            </div>

            {hasReportChartData ? (
              <div className="mw-card-subtle p-4 sm:p-5">
                <div className="grid gap-5 lg:grid-cols-[minmax(220px,260px)_minmax(0,1fr)]">
                  <div className="flex min-w-0 flex-col justify-between rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-surface)] p-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
                        Period Structure
                      </p>
                      <p className="mt-1 text-xs text-[var(--mw-text-subtle)]">
                        {periodLabel}
                      </p>
                    </div>

                    <div
                      className="relative mx-auto my-5 aspect-square w-full max-w-52 rounded-full"
                      style={{
                        background: getDonutBackground(reportChartItems),
                      }}
                      aria-label="Income and expense structure chart"
                    >
                      <div className="absolute inset-[28%] flex flex-col items-center justify-center rounded-full bg-[var(--mw-surface)] text-center shadow-inner">
                        <span className="max-w-28 truncate text-base font-extrabold text-[var(--mw-text)]">
                          {formatMoney(reportChartTotal)}
                        </span>
                        <span className="text-[11px] font-semibold text-[var(--mw-text-muted)]">
                          Total
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[var(--mw-surface-inner)] p-3">
                        <p className="text-[11px] font-semibold uppercase text-[var(--mw-text-subtle)]">
                          Total
                        </p>
                        <p className="mt-1 truncate text-xs font-bold text-[var(--mw-text)]">
                          {formatMoney(reportChartTotal)}
                        </p>
                      </div>

                      <div className="rounded-xl bg-[var(--mw-surface-inner)] p-3">
                        <p className="text-[11px] font-semibold uppercase text-[var(--mw-text-subtle)]">
                          Largest
                        </p>
                        <p className="mt-1 truncate text-xs font-bold text-[var(--mw-text)]">
                          {leadingReportChartItem.label}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="min-w-0 rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-surface)] p-4">
                    <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
                      <div>
                        <p className="text-sm font-bold text-[var(--mw-text)]">
                          Breakdown
                        </p>
                        <p className="text-xs text-[var(--mw-text-muted)]">
                          Income and expense for this {periodType}
                        </p>
                      </div>

                      <p className="text-sm font-extrabold text-[var(--mw-text)]">
                        {formatMoney(reportChartTotal)}
                      </p>
                    </div>

                    <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-1 2xl:grid-cols-2">
                      {reportChartItems.map((item) => (
                        <div
                          key={item.label}
                          className="rounded-xl border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] p-3.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-2">
                              <span
                                className="h-2.5 w-2.5 flex-none rounded-full"
                                style={{ backgroundColor: item.color }}
                              />
                              <span className="truncate text-sm font-semibold text-[var(--mw-text-secondary)]">
                                {item.label}
                              </span>
                            </div>

                            <div className="flex-none text-right">
                              <p className="text-sm font-bold text-[var(--mw-text)]">
                                {formatMoney(item.amount)}
                              </p>
                              <p className="text-xs text-[var(--mw-text-muted)]">
                                {Math.round(item.percent)}%
                              </p>
                            </div>
                          </div>

                          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--mw-track)]">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(item.percent, 100)}%`,
                                backgroundColor: item.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mw-card-subtle border-dashed px-6 py-16 text-center">
                <p className="text-base font-bold text-[var(--mw-text)]">
                  No income or spending for this {periodType}.
                </p>
                <p className="mt-2 text-xs text-[var(--mw-text-muted)]">
                  {periodLabel}
                </p>
              </div>
            )}
          </article>

          <article className="mw-card p-6">
            <h3 className="text-lg font-bold text-[var(--mw-text)]">
              Transactions In Scope
            </h3>
            <p className="mt-1 text-xs text-[var(--mw-text-muted)]">
              {periodLabel}
            </p>

            <div className="mt-5 space-y-3">
              {hasTransactions ? (
                filteredTransactions.map((transaction) => (
                  <div
                    key={`${transaction.type}-${transaction.id}`}
                    className="mw-card-subtle flex items-center justify-between px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[var(--mw-text)]">
                        {transaction.title}
                      </p>
                      <p className="mt-1 text-xs text-[var(--mw-text-subtle)]">
                        {transaction.category} •{" "}
                        {longDateFormatter.format(
                          parseLocalDate(transaction.date),
                        )}
                      </p>
                    </div>

                    <div className="text-right">
                      <p
                        className={`text-sm font-bold ${
                          transaction.type === "income"
                            ? "text-[var(--mw-positive)]"
                            : "text-[var(--mw-pink-text)]"
                        }`}
                      >
                        {transaction.type === "income" ? "+" : "-"}
                        {formatMoney(transaction.amount)}
                      </p>
                      <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--mw-text-subtle)]">
                        {transaction.type}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="mw-card-subtle border-dashed px-4 py-10 text-center text-xs text-[var(--mw-text-muted)]">
                  There are no spending or income records in this {periodType}.
                </div>
              )}
            </div>
          </article>
        </section>
      </div>
    </main>
  );
}

export default Reports;
