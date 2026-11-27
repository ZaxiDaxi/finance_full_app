import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  Briefcase,
  Car,
  ChevronDown,
  Film,
  Gift,
  Home,
  MoreVertical,
  Receipt,
  ShoppingBag,
  TrendingUp,
  Utensils,
  Zap,
} from "lucide-react";
import { useFinance } from "../context/useFinance.jsx";
import { useAuth } from "../context/useAuth.js";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compactCurrency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const weekdayShortLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const monthShortLabels = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getAmount(item) {
  return Number(item.amount) || 0;
}

function formatSmartMoney(value) {
  const num = Number(value) || 0;
  return Number.isInteger(num)
    ? compactCurrency.format(num)
    : currency.format(num);
}

function parseLocalDate(dateStr) {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function toDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDateGroupLabel(dateStr) {
  const today = new Date();
  const todayKey = toDateKey(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayKey = toDateKey(yesterday);

  if (dateStr === todayKey) return "Today";
  if (dateStr === yesterdayKey) return "Yesterday";
  return shortDateFormatter.format(parseLocalDate(dateStr));
}

function getCategoryIcon(category = "", type = "expense") {
  const name = category.toLowerCase();
  if (name.includes("food") || name.includes("grocer")) return Utensils;
  if (name.includes("rent") || name.includes("housing")) return Home;
  if (
    name.includes("transport") ||
    name.includes("fuel") ||
    name.includes("bus")
  )
    return Car;
  if (name.includes("util") || name.includes("electric")) return Zap;
  if (name.includes("educat") || name.includes("book")) return BookOpen;
  if (
    name.includes("entertain") ||
    name.includes("cinema") ||
    name.includes("movie")
  )
    return Film;
  if (name.includes("shop")) return ShoppingBag;
  if (name.includes("gift")) return Gift;
  if (name.includes("invest") || name.includes("bonus")) return TrendingUp;
  if (type === "income") return Briefcase;
  return Receipt;
}

function getNiceScaleMax(maxValue) {
  if (maxValue <= 0) return 600;
  const roughStep = maxValue / 5;
  const magnitude = Math.pow(10, Math.floor(Math.log10(roughStep)));
  const residual = roughStep / magnitude;
  let niceStep;
  if (residual <= 1) niceStep = 1 * magnitude;
  else if (residual <= 2) niceStep = 2 * magnitude;
  else if (residual <= 2.5) niceStep = 2.5 * magnitude;
  else if (residual <= 5) niceStep = 5 * magnitude;
  else niceStep = 10 * magnitude;
  return niceStep * 6;
}

function formatAxisTick(value) {
  if (value === 0) return "0";
  if (value >= 1000) {
    const k = value / 1000;
    return `${Number.isInteger(k) ? k : k.toFixed(1)}k`;
  }
  return `${Math.round(value)}`;
}

function computeMonotoneControlPoints(points) {
  const n = points.length;
  if (n < 2) return "";

  const dx = [];
  const dy = [];
  const slopes = [];

  for (let i = 0; i < n - 1; i += 1) {
    dx.push(points[i + 1].x - points[i].x);
    dy.push(points[i + 1].y - points[i].y);
    slopes.push(dx[i] !== 0 ? dy[i] / dx[i] : 0);
  }

  const tangents = new Array(n).fill(0);
  tangents[0] = slopes[0];
  tangents[n - 1] = slopes[n - 2];

  for (let i = 1; i < n - 1; i += 1) {
    if (slopes[i - 1] * slopes[i] <= 0) {
      tangents[i] = 0;
    } else {
      tangents[i] = (slopes[i - 1] + slopes[i]) / 2;
    }
  }

  for (let i = 0; i < n - 1; i += 1) {
    if (slopes[i] === 0) {
      tangents[i] = 0;
      tangents[i + 1] = 0;
    } else {
      const alpha = tangents[i] / slopes[i];
      const beta = tangents[i + 1] / slopes[i];
      const dist = alpha * alpha + beta * beta;
      if (dist > 9) {
        const tau = 3 / Math.sqrt(dist);
        tangents[i] = tau * alpha * slopes[i];
        tangents[i + 1] = tau * beta * slopes[i];
      }
    }
  }

  let d = `M ${points[0].x.toFixed(2)} ${points[0].y.toFixed(2)}`;
  for (let i = 0; i < n - 1; i += 1) {
    const seg = dx[i] / 3;
    const cp1x = points[i].x + seg;
    const cp1y = points[i].y + tangents[i] * seg;
    const cp2x = points[i + 1].x - seg;
    const cp2y = points[i + 1].y - tangents[i + 1] * seg;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${points[i + 1].x.toFixed(2)} ${points[i + 1].y.toFixed(2)}`;
  }

  return d;
}

function buildChartSeries(incomes, expenses, range) {
  const now = new Date();
  const currentMonthPrefix = toDateKey(now).slice(0, 7);
  const currentYearPrefix = String(now.getFullYear());

  if (range === "last7") {
    const buckets = [];
    for (let offset = 6; offset >= 0; offset -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - offset);
      const key = toDateKey(d);
      const weekdayIdx = (d.getDay() + 6) % 7;
      buckets.push({
        key,
        label: weekdayShortLabels[weekdayIdx],
        sublabel: shortDateFormatter.format(d),
        income: 0,
        expense: 0,
      });
    }
    const map = new Map(buckets.map((b) => [b.key, b]));
    incomes.forEach((item) => {
      const b = map.get(item.date);
      if (b) b.income += getAmount(item);
    });
    expenses.forEach((item) => {
      const b = map.get(item.date);
      if (b) b.expense += getAmount(item);
    });
    return buckets;
  }

  if (range === "year") {
    const buckets = monthShortLabels.map((label, idx) => ({
      key: `${currentYearPrefix}-${String(idx + 1).padStart(2, "0")}`,
      label,
      sublabel: `${label} ${currentYearPrefix}`,
      income: 0,
      expense: 0,
    }));
    const map = new Map(buckets.map((b) => [b.key, b]));
    incomes.forEach((item) => {
      const b = map.get((item.date || "").slice(0, 7));
      if (b) b.income += getAmount(item);
    });
    expenses.forEach((item) => {
      const b = map.get((item.date || "").slice(0, 7));
      if (b) b.expense += getAmount(item);
    });
    return buckets;
  }

  const buckets = weekdayShortLabels.map((label, idx) => ({
    key: String(idx),
    label,
    sublabel: range === "month" ? `${label}s this month` : `All ${label}s`,
    income: 0,
    expense: 0,
  }));

  incomes.forEach((item) => {
    if (range === "month" && !(item.date || "").startsWith(currentMonthPrefix)) {
      return;
    }
    const d = parseLocalDate(item.date);
    const weekdayIdx = (d.getDay() + 6) % 7;
    buckets[weekdayIdx].income += getAmount(item);
  });

  expenses.forEach((item) => {
    if (range === "month" && !(item.date || "").startsWith(currentMonthPrefix)) {
      return;
    }
    const d = parseLocalDate(item.date);
    const weekdayIdx = (d.getDay() + 6) % 7;
    buckets[weekdayIdx].expense += getAmount(item);
  });

  return buckets;
}

function CircularMetricRing({ label, value, percent, strokeColor }) {
  const clamped = Math.max(0, Math.min(Math.round(percent) || 0, 100));
  const radius = 27;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex items-center justify-between gap-4 py-1 sm:px-3 first:sm:pl-0 last:sm:pr-0">
      <div className="min-w-0">
        <p className="text-xs font-medium text-[var(--mw-text-muted)]">
          {label}
        </p>
        <p className="mt-1.5 truncate text-2xl font-extrabold tracking-tight text-[var(--mw-text)]">
          {value}
        </p>
      </div>

      <div className="relative flex h-[68px] w-[68px] shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 68 68"
          className="h-full w-full -rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke="var(--mw-track)"
            strokeWidth="6"
          />
          <circle
            cx="34"
            cy="34"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="6"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute text-[11px] font-semibold text-[var(--mw-text-muted)]">
          {clamped}%
        </span>
      </div>
    </div>
  );
}

function Dashboard() {
  const { user } = useAuth();
  const { incomes, expenses, savingsGoals, currentBalance } = useFinance();

  const defaultRange = useMemo(() => {
    const monthPrefix = toDateKey(new Date()).slice(0, 7);
    const hasMonth =
      incomes.some((i) => (i.date || "").startsWith(monthPrefix)) ||
      expenses.some((e) => (e.date || "").startsWith(monthPrefix));
    if (hasMonth) return "month";
    const yearPrefix = String(new Date().getFullYear());
    const hasYear =
      incomes.some((i) => (i.date || "").startsWith(yearPrefix)) ||
      expenses.some((e) => (e.date || "").startsWith(yearPrefix));
    if (hasYear) return "year";
    return "all";
  }, [incomes, expenses]);

  const [chartRange, setChartRange] = useState(null);
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const [balanceMenuOpen, setBalanceMenuOpen] = useState(false);

  const activeRange = chartRange || defaultRange;

  const totalIncome = incomes.reduce(
    (sum, income) => sum + getAmount(income),
    0,
  );
  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + getAmount(expense),
    0,
  );
  const balance = Number(currentBalance) || 0;
  const totalCashFlow = totalIncome + totalExpenses;

  const incomeShare =
    totalCashFlow > 0 ? (totalIncome / totalCashFlow) * 100 : 0;
  const expenseShare =
    totalCashFlow > 0 ? (totalExpenses / totalCashFlow) * 100 : 0;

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

  const clearedIncome = incomes
    .filter((item) => item.status === "cleared")
    .reduce((sum, item) => sum + getAmount(item), 0);
  const clearedIncomePct =
    totalIncome > 0 ? Math.round((clearedIncome / totalIncome) * 100) : 0;

  const clearedExpenses = expenses
    .filter((item) => item.status === "cleared")
    .reduce((sum, item) => sum + getAmount(item), 0);
  const clearedExpensePct =
    totalExpenses > 0 ? Math.round((clearedExpenses / totalExpenses) * 100) : 0;

  const groupedRecentTransactions = useMemo(() => {
    const combined = [
      ...incomes.map((item) => ({ ...item, type: "income" })),
      ...expenses.map((item) => ({ ...item, type: "expense" })),
    ]
      .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .slice(0, 6);

    const groups = [];
    combined.forEach((tx) => {
      const label = getDateGroupLabel(tx.date);
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.label === label) {
        lastGroup.items.push(tx);
      } else {
        groups.push({ label, items: [tx] });
      }
    });
    return groups;
  }, [incomes, expenses]);

  const chartBuckets = useMemo(
    () => buildChartSeries(incomes, expenses, activeRange),
    [incomes, expenses, activeRange],
  );

  const maxBucketVal = Math.max(
    ...chartBuckets.flatMap((b) => [b.income, b.expense]),
    0,
  );
  const yMax = getNiceScaleMax(maxBucketVal);
  const yTicks = [0, 1, 2, 3, 4, 5, 6].map((step) => (yMax / 6) * step);

  const svgWidth = 660;
  const svgHeight = 250;
  const padLeft = 42;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 34;
  const plotW = svgWidth - padLeft - padRight;
  const plotH = svgHeight - padTop - padBottom;
  const baselineY = padTop + plotH;

  const incomePoints = chartBuckets.map((b, idx) => ({
    x:
      padLeft +
      (chartBuckets.length > 1
        ? (idx / (chartBuckets.length - 1)) * plotW
        : plotW / 2),
    y: baselineY - (b.income / yMax) * plotH,
  }));

  const expensePoints = chartBuckets.map((b, idx) => ({
    x:
      padLeft +
      (chartBuckets.length > 1
        ? (idx / (chartBuckets.length - 1)) * plotW
        : plotW / 2),
    y: baselineY - (b.expense / yMax) * plotH,
  }));

  const incomeLinePath = computeMonotoneControlPoints(incomePoints);
  const incomeAreaPath = incomeLinePath
    ? `${incomeLinePath} L ${incomePoints[incomePoints.length - 1].x.toFixed(2)} ${baselineY} L ${incomePoints[0].x.toFixed(2)} ${baselineY} Z`
    : "";

  const expenseLinePath = computeMonotoneControlPoints(expensePoints);
  const expenseAreaPath = expenseLinePath
    ? `${expenseLinePath} L ${expensePoints[expensePoints.length - 1].x.toFixed(2)} ${baselineY} L ${expensePoints[0].x.toFixed(2)} ${baselineY} Z`
    : "";

  const hoveredBucket =
    hoveredIdx !== null && chartBuckets[hoveredIdx]
      ? chartBuckets[hoveredIdx]
      : null;

  return (
    <main className="min-h-screen bg-[var(--mw-bg)] px-4 pb-10 pt-24 sm:px-7 md:ml-20 xl:px-10">
      <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_21.5rem] xl:grid-rows-[auto_1fr] xl:gap-x-8 xl:gap-y-7">
        {/* 1st on Mobile, Top-Right on Desktop: My Balance */}
        <section
          aria-label="Account balance"
          className="xl:col-start-2 xl:row-start-1"
        >
          <div className="relative mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--mw-text)]">
              My Balance
            </h2>
            <button
              type="button"
              onClick={() => setBalanceMenuOpen((prev) => !prev)}
              aria-label="Quick finance actions"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {balanceMenuOpen && (
              <div className="mw-card absolute right-0 top-9 z-30 w-44 p-1.5 shadow-2xl">
                <Link
                  to="/income"
                  onClick={() => setBalanceMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
                >
                  Manage Income
                </Link>
                <Link
                  to="/expense"
                  onClick={() => setBalanceMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
                >
                  Manage Expenses
                </Link>
                <Link
                  to="/savings-goals"
                  onClick={() => setBalanceMenuOpen(false)}
                  className="block rounded-xl px-3 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
                >
                  Savings Goals
                </Link>
              </div>
            )}
          </div>

          {/* Layered Purple-Rose Gradient Balance Card */}
          <div className="relative pt-2">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 -top-0.5 bottom-1 rotate-[4deg] rounded-[26px] bg-gradient-to-br from-[#6d67b8]/55 via-[#9a6eb8]/50 to-[#d46f99]/60"
            />

            <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#838cf5] via-[#a989ec] to-[#e58cb3] p-5 text-white shadow-[0_20px_40px_-18px_rgba(169,137,236,0.5)] sm:p-6">
              <svg
                aria-hidden="true"
                viewBox="0 0 320 180"
                fill="none"
                className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
              >
                <path
                  d="M -20 35 C 90 10, 190 95, 340 65"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
                <path
                  d="M -20 85 C 110 45, 200 135, 340 110"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
              </svg>

              <div className="relative z-10">
                <p className="text-xs font-medium text-white/80">Balance</p>
                <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-white">
                  {currency.format(balance)}
                </p>

                <div className="mt-8 flex items-center justify-between gap-2 sm:mt-9">
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold tracking-wide text-white/90">
                      {user?.username || "Account"} •{" "}
                      {incomes.length + expenses.length} records
                    </p>
                  </div>

                  <svg
                    aria-hidden="true"
                    viewBox="0 0 36 22"
                    className="h-5 w-8 shrink-0 text-white/85"
                    fill="none"
                  >
                    <circle
                      cx="13"
                      cy="11"
                      r="8.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                    <circle
                      cx="23"
                      cy="11"
                      r="8.5"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2nd on Mobile, Left Main Column on Desktop */}
        <div className="flex min-w-0 flex-col gap-6 xl:col-start-1 xl:row-span-2 xl:row-start-1">
          {/* 1. Top 3-Ring Metrics Card */}
          <section
            aria-label="Financial summary rings"
            className="mw-card p-6 sm:px-8 sm:py-6"
          >
            <div className="grid grid-cols-1 gap-5 divide-y divide-[var(--mw-border)] sm:grid-cols-3 sm:gap-4 sm:divide-x sm:divide-y-0">
              <CircularMetricRing
                label="Total Income"
                value={formatSmartMoney(totalIncome)}
                percent={incomeShare}
                strokeColor="#ec7195"
              />
              <CircularMetricRing
                label="Total Expense"
                value={formatSmartMoney(totalExpenses)}
                percent={expenseShare}
                strokeColor="#858df4"
              />
              <CircularMetricRing
                label="Total Saved"
                value={formatSmartMoney(totalSaved)}
                percent={savingsProgress}
                strokeColor="#a88beb"
              />
            </div>
          </section>

          {/* 2. Smooth Dual Area Wave Chart: Income vs Expense */}
          <section
            aria-label="Income and expense wave chart"
            className="mw-card flex flex-col p-6 sm:p-7"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-5 text-xs font-semibold text-[var(--mw-text-secondary)]">
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ec7195]" />
                  Income
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#858df4]" />
                  Expense
                </span>
                {hoveredBucket && (
                  <span className="hidden rounded-lg bg-[var(--mw-surface-pill)] px-2.5 py-1 text-[11px] font-medium text-[var(--mw-text-muted)] sm:inline-flex sm:items-center sm:gap-2">
                    <strong className="text-[var(--mw-text)]">
                      {hoveredBucket.sublabel}:
                    </strong>
                    <span className="font-bold text-[var(--mw-pink-text)]">
                      +{currency.format(hoveredBucket.income)}
                    </span>
                    <span className="font-bold text-[var(--mw-blue-text)]">
                      -{currency.format(hoveredBucket.expense)}
                    </span>
                  </span>
                )}
              </div>

              <div className="relative">
                <select
                  aria-label="Select chart period"
                  value={activeRange}
                  onChange={(event) => setChartRange(event.target.value)}
                  className="appearance-none rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-pill)] py-2 pl-3.5 pr-8 text-xs font-semibold text-[var(--mw-text-secondary)] outline-none transition hover:border-[#ec7195]/50 focus:border-[#ec7195]"
                >
                  <option value="last7">Last 7 days</option>
                  <option value="month">This month</option>
                  <option value="year">This year</option>
                  <option value="all">All records</option>
                </select>
                <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--mw-text-muted)]" />
              </div>
            </div>

            <div className="relative w-full overflow-hidden">
              <svg
                viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                className="h-auto w-full select-none overflow-visible"
                role="img"
                aria-label="Income versus Expense area chart"
                onMouseLeave={() => setHoveredIdx(null)}
              >
                <defs>
                  <linearGradient id="mwIncomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ec7195" stopOpacity="0.58" />
                    <stop offset="65%" stopColor="#ec7195" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#ec7195" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="mwExpenseFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#858df4" stopOpacity="0.62" />
                    <stop offset="70%" stopColor="#858df4" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#858df4" stopOpacity="0.0" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines + Y-Axis Labels */}
                {yTicks.map((tickValue, idx) => {
                  const y = baselineY - (tickValue / yMax) * plotH;
                  return (
                    <g key={idx}>
                      <line
                        x1={padLeft}
                        y1={y}
                        x2={svgWidth - padRight}
                        y2={y}
                        stroke="var(--mw-grid)"
                        strokeWidth="1"
                      />
                      <text
                        x={padLeft - 12}
                        y={y + 4}
                        textAnchor="end"
                        fill="var(--mw-text-subtle)"
                        fontSize="11"
                        fontWeight="600"
                      >
                        {formatAxisTick(tickValue)}
                      </text>
                    </g>
                  );
                })}

                {/* Income Wave Fill + Stroke */}
                {incomeAreaPath && (
                  <path d={incomeAreaPath} fill="url(#mwIncomeFill)" />
                )}
                {incomeLinePath && (
                  <path
                    d={incomeLinePath}
                    fill="none"
                    stroke="#ec7195"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}

                {/* Expense Wave Fill + Stroke */}
                {expenseAreaPath && (
                  <path d={expenseAreaPath} fill="url(#mwExpenseFill)" />
                )}
                {expenseLinePath && (
                  <path
                    d={expenseLinePath}
                    fill="none"
                    stroke="#858df4"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />
                )}

                {/* Hovered Guide Line & Dots */}
                {hoveredIdx !== null && incomePoints[hoveredIdx] && (
                  <g>
                    <line
                      x1={incomePoints[hoveredIdx].x}
                      y1={padTop}
                      x2={incomePoints[hoveredIdx].x}
                      y2={baselineY}
                      stroke="var(--mw-border-strong)"
                      strokeDasharray="3 3"
                    />
                    <circle
                      cx={incomePoints[hoveredIdx].x}
                      cy={incomePoints[hoveredIdx].y}
                      r="4.5"
                      fill="#ec7195"
                      stroke="var(--mw-surface)"
                      strokeWidth="2"
                    />
                    <circle
                      cx={expensePoints[hoveredIdx].x}
                      cy={expensePoints[hoveredIdx].y}
                      r="4.5"
                      fill="#858df4"
                      stroke="var(--mw-surface)"
                      strokeWidth="2"
                    />
                  </g>
                )}

                {/* X-Axis Labels + Interactive Hover Columns */}
                {chartBuckets.map((bucket, idx) => {
                  const x = incomePoints[idx].x;
                  const colW = plotW / Math.max(chartBuckets.length - 1, 1);
                  return (
                    <g key={bucket.key}>
                      <text
                        x={x}
                        y={svgHeight - 6}
                        textAnchor="middle"
                        fill={
                          hoveredIdx === idx
                            ? "var(--mw-text)"
                            : "var(--mw-text-subtle)"
                        }
                        fontSize="11"
                        fontWeight="600"
                      >
                        {bucket.label}
                      </text>
                      <rect
                        x={x - colW / 2}
                        y={padTop}
                        width={colW}
                        height={plotH + 24}
                        fill="transparent"
                        className="cursor-pointer"
                        onMouseEnter={() => setHoveredIdx(idx)}
                      />
                    </g>
                  );
                })}
              </svg>

              {maxBucketVal === 0 && (
                <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                  <span className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface)]/95 px-4 py-2 text-xs font-medium text-[var(--mw-text-muted)] shadow-sm">
                    No income or expenses recorded in this period yet.
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* 3. Bottom 2 Horizontal Progress Cards (Cleared Income & Cleared Expense) */}
          <section
            aria-label="Cleared cash flow status"
            className="grid grid-cols-1 gap-6 md:grid-cols-2"
          >
            <article className="mw-card flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--mw-text-muted)]">
                  Cleared Income
                </span>
                <TrendingUp className="h-4 w-4 text-[var(--mw-text-subtle)]" />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="text-3xl font-extrabold tracking-tight text-[var(--mw-text)]">
                  {formatSmartMoney(clearedIncome)}
                </h3>
                <span className="text-xs font-bold text-[var(--mw-positive)]">
                  {clearedIncomePct}%
                </span>
              </div>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[var(--mw-track)]">
                <div
                  className="h-full rounded-full bg-[#858df4] transition-all duration-500"
                  style={{ width: `${Math.min(clearedIncomePct, 100)}%` }}
                />
              </div>
            </article>

            <article className="mw-card flex flex-col justify-between p-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--mw-text-muted)]">
                  Cleared Expense
                </span>
                <TrendingUp className="h-4 w-4 text-[var(--mw-text-subtle)]" />
              </div>

              <div className="mt-4 flex items-baseline justify-between gap-3">
                <h3 className="text-3xl font-extrabold tracking-tight text-[var(--mw-text)]">
                  {formatSmartMoney(clearedExpenses)}
                </h3>
                <span className="text-xs font-bold text-[var(--mw-positive)]">
                  {clearedExpensePct}%
                </span>
              </div>

              <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-[var(--mw-track)]">
                <div
                  className="h-full rounded-full bg-[#ec7195] transition-all duration-500"
                  style={{ width: `${Math.min(clearedExpensePct, 100)}%` }}
                />
              </div>
            </article>
          </section>
        </div>

        {/* 3rd on Mobile, Bottom-Right on Desktop: Date-Grouped Recent Transactions */}
        <section
          aria-label="Recent transactions"
          className="flex flex-col xl:col-start-2 xl:row-start-2"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[var(--mw-text)]">
              Recent Transactions
            </h2>
            <Link
              to="/reports"
              title="View all in Reports"
              aria-label="View all transactions in Reports"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
            >
              <MoreVertical className="h-4 w-4" />
            </Link>
          </div>

          {groupedRecentTransactions.length === 0 ? (
            <div className="mw-card-subtle p-6 text-center text-xs font-medium text-[var(--mw-text-muted)]">
              No transactions recorded yet.
            </div>
          ) : (
            <div className="space-y-5">
              {groupedRecentTransactions.map((group) => (
                <div key={group.label}>
                  <p className="mb-3 text-xs font-medium text-[var(--mw-text-subtle)]">
                    {group.label}
                  </p>
                  <div className="space-y-3">
                    {group.items.map((tx) => {
                      const IconComponent = getCategoryIcon(
                        tx.category,
                        tx.type,
                      );
                      return (
                        <div
                          key={`${tx.type}-${tx.id}`}
                          className="flex items-center justify-between gap-3 rounded-2xl px-1.5 py-1 transition hover:bg-[var(--mw-hover)]"
                        >
                          <div className="flex min-w-0 items-center gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] text-[var(--mw-text-muted)]">
                              <IconComponent
                                className="h-[18px] w-[18px]"
                                strokeWidth={1.8}
                              />
                            </div>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-[var(--mw-text)]">
                                {tx.title ||
                                  tx.name ||
                                  tx.category ||
                                  "Transaction"}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] font-medium capitalize text-[var(--mw-text-subtle)]">
                                {tx.category || tx.type} • {tx.status}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 text-sm font-bold ${
                              tx.type === "income"
                                ? "text-[var(--mw-positive)]"
                                : "text-[var(--mw-text)]"
                            }`}
                          >
                            {tx.type === "income" ? "+" : "-"}
                            {currency.format(getAmount(tx))}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
