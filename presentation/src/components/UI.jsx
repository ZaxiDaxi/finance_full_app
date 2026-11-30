import React from "react";
import { motion, useReducedMotion } from "framer-motion";
export function Brand() {
  return (
    <span className="flex items-center gap-3 font-semibold tracking-tight">
      <svg
        aria-hidden="true"
        viewBox="0 0 36 34"
        width="34"
        height="32"
        fill="none"
        stroke="#6ee7ad"
        strokeWidth="4.2"
        strokeLinejoin="round"
      >
        <path d="M2 24 10 7l8 17L26 7l8 17M11 26l7-15" />
      </svg>
      MoneyWise
    </span>
  );
}
export function Heading({ kicker, title, children }) {
  return (
    <header className="mb-8">
      <div className="eyebrow mb-3">{kicker}</div>
      <h1 className="headline">{title}</h1>
      {children && <p className="lead mt-3">{children}</p>}
    </header>
  );
}
export function Code({ label, children }) {
  return (
    <div className="codebox">
      <div className="eyebrow pb-4 text-slate-400">{label}</div>
      <pre>
        {String(children)
          .split(
            /("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|'[^'\n]*'|\b(?:const|if|await|return|true|false|null|\d+)\b)/g,
          )
          .map((part, i, parts) => {
            if (i % 2 === 0) return part;
            const color =
              part.startsWith('"') && parts[i + 1]?.trimStart().startsWith(":")
                ? "text-cyan-200"
                : /^["']/.test(part)
                  ? "text-emerald-200"
                  : "text-amber-200";
            return (
              <span key={i} className={color}>
                {part}
              </span>
            );
          })}
      </pre>
    </div>
  );
}
export function Line({ title, children }) {
  return (
    <div className="border-t border-line py-4">
      <h3>{title}</h3>
      <p className="body mt-1">{children}</p>
    </div>
  );
}
export function Bar({ percent }) {
  const reduce = useReducedMotion();
  return (
    <div className="h-2 overflow-hidden rounded-full bg-white/10">
      <motion.div
        className="h-full origin-left rounded-full bg-mint"
        initial={false}
        animate={{ width: percent + "%" }}
        transition={{ duration: reduce ? 0 : 0.24 }}
      />
    </div>
  );
}
