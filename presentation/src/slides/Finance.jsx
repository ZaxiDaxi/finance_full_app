import React, { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "framer-motion";
import { MonitorPlay } from "lucide-react";
import { Heading, Code, Line } from "../components/UI";
const dollars = (amount) => "$" + amount.toLocaleString("en-US");
export function Savings() {
  return (
    <>
      <Heading
        kicker="Allocation transaction"
        title="Two limits govern every contribution"
      >
        Create a goal with a positive target. An optional opening contribution
        must fit both the target and the available balance.
      </Heading>
      <div className="cols">
        <div className="flow">
          <div>Validate a positive amount to two decimal places</div>
          <i>↓</i>
          <div>Lock the user row · load the owned goal</div>
          <i>↓</i>
          <div>Active goal and amount ≤ remaining target?</div>
          <aside> No → roll back · 400</aside>
          <i>↓ Yes</i>
          <div>Amount ≤ available balance?</div>
          <aside> No → roll back · 400</aside>
          <i>↓ Yes</i>
          <div className="text-mint">
            Insert allocation → update status → commit
          </div>
        </div>
        <div>
          <Code label="saving-goalController.js · updateSavingGoal">{`const balance = await readBalance(connection, userId);
if (allocation_amount > Number(balance.available_balance)) {
    await connection.rollback();
    return res.status(400).json({ error: 'Allocation exceeds available balance' });
}`}</Code>
          <Line title="Completion is exact">
            The controller compares integer cents. When the contribution matches
            the remaining target, it sets the status to completed.
          </Line>
        </div>
      </div>
    </>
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
