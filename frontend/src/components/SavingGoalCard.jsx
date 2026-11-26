import { CheckCircle2 } from "lucide-react";

export default function SavingGoalCard({ goal, onClear }) {
  const { name, emoji, targetAmount, savedAmount, targetDate } = goal;
  const progress =
    targetAmount > 0 ? Math.min((savedAmount / targetAmount) * 100, 100) : 0;
  const isCompleted = targetAmount > 0 && savedAmount >= targetAmount;
  const progressLabel = `${Math.round(progress)}%`;

  const formattedDate = new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(targetDate));

  return (
    <article
      className="group relative overflow-hidden rounded-[24px] border border-slate-200 bg-white p-5
      shadow-[0_18px_40px_-30px_rgba(15,23,42,0.45)] transition-transform duration-300 hover:-translate-y-1"
    >
      <div className="absolute inset-x-0 top-0 h-20 bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.14),_transparent_62%)]" />

      <div className="relative flex items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-950 text-2xl shadow-lg shadow-slate-950/15">
            <span>{emoji}</span>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-400">
              Savings Goal
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-slate-950">
              {name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Target: {formattedDate}
            </p>
          </div>
        </div>
        {isCompleted && (
          <div className="flex items-center gap-2 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Complete
          </div>
        )}
      </div>

      <div className="relative mt-5 rounded-[22px] bg-slate-950 p-4 text-white">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
              Saved So Far
            </p>
            <p className="mt-2 text-3xl font-bold tracking-tight">
              ${savedAmount.toLocaleString()}
            </p>
          </div>
          <p className="text-sm font-medium text-slate-300">
            of ${targetAmount.toLocaleString()}
          </p>
        </div>

        <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-sm">
          <p className="font-semibold text-emerald-300">
            {isCompleted ? "Target reached" : `${progressLabel} funded`}
          </p>
          <span className="rounded-full bg-white/8 px-3 py-1 font-medium text-slate-200">
            {formattedDate}
          </span>
        </div>

        {isCompleted && (
          <button
            type="button"
            onClick={() => onClear?.(goal.id)}
            className="mt-4 w-full rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
          >
            Clear goal
          </button>
        )}
      </div>
    </article>
  );
}
