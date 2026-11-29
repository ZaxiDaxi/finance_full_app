import { useEffect } from "react";
import { X } from "lucide-react";
import { getRecordImageUrl } from "../lib/api.js";

function RecordImageModal({ record, onClose }) {
  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!record?.imageFilename) return null;

  const imageUrl = getRecordImageUrl(record.imageFilename);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-image-modal-title"
    >
      <div
        aria-hidden="true"
        onClick={onClose}
        className="fixed inset-0 bg-black/65 backdrop-blur-xs"
      />

      <div className="mw-card relative z-10 w-full max-w-2xl overflow-hidden p-5 sm:p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3
              id="record-image-modal-title"
              className="truncate text-lg font-bold text-[var(--mw-text)]"
            >
              {record.title}
            </h3>
            <p className="mt-0.5 text-xs text-[var(--mw-text-muted)]">
              {record.category} • Attached Record Image
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close image preview"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex max-h-[70vh] items-center justify-center overflow-auto rounded-2xl bg-[var(--mw-surface-inner)] p-3">
          <img
            src={imageUrl}
            alt={`Attachment for ${record.title}`}
            className="max-h-[64vh] w-auto max-w-full rounded-xl object-contain"
          />
        </div>
      </div>
    </div>
  );
}

export default RecordImageModal;
