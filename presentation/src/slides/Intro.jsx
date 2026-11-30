import React from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  Layers3,
  Target,
  Wallet,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { TechnologyMark } from "../components/TechnologyMark";
import Banknote from "../components/Banknote";
import { Heading, Line } from "../components/UI";
export function Title() {
  return (
    <div className="title-layout grid h-full grid-cols-[1.1fr_1fr] items-center gap-4">
      <div>
        <div className="eyebrow mb-7 flex items-center gap-3">
          <span className="h-px w-9 bg-mint" />
          Backend Development Final Project
        </div>
        <h1 className="text-[108px] font-semibold leading-none tracking-[-.085em]">
          MoneyWise<span className="text-mint">.</span>
        </h1>
        <p className="mt-3 text-[42px] font-light tracking-tight">
          Personal Financial Tracker
        </p>
        <p className="lead my-7 max-w-[530px]">
          Beyond tracking expenses — understanding what you can actually afford.
        </p>
        <div className="flex gap-2">
          {["Node.js", "Express", "MySQL"].map((x) => (
            <span className="chip" key={x}>
              <TechnologyMark name={x} />
              {x}
            </span>
          ))}
        </div>
        <div className="mt-7 space-y-4">
          <div>
            <small>Presented by</small>
            <ul className="space-y-0.5 text-lg font-medium leading-tight">
              <li className="text-emerald-300">Drarith PISETH</li>
              <li className="text-sky-300">Teng HUN</li>
              <li className="text-amber-300">Sok Panha KOU</li>
            </ul>
          </div>
          <div>
            <small>University</small>
            American University of Phnom Penh
          </div>
        </div>
      </div>
      <Banknote />
    </div>
  );
}
export function Problem() {
  return (
    <>
      <Heading
        kicker="Problem & objectives"
        title="What can I actually spend?"
      />
      <div className="cols">
        <blockquote className="quote">
          “How much money can I still spend after expenses and{" "}
          <em>savings commitments?</em>”
        </blockquote>
        <div>
          <Line title="Combine the records">
            Income and expense entries capture cash movement. A savings goal
            adds a commitment that neither entry captures.
          </Line>
          <Line title="Give commitments a value">
            Record each contribution to a goal so the reserved amount can be
            measured.
          </Line>
          <Line title="Return one spending figure">
            Subtract expenses and reserved savings from income for the signed-in
            account.
          </Line>
        </div>
      </div>
    </>
  );
}
const features = [
  [
    ArrowDownLeft,
    "Income",
    "text-emerald-300",
    "Record earnings with a date, amount, and category.",
  ],
  [
    ArrowUpRight,
    "Expenses",
    "text-rose-300",
    "Create, review, edit, and delete spending records.",
  ],
  [
    Layers3,
    "Categories",
    "text-violet-300",
    "Use shared defaults or create personal categories.",
  ],
  [
    Target,
    "Savings goals",
    "text-amber-300",
    "Set a target and fund it in individual contributions.",
  ],
  [
    Wallet,
    "Available balance",
    "text-cyan-300",
    "Calculate spendable funds across all three records.",
  ],
];
export function Features() {
  return (
    <>
      <Heading
        kicker="Capabilities"
        title="From records to spending decisions"
      />
      <div className="grid grid-cols-[2fr_1fr] gap-14">
        <div>
          <small>Core financial features</small>
          <div className="grid grid-cols-2 gap-x-9">
            {features.map(([Icon, title, color, desc]) => (
              <div key={title} className="border-t border-line py-4">
                <Icon size={23} className={`mb-2 ${color}`} />
                <h3 className={color}>{title}</h3>
                <p className="body">{desc}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <small>Supporting features</small>
          <ShieldCheck className="text-sky-300 mt-5" />
          <Line title={<span className="text-sky-300">Authentication</span>}>
            Register, sign in, refresh a session, and sign out.
          </Line>
          <UserRound className="text-orange-300 mt-5" />
          <Line title={<span className="text-orange-300">User profile</span>}>
            Read account details and upload, replace, or remove an avatar.
          </Line>
        </div>
      </div>
    </>
  );
}
export function Technology() {
  return (
    <>
      <Heading kicker="Technology stack" title="Inside the backend toolchain" />
      <div className="grid grid-cols-2 gap-x-16">
        {[
          [
            "Node.js + Express 5",
            "Runs the HTTP server, parses JSON, and dispatches requests to feature routers.",
          ],
          [
            "MySQL + mysql2/promise",
            "Stores relational records and supplies pooled connections for SQL transactions.",
          ],
          [
            "bcryptjs + jsonwebtoken",
            "Hashes passwords and signs or verifies short-lived HS256 access tokens.",
          ],
          [
            "Node crypto + validator",
            "Creates random refresh tokens, hashes them for lookup, and checks registration email syntax via validator.",
          ],
          [
            "Multer + dotenv",
            "Parses multipart avatar uploads and loads runtime configuration.",
          ],
          [
            "Node watch + OpenAPI",
            "Restarts the server during development. openapi.yaml documents requests for manual API exploration.",
          ],
        ].map(([t, d], i) => (
          <Line
            key={t}
            title={
              <span className="flex items-center gap-3">
                <TechnologyMark
                  name={
                    [
                      "Node.js",
                      "MySQL",
                      "JWT",
                      "JavaScript",
                      "dotenv",
                      "OpenAPI",
                    ][i]
                  }
                />
                {t}
              </span>
            }
          >
            {d}
          </Line>
        ))}
      </div>
    </>
  );
}
