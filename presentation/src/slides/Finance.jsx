import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { MonitorPlay } from "lucide-react";
import { Heading, Code, Line } from "../components/UI";
const dollars = (amount) => "$" + amount.toLocaleString("en-US");

const allocationCases = [
  {
    id: "example",
    pill: "$300 gap example",
    cash: 500,
    amount: null,
    added: 0,
    status: "active",
    outcome: "ready",
    bridgeTop: "contribution",
    bridgeSub: "1 SQL tx · FOR UPDATE",
  },
  {
    id: "partial",
    pill: "+$100 valid",
    cash: 500,
    amount: 100,
    added: 100,
    status: "active",
    outcome: "commit",
    bridgeTop: "+$100 · 10,000¢",
    bridgeSub: "COMMIT · reserves $100",
  },
  {
    id: "complete",
    pill: "+$300 completes",
    cash: 500,
    amount: 300,
    added: 300,
    status: "completed",
    outcome: "complete",
    bridgeTop: "+$300 · 30,000¢",
    bridgeSub: "30,000¢ === 30,000¢ · COMMIT",
  },
  {
    id: "limit1",
    pill: "+$350 > gap (400)",
    cash: 500,
    amount: 350,
    added: 0,
    status: "active",
    outcome: "limit1",
    bridgeTop: "+$350 · blocked",
    bridgeSub: "ROLLBACK · > $300 gap",
  },
  {
    id: "limit2",
    pill: "> cash (400)",
    cash: 150,
    amount: 250,
    added: 0,
    status: "active",
    outcome: "limit2",
    bridgeTop: "+$250 · blocked",
    bridgeSub: "ROLLBACK · > $150 cash",
  },
];

