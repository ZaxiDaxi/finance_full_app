import React from "react";
import { LockKeyhole } from "lucide-react";
import { Heading, Code, Line } from "../components/UI";
import schema from "../data/schema.json";
export const methodClasses = {
  GET: "bg-cyan-300/10 text-cyan-300",
  POST: "bg-emerald-300/10 text-mint",
  PATCH: "bg-amber-300/10 text-amber-300",
  DELETE: "bg-rose-300/10 text-rose-300",
  PUT: "bg-violet-300/10 text-violet-300",
};
export function Method({ value }) {
  return <span className={"method " + methodClasses[value]}>{value}</span>;
}
export function ApiReference({ module: m }) {
  return (
    <>
      <Heading kicker="API reference" title={m.title}>
        {m.caption}
      </Heading>
      <table className="reference-table">
        <thead>
          <tr>
            {[
              "Method & endpoint",
              "Purpose",
              "Request",
              "Access",
              "Status",
            ].map((s) => (
              <th key={s}>{s}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {m.rows.map((r) => (
            <tr key={r.method + r.path}>
              <td className="whitespace-nowrap">
                <Method value={r.method} /> <code>{r.path}</code>
              </td>
              <td>{r.purpose}</td>
              <td>{r.input}</td>
              <td className="text-mint">{r.access}</td>
              <td className="whitespace-nowrap font-mono">{r.codes}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {m.example && (
        <div className="mt-5">
          <Code label={m.example[0]}>{m.example[1]}</Code>
        </div>
      )}
      {m.extra && <p className="lead mt-7">{m.extra}</p>}
      <p className="mt-4 text-[16px] text-muted">
        ? = optional input. Bearer routes also return 401 for missing or invalid
        credentials. Server failures can return 500.
      </p>
    </>
  );
}
// Each table lists all its attributes. Arrows terminate on the child entity.
const nodes = {
  users: [8, 130],
  categories: [318, 10],
  savings_goals: [318, 237],
  incomes: [638, 8],
  expenses: [638, 250],
  refresh_tokens: [993, 42],
  revoked_access_tokens: [993, 285],
  savings_allocations: [993, 420],
};
const edges = [
  "M268 158H282V55H316",
  "M268 175H296V277H316",
  "M268 188H608V48H636",
  "M608 188V288H636",
  "M578 62H636",
  "M578 75H595V310H636",
  "M578 387H610V492H991",
  "M268 198H278V227H951V80H991",
  "M951 227V320H991",
];
export function FullER() {
  return (
    <>
      <Heading
        kicker="Entity–relationship diagram · attribute view"
        title="Ownership and foreign keys"
      />
      <svg
        className="w-full max-h-[465px]"
        viewBox="0 0 1260 531"
        role="img"
        aria-label="Eight entities with all columns. Edges run from a parent to its dependent entities."
      >
        <defs>
          <marker
            id="erd-end"
            viewBox="0 0 12 12"
            refX="11"
            refY="6"
            markerWidth="8"
            markerHeight="8"
            orient="auto"
          >
            <path d="M0 1L11 6 0 11" stroke="#85ddb3" fill="none" />
          </marker>
        </defs>
        {edges.map((d) => (
          <path
            key={d}
            d={d}
            fill="none"
            stroke="#73ae99"
            strokeWidth="2"
            markerEnd="url(#erd-end)"
          />
        ))}
        {schema.map((t) => {
          const [x, y] = nodes[t.name];
          return (
            <g key={t.name} transform={`translate(${x} ${y})`}>
              <rect
                width="260"
                height={37 + t.columns.length * 18}
                rx="5"
                fill="#112125"
                stroke="#3a5b50"
              />
              <text x="12" y="23" fill="#87e7b7" fontWeight="600" fontSize="19">
                {t.name}
              </text>
              {t.columns.map((c, i) => (
                <text
                  key={c.name}
                  x="12"
                  y={47 + i * 18}
                  fill="#e1eeeb"
                  fontFamily="monospace"
                  fontSize="15"
                >
                  {c.name}
                  <tspan dx="9" fill="#87e7b7">
                    {[
                      ...c.keys.filter((k) => k !== "AI"),
                      ...t.links
                        .filter((l) => l.column === c.name)
                        .map(() => "FK"),
                    ].join(" ")}
                  </tspan>
                </text>
              ))}
            </g>
          );
        })}
      </svg>
      <p className="mt-3 text-[18px] text-muted">
        Parent → zero or many children. Each child has one referenced parent per
        FK. Shared categories may have no user.
      </p>
    </>
  );
}
export function AccessDetail() {
  return (
    <>
      <Heading
        kicker="Authorization & middleware"
        title="Identity travels with the request"
      />
      <div className="cols">
        <div>
          <LockKeyhole className="text-mint" />
          <Line title="Verify the session">
            requireAuth verifies the JWT signature and expiry, checks the
            revocation hash, and loads the account from MySQL.
          </Line>
          <Line title="Select the owned resource">
            The controller takes userId from req.user. Goal reads add the goal
            ID to an existing owner predicate. A missing or foreign goal returns
            404.
          </Line>
        </div>
        <div>
          <Code label="authMiddleware.js · verified request">
            {
              "req.user = user;\nreq.accessToken = token;\nreq.tokenPayload = tokenPayload;\nreturn next();"
            }
          </Code>
          <Line title="A review finding">
            GET /api/incomes authenticates the caller, then selects every income
            row. The singular GET /api/income includes an owner filter.
          </Line>
        </div>
      </div>
    </>
  );
}
export function Release() {
  return (
    <>
      <Heading kicker="Savings lifecycle" title="Releasing a funded goal" />
      <div className="cols">
        <div>
          <Line title="Read and lock">
            The controller locks the user row and reads the owned goal with its
            summed allocations.
          </Line>
          <Line title="Confirm the release">
            A funded, uncleared goal returns 409 until the request includes
            transfer_to_balance set to true.
          </Line>
          <Line title="Commit the deletion">
            The foreign key cascades to allocations. The next balance read
            excludes those reserves.
          </Line>
        </div>
        <div>
          <Code label="DELETE /api/saving-goals/1 · JSON">
            {'{ "transfer_to_balance": true }'}
          </Code>
          <div className="mt-4">
            <Code label="200 · example response">
              {JSON.stringify(
                {
                  message: "Saving goal deleted successfully",
                  data: { id: 1, transferred_amount: "500.00" },
                },
                null,
                2,
              )}
            </Code>
          </div>
        </div>
      </div>
    </>
  );
}
