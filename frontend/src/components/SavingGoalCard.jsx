import { CheckCircle2, Trash2 } from "lucide-react";

export default function SavingGoalCard({ goal, onDelete, onFeed }) {
  const { name, targetAmount, savedAmount, targetDate } = goal;
  const progress =
    targetAmount > 0 ? Math.min((savedAmount / targetAmount) * 100, 100) : 0;
  const isCompleted = targetAmount > 0 && savedAmount >= targetAmount;
  const progressLabel = `${Math.round(progress)}%`;

  const formattedDate = targetDate ? new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
  }).format(new Date(targetDate + "T00:00:00")) : "No due date";

  return (
    <article className="mw-card group relative overflow-hidden p-5 transition-transform duration-300 hover:-translate-y-1">
      <button type="button" aria-label={`Delete ${name}`} title="Delete goal"
        onClick={() => onDelete(goal)}
        className="absolute right-3 top-3 z-20 grid size-10 place-items-center rounded-xl text-[var(--mw-text-muted)] transition-opacity hover:bg-rose-500/10 hover:text-rose-500 [@media(hover:hover)]:opacity-0 group-hover:opacity-100 group-focus-within:opacity-100">
        <Trash2 size={18} aria-hidden="true" />
      </button>
      {onFeed && (
        <button type="button" onClick={() => onFeed(goal.id)} aria-label={`Feed ${name}`}
          className="absolute inset-0 z-10 cursor-pointer rounded-[inherit] focus-visible:outline-2 focus-visible:-outline-offset-4" />
      )}
      <div className="relative flex items-start justify-between pr-9">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] text-2xl shadow-xs">
            <span>🎯</span>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--mw-text-subtle)]">
              Savings Goal
            </p>
            <h2 className="mt-1 text-lg font-bold tracking-tight text-[var(--mw-text)]">
              {name}
            </h2>
            <p className="mt-0.5 text-xs text-[var(--mw-text-muted)]">
              Target: {formattedDate}
            </p>
          </div>
        </div>
        {isCompleted && (
          <div className="flex items-center gap-1.5 rounded-full border border-[#52b788]/30 bg-[#52b788]/15 px-3 py-1 text-xs font-semibold text-[var(--mw-positive)]">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Complete
          </div>
        )}
      </div>

      <div className="relative mt-5 rounded-2xl border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] p-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--mw-text-subtle)]">
              Saved So Far
            </p>
            <p className="mt-1.5 text-2xl font-extrabold tracking-tight text-[var(--mw-text)]">
              ${savedAmount.toLocaleString()}
            </p>
          </div>
          <p className="text-xs font-medium text-[var(--mw-text-muted)]">
            of ${targetAmount.toLocaleString()}
          </p>
        </div>

        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--mw-track)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#858df4] via-[#a88beb] to-[#ec7195] transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          <p className="font-semibold text-[var(--mw-positive)]">
            {isCompleted ? "Target reached" : `${progressLabel} funded`}
          </p>
          <span className="rounded-full bg-[var(--mw-hover)] px-2.5 py-1 font-medium text-[var(--mw-text-secondary)]">
            {formattedDate}
          </span>
        </div>


      </div>
    </article>
  );
}