export function Savings() {
  const [selected, setSelected] = useState("example");
  const reduce = useReducedMotion();
  const active =
    allocationCases.find((c) => c.id === selected) || allocationCases[0];

  const target = 500,
    baseSaved = 200,
    remainingAfter = target - baseSaved - active.added,
    cashAfter = active.cash - active.added,
    isRollback = active.outcome === "limit1" || active.outcome === "limit2",
    isCommitted = active.outcome === "commit" || active.outcome === "complete";

  const stepClass = (step) => {
    if (active.outcome === "ready") {
      if (step === 3) return "step-limit1";
      if (step === 4) return "step-limit2";
      if (step === 5) return "text-mint";
      return "";
    }
    if (active.outcome === "limit1") {
      if (step < 3) return "step-pass";
      if (step === 3) return "step-fail";
      return "step-dim";
    }
    if (active.outcome === "limit2") {
      if (step < 4) return "step-pass";
      if (step === 4) return "step-fail";
      return "step-dim";
    }
    if (step < 5) return "step-pass";
    return "step-commit";
  };

  return (
    <div className="savings-slide">
      <Heading
        kicker="Allocation transaction"
        title="Two limits govern every contribution"
      />

      <div className="mb-4 rounded-md border border-line bg-[#101d21]/90 px-5 py-3">
        <div className="mb-2.5 flex items-center justify-between gap-4">
          <span className="font-mono text-[13px] font-medium tracking-[.08em] uppercase text-mint">
            Concrete example · $500 goal ($200 reserved, $300 remaining gap)
          </span>
          <div
            className="flex items-center gap-1.5"
            role="group"
            aria-label="Trace a contribution scenario"
          >
            {allocationCases.map((c) => {
              const current = c.id === active.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={current}
                  onClick={() => setSelected(c.id)}
                  className={
                    "rounded border px-2.5 py-0.5 font-mono text-[13px] transition-colors " +
                    (current
                      ? c.id === "limit1" || c.id === "limit2"
                        ? "border-rose-300 bg-rose-400/15 text-rose-200"
                        : "border-mint bg-mint text-[#12241e] font-semibold"
                      : "border-line bg-white/[.02] text-muted hover:bg-white/10 hover:text-white")
                  }
                >
                  {c.pill}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-[1fr_220px_1.55fr] items-center gap-4">
          <div
            className={
              "rounded border px-4 py-2.5 transition-colors " +
              (active.outcome === "limit2"
                ? "border-rose-400/70 bg-rose-400/[.07]"
                : "border-cyan-300/30 bg-cyan-300/[.04]")
            }
          >
            <div className="flex items-center justify-between font-mono text-[12px]">
              <span className="uppercase tracking-wider text-cyan-300">
                Available balance
              </span>
              <span
                className={
                  active.outcome === "limit2"
                    ? "text-rose-300 font-semibold"
                    : "text-muted"
                }
              >
                Limit 2 cap
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-2">
              {active.added > 0 ? (
                <>
                  <span className="text-[22px] text-muted line-through">
                    {dollars(active.cash)}
                  </span>
                  <span className="text-mint">→</span>
                  <span className="text-[30px] font-semibold leading-none tracking-tight text-cyan-200">
                    {dollars(cashAfter)}
                  </span>
                </>
              ) : (
                <span className="text-[30px] font-semibold leading-none tracking-tight text-white">
                  {dollars(active.cash)}
                </span>
              )}
              <span className="text-[15px] text-muted">spendable cash</span>
            </div>
          </div>

          <div className="text-center font-mono">
            <div
              className={
                "inline-block rounded px-2 py-0.5 text-[13px] " +
                (isRollback
                  ? "bg-rose-400/15 text-rose-200"
                  : isCommitted
                    ? "bg-mint/15 text-mint"
                    : "bg-white/[.06] text-slate-200")
              }
            >
              {active.bridgeTop}
            </div>
            <svg
              viewBox="0 0 210 24"
              className="my-0.5 h-6 w-full"
              aria-hidden="true"
            >
              {isRollback ? (
                <>
                  <path
                    d="M10 12 H138"
                    stroke="#fda4af"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                    fill="none"
                  />
                  <path
                    d="M142 6 L154 18 M154 6 L142 18"
                    stroke="#fda4af"
                    strokeWidth="2.2"
                  />
                  <path
                    d="M130 17 Q85 24 34 17"
                    stroke="#fde68a"
                    strokeWidth="1.6"
                    fill="none"
                  />
                  <path d="M36 13 L28 17 L37 20 Z" fill="#fde68a" />
                </>
              ) : (
                <>
                  <motion.path
                    key={active.id}
                    d="M10 12 H194"
                    stroke="#87e7b7"
                    strokeWidth="2.2"
                    fill="none"
                    initial={{ pathLength: reduce ? 1 : 0.25 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: reduce ? 0 : 0.28 }}
                  />
                  <path d="M191 6 L203 12 L191 18 Z" fill="#87e7b7" />
                </>
              )}
            </svg>
            <div
              className={
                "text-[12px] " +
                (isRollback
                  ? "text-amber-200"
                  : isCommitted
                    ? "text-mint"
                    : "text-muted")
              }
            >
              {active.bridgeSub}
            </div>
          </div>

          <div
            className={
              "rounded border px-4 py-2.5 transition-colors " +
              (active.outcome === "limit1"
                ? "border-rose-400/70 bg-rose-400/[.07]"
                : active.status === "completed"
                  ? "border-mint/70 bg-mint/[.06]"
                  : "border-line bg-white/[.02]")
            }
          >
            <div className="mb-1.5 flex items-center justify-between font-mono text-[12px]">
              <span className="uppercase tracking-wider text-mint">
                Savings goal · $500 target
              </span>
              <span
                className={
                  "rounded px-2 py-0.5 text-[11px] uppercase " +
                  (active.status === "completed"
                    ? "bg-mint font-semibold text-[#12241e]"
                    : "bg-white/10 text-slate-200")
                }
              >
                status: {active.status}
              </span>
            </div>
            <div className="flex h-8 w-full overflow-hidden rounded border border-line bg-[#0b1417] font-mono text-[13px]">
              <div
                style={{ width: "40%" }}
                className="flex items-center justify-center border-r border-mint/30 bg-emerald-400/20 font-medium text-mint"
              >
                $200 reserved
              </div>
              {active.added > 0 && (
                <motion.div
                  initial={{ width: reduce ? (active.added / target) * 100 + "%" : 0 }}
                  animate={{ width: (active.added / target) * 100 + "%" }}
                  transition={{ duration: reduce ? 0 : 0.28 }}
                  className="flex items-center justify-center overflow-hidden whitespace-nowrap bg-mint font-semibold text-[#10231c]"
                >
                  +{dollars(active.added)}
                </motion.div>
              )}
              {remainingAfter > 0 && (
                <div
                  style={{ width: (remainingAfter / target) * 100 + "%" }}
                  className={
                    "flex items-center justify-center whitespace-nowrap border-l border-dashed " +
                    (active.outcome === "limit1"
                      ? "border-rose-300/60 bg-rose-400/15 text-rose-200 font-semibold"
                      : "border-amber-300/45 bg-amber-300/[.08] text-amber-200")
                  }
                >
                  {dollars(remainingAfter)} gap
                  {remainingAfter === 300 ? " · Limit 1 max" : " left"}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-[1.04fr_1fr] gap-10">
        <div className="flow compact-flow">
          <div className={stepClass(1)}>
            <span className="mr-2 font-mono text-[15px] text-mint">1.</span>
            Validate positive amount (up to 2 decimal places)
          </div>
          <i>↓</i>
          <div className={stepClass(2)}>
            <span className="mr-2 font-mono text-[15px] text-mint">2.</span>
            Lock user row (<code>FOR UPDATE</code>) · load owned goal
          </div>
          <i>↓</i>
          <div className={stepClass(3)}>
            <span className="mr-2 font-mono text-[15px] text-amber-200">
              3.
            </span>
            <b>Limit 1:</b> Active &amp; amount ≤{" "}
            <span className="text-amber-200">$300 remaining gap</span>?
          </div>
          <aside className={active.outcome === "limit1" ? "aside-fail" : ""}>
            No → roll back · 400
          </aside>
          <i>↓ Yes</i>
          <div className={stepClass(4)}>
            <span className="mr-2 font-mono text-[15px] text-cyan-300">4.</span>
            <b>Limit 2:</b> Amount ≤{" "}
            <span className="text-cyan-200">available_balance</span> (cash)?
          </div>
          <aside className={active.outcome === "limit2" ? "aside-fail" : ""}>
            No → roll back · 400
          </aside>
          <i>↓ Yes</i>
          <div className={stepClass(5)}>
            <span className="mr-2 font-mono text-[15px]">5.</span>
            Insert allocation → update status → commit
          </div>
        </div>

        <div
          className={
            "savings-code " + (active.outcome === "limit2" ? "error" : "")
          }
        >
          <Code label="saving-goalController.js · updateSavingGoal">{`const balance = await readBalance(connection, userId);
if (allocation_amount > Number(balance.available_balance)) {
  await connection.rollback();
  return res.status(400).json({
    error: 'Allocation exceeds available balance'
  });
}`}</Code>
          <div className="mt-3 border-t border-line pt-2.5">
            <div className="flex items-center justify-between gap-3">
              <h3>Completion is exact</h3>
              <span
                className={
                  "rounded border px-2 py-0.5 font-mono text-[13px] " +
                  (active.outcome === "complete"
                    ? "border-mint bg-mint/15 text-mint"
                    : "border-line text-muted")
                }
              >
                cents === remainingCents → completed
              </span>
            </div>
            <p className="mt-1 text-[17.5px] leading-snug text-muted">
              The controller compares integer cents (<code>30000 === 30000</code>
              ) to avoid float rounding bugs, marking the goal{" "}
              <code className="text-mint">completed</code> when a{" "}
              <strong className="font-medium text-white">$300</strong>{" "}
              contribution fills the remaining target.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
function Counter({ value }) {
  const ref = useRef(null),
    reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const control = animate(0, value, {
      duration: 0.38,
      onUpdate: (v) => {
        if (ref.current) ref.current.textContent = dollars(Math.round(v));
      },
    });
    return () => control.stop();
  }, [value, reduce]);
  return <span ref={ref}>{dollars(value)}</span>;
}
export function Balance() {
  return (
    <>
      <Heading
        kicker="Financial business rule"
        title="The balance you can spend"
      >
        Available balance = total income − total expenses − reserved savings
      </Heading>
      <div className="grid grid-cols-4 gap-5 border-y border-line py-8">
        {[
          ["Income", 1000],
          ["− Expenses", 300],
          ["− Reserved savings", 200],
          ["= Available balance", 500],
        ].map(([label, n], i) => (
          <div key={label}>
            <small>{label}</small>
            <div
              className={
                "text-[68px] tracking-tight " + (i === 3 ? "text-mint" : "")
              }
            >
              <Counter value={n} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-3 gap-9">
        <Line title="Aggregate the ledger">
          SQL sums the user’s incomes and expenses, then joins allocations to
          their goals. Empty totals default to zero.
        </Line>
        <Line title="Reserve each contribution">
          A goal’s target alone costs nothing. Its allocations reduce available
          funds, and each new allocation must fit the remaining balance.
        </Line>
        <Line title="Release explicitly">
          The query excludes cleared goals. Completed goals still count.
          Deleting a funded goal requires confirmation to release its savings.
        </Line>
      </div>
    </>
  );
}
export function Demo() {
  return (
    <div className="flex h-full items-center justify-center">
      <a
        href={import.meta.env.VITE_APP_URL || "http://localhost:5173"}
        target="_blank"
        rel="noreferrer"
        title="Open MoneyWise for the live demo"
        aria-label="Open MoneyWise for the live demo"
        className="rounded-xl p-6 text-mint transition-colors hover:bg-white/5"
      >
        <MonitorPlay size={100} strokeWidth={1.25} />
      </a>
    </div>
  );
}
export function Conclusion() {
  return (
    <>
      <Heading kicker="Conclusion" title="What we learned building MoneyWise" />
      <div className="cols">
        <Line title="Finding a shared database">
          One of our hardest tasks was finding a free cloud server where
          everyone on the team could work with the same MySQL database.
        </Line>
        <Line title="Giving admins a separate role">
          We plan to add roles for users and admins. Only admins should be able
          to view the full list of people registered on MoneyWise.
        </Line>
      </div>
      <p className="quote mt-10">
        MoneyWise helps people see what they can spend after expenses and
        savings.
      </p>
    </>
  );
}

export function Closing() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <h1 className="text-[100px] font-semibold leading-none tracking-tight">Thank you<span className="text-mint">.</span></h1>
      <p className="mt-6 text-4xl text-mint">Questions?</p>
    </div>
  );
}
