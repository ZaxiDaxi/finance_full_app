import React from "react";
import { Heading, Line, Code } from "../components/UI";
import { RequestFlow, ER, SignInFlow } from "../components/Diagrams";
export function Architecture() {
  return (
    <>
      <Heading kicker="Request lifecycle" title="Follow a protected request" />
      <RequestFlow />
      <div className="cols mt-6">
        <div>
          <Line title="At the HTTP boundary">
            server.js configures origin handling, JSON parsing, and error
            responses. Routers select the controller and attach middleware.
          </Line>
          <Line title="Inside the controller">
            The authenticated account supplies the user ID. Controllers validate
            input and execute SQL through the shared pool. Utilities handle
            dates, tokens, and balance math.
          </Line>
        </div>
        <Code label="Backend directory">
          {
            "backend/\n├─ server.js\n└─ src/\n   ├─ router/       controller/\n   ├─ middleware/   utils/\n   ├─ config/database.js\n   └─ database/     schema.sql, migrations/"
          }
        </Code>
      </div>
    </>
  );
}
export function Database() {
  return (
    <>
      <Heading
        kicker="Relational model"
        title="Eight tables, linked by ownership"
      >
        Each connection runs from a parent to zero or many child rows. Each
        foreign key identifies one parent, except the optional owner of a shared
        category.
      </Heading>
      <div className="er">
        <ER />
      </div>
      <div className="flex gap-8 text-[18px] text-muted">
        <span>
          <b>Ownership</b> · User deletion cascades.
        </span>
        <span>
          <b>Categories</b> · Referenced categories resist deletion.
        </span>
        <span>
          <b>Goals</b> · Deletion removes allocations.
        </span>
      </div>
    </>
  );
}
export function Auth() {
  return (
    <>
      <Heading
        kicker="Identity & access"
        title="How signing in protects your goals"
      />
      <div className="grid grid-cols-[1.15fr_1fr] gap-12">
        <SignInFlow />
        <div>
          <Line title="How does the app know it’s you?">
            When you sign in, MoneyWise checks your password. It checks your
            token again when the app asks for private data.
          </Line>
          <Line title="Which goals can you see?">
            When you change a goal, MoneyWise checks that it belongs to your
            account.
          </Line>
          <Line title="Do you need to sign in again?">
            When your token expires, your browser uses a refresh cookie to get a
            new one. Signing out ends that session.
          </Line>
        </div>
      </div>
    </>
  );
}
const endpoints = [
  ["Auth", "POST", "/auth/login", "Start session", "Public"],
  ["Income", "POST", "/income", "Record earnings", "Bearer"],
  ["Expenses", "DELETE", "/expense/:id", "Delete entry", "Bearer"],
  ["Categories", "GET", "/expense/categories", "List defaults + own", "Bearer"],
  ["Savings", "PATCH", "/saving-goals/:id", "Fund a goal", "Bearer"],
  ["Balance", "GET", "/balance", "Read totals", "Bearer"],
  ["Profile", "PUT", "/users/me/avatar", "Replace avatar", "Bearer"],
];
const colors = {
  GET: "text-cyan-300",
  POST: "text-mint",
  PATCH: "text-amber-300",
  DELETE: "text-rose-300",
  PUT: "text-violet-300",
};
export function Api() {
  return (
    <>
      <Heading kicker="API contracts" title="One API, organized by resource" />
      <div className="grid grid-cols-[1.6fr_1fr] gap-8">
        <div>
          <small>Representative routes · prefix /api</small>
          <div className="api-table">
            <table className="w-full text-left text-[18px]">
              <thead>
                <tr>
                  {["Feature", "Method & path", "Purpose", "Access"].map(
                    (t) => (
                      <th key={t}>{t}</th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {endpoints.map(([f, m, p, d, a]) => (
                  <tr key={p}>
                    <td>{f}</td>
                    <td>
                      <strong className={colors[m]}>{m}</strong>
                      <br />
                      <code>{p}</code>
                    </td>
                    <td>{d}</td>
                    <td>{a}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div>
          <Code label="PATCH /api/saving-goals/1">
            {'{ "allocation_amount": 350 }'}
          </Code>
          <div className="mt-4">
            <Code label="400 · expected JSON response">
              {
                '{\n  "error": "Allocation requires an active goal with enough remaining target"\n}'
              }
            </Code>
          </div>
          <p className="body mt-5">
            With $300 left to fund, a $350 contribution exceeds the remaining
            target.
          </p>
        </div>
      </div>
    </>
  );
}
