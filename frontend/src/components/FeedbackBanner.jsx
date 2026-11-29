import { CheckCircle2, X } from "lucide-react";

function FeedbackBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        background: "color-mix(in srgb, var(--mw-surface) 88%, #10b981 12%)",
      }}
      className="sticky top-[5.5rem] z-30 mb-6 flex items-center justify-between gap-3 rounded-2xl border border-emerald-500/35 bg-[var(--mw-surface)] px-4 py-3.5 text-sm font-semibold text-[var(--mw-positive)] shadow-lg shadow-black/10"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <CheckCircle2 aria-hidden="true" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 break-words">{message}</span>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss notification"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[var(--mw-positive)] opacity-80 transition hover:bg-emerald-500/15 hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

export default FeedbackBanner;
