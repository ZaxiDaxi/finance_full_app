import { useEffect } from "react";
import { LoaderCircle, Trash2, X } from "lucide-react";

function ConfirmDeleteModal({
  open,
  title = "Delete Transaction?",
  description,
  itemTitle,
  itemCategory,
  itemDate,
  itemAmount,
  amountTone = "rose",
  confirmLabel = "Delete",
  pendingLabel = "Deleting…",
  busy = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, busy, onCancel]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      aria-describedby="confirm-delete-description"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!busy) onCancel();
        }}
        className="fixed inset-0 bg-black/55 backdrop-blur-xs"
      />

      <div className="mw-card relative z-10 w-full max-w-md overflow-hidden p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/15 text-rose-500">
              <Trash2 aria-hidden="true" className="h-5 w-5" />
            </span>
            <h2
              id="confirm-delete-title"
              className="text-lg font-bold text-[var(--mw-text)]"
            >
              {title}
            </h2>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            aria-label="Close confirmation dialog"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p
          id="confirm-delete-description"
          className="mt-4 text-sm text-[var(--mw-text-secondary)]"
        >
          {description}
        </p>

        {itemTitle && (
          <div className="mw-card-subtle mt-4 flex items-center justify-between gap-3 p-3.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-sm font-bold text-[var(--mw-text)]">
                  {itemTitle}
                </p>
                {itemCategory && (
                  <span className="inline-flex rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface)] px-2.5 py-0.5 text-xs font-semibold text-[var(--mw-text-secondary)]">
                    {itemCategory}
                  </span>
                )}
              </div>
              {itemDate && (
                <p className="mt-1 text-xs text-[var(--mw-text-muted)]">
                  {itemDate}
                </p>
              )}
            </div>

            {itemAmount && (
              <p
                className={`shrink-0 text-sm font-extrabold ${
                  amountTone === "positive"
                    ? "text-[var(--mw-positive)]"
                    : "text-[var(--mw-pink-text)]"
                }`}
              >
                {itemAmount}
              </p>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            autoFocus
            disabled={busy}
            onClick={onCancel}
            className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-4 py-2.5 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-rose-500/20 transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy && (
              <LoaderCircle
                aria-hidden="true"
                className="h-3.5 w-3.5 motion-safe:animate-spin"
              />
            )}
            <span>{busy ? pendingLabel : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConfirmDeleteModal;
