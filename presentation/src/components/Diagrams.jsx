import { LogIn, KeyRound, FolderLock, ArrowDown } from "lucide-react";
import React from "react";
import { motion, useReducedMotion } from "framer-motion";
const mint = "#77deb0",
  muted = "#9fb1b4";
function Arrow({ d, delay = 0 }) {
  const reduce = useReducedMotion();
  return (
    <motion.path
      d={d}
      fill="none"
      stroke={mint}
      strokeWidth="2"
      markerEnd="url(#arrow)"
      initial={{ pathLength: reduce ? 1 : 0 }}
      animate={{ pathLength: 1 }}
      transition={{ duration: reduce ? 0 : 0.22, delay: reduce ? 0 : delay }}
    />
  );
}
function Canvas({ viewBox, label, children }) {
  return (
    <div className="diagram">
      <svg viewBox={viewBox} role="img" aria-label={label} className="w-full">
        <defs>
          <marker
            id="arrow"
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="5"
            markerHeight="5"
            orient="auto-start-reverse"
          >
            <path fill={mint} d="M0 0 10 5 0 10Z" />
          </marker>
        </defs>
        {children}
      </svg>
    </div>
  );
}
export function RequestFlow() {
  return (
    <Canvas
      viewBox="0 0 1280 142"
      label="Authenticated request through seven stages and a JSON response back to the client"
    >
      {[
        "Client",
        "Express server",
        "Feature router",
        "requireAuth",
        "Controller",
        "MySQL pool",
        "Database",
      ].map((s, i) => (
        <g key={s}>
          <rect
            x={i * 184 + 1}
            y="10"
            width="151"
            height="56"
            rx="6"
            fill={i === 3 ? "#164132" : "#132327"}
            stroke="#345048"
          />
          <text
            x={i * 184 + 76}
            y="46"
            textAnchor="middle"
            fill="white"
            fontSize="20"
          >
            {s}
          </text>
          {i < 6 && <Arrow d={`M${i * 184 + 152} 38h30`} delay={i * 0.05} />}
        </g>
      ))}
      <Arrow d="M1180 72v23H807V73" />
      <Arrow d="M771 72v53H75V73" />
      <text x="360" y="118" fill={muted} fontSize="18">
        HTTP status + JSON response
      </text>
      <text x="960" y="88" fill={muted} fontSize="15">
        query result
      </text>
    </Canvas>
  );
}
const dbNodes = [
  [12, 157, "users", "PK  id"],
  [318, 15, "categories", "PK  id", "FK  user_id (nullable)"],
  [646, 15, "incomes", "PK  id", "FK  user_id, category_id"],
  [646, 153, "expenses", "PK  id", "FK  user_id, category_id"],
  [318, 294, "savings_goals", "PK  id", "FK  user_id"],
  [646, 294, "savings_allocations", "PK  id", "FK  goal_id"],
  [972, 78, "refresh_tokens", "PK  token_hash", "FK  user_id"],
  [972, 217, "revoked_access_tokens", "PK  token_hash", "FK  user_id"],
];
export function ER() {
  return (
    <Canvas
      viewBox="0 0 1250 435"
      label="Eight MySQL entities. Users own incomes, expenses, goals and session records. Categories also link to incomes and expenses. Goals own allocations."
    >
      {[
        "M235 195H264V60H316",
        "M235 195H276V335H318",
        "M235 195H285V118H610V85H646",
        "M285 195H644",
        "M583 61H646",
        "M583 61H600V174H646",
        "M583 336H646",
        "M235 212H258V410H945V120H970",
        "M945 260H970",
      ].map((d, i) => (
        <path
          key={i}
          d={d}
          fill="none"
          stroke={i === 4 || i === 5 ? "#6eabcf" : "#53977d"}
          strokeWidth="2"
        />
      ))}
      {dbNodes.map(([x, y, name, pk, fk]) => (
        <g key={name}>
          <rect
            x={x}
            y={y}
            width={name === "users" ? 223 : 265}
            height="84"
            rx="5"
            fill="#122125"
            stroke="#36534c"
          />
          <text
            x={x + 13}
            y={y + 26}
            fill={mint}
            fontSize="20"
            fontWeight="600"
          >
            {name}
          </text>
          <text
            x={x + 13}
            y={y + 50}
            fill="white"
            fontSize="16"
            fontFamily="monospace"
          >
            {pk}
          </text>
          <text
            x={x + 13}
            y={y + 71}
            fill={muted}
            fontSize="16"
            fontFamily="monospace"
          >
            {fk}
          </text>
        </g>
      ))}
    </Canvas>
  );
}
export function SignInFlow() {
  const steps = [
    [LogIn, "Sign in", "Enter your email and password."],
    [KeyRound, "Get an access token", "MoneyWise gives your browser a token."],
    [
      FolderLock,
      "Open a savings goal",
      "The browser sends the token with your request.",
    ],
  ];
  return (
    <ol aria-label="How sign-in works" className="border-l border-line pl-6">
      {steps.map(([Icon, title, description], i) => (
        <li key={title} className="pb-4">
          <div className="flex items-center gap-4">
            <Icon className="size-8 text-mint" aria-hidden="true" />
            <h3>{title}</h3>
          </div>
          <p className="body mt-2 ml-12">{description}</p>
          {i < 2 && (
            <ArrowDown
              className="mt-4 ml-2 size-5 text-muted"
              aria-hidden="true"
            />
          )}
        </li>
      ))}
    </ol>
  );
}
