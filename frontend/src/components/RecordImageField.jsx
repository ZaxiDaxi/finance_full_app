import { useEffect, useRef, useState } from "react";
import { AlertCircle, ImagePlus, Trash2 } from "lucide-react";
import { getRecordImageUrl } from "../lib/api.js";

const MAX_RECORD_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_RECORD_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
]);
const ALLOWED_RECORD_EXTENSIONS = /\.(jpe?g|png)$/i;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateRecordImageFile(file) {
  if (!file) return null;

  if (file.size === 0) {
    return "The selected file is empty. Please choose a valid JPEG or PNG image.";
  }

  const hasValidMime = ALLOWED_RECORD_MIME_TYPES.has(
    (file.type || "").toLowerCase(),
  );
  const hasValidExt = ALLOWED_RECORD_EXTENSIONS.test(file.name || "");

  if (!hasValidMime || !hasValidExt) {
    return "Unsupported file format. Only JPEG and PNG images are allowed.";
  }

  if (file.size > MAX_RECORD_IMAGE_BYTES) {
    return `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is 2 MB.`;
  }

  return null;
}

function RecordImageField({
  inputId,
  label = "Receipt / Attachment Image (Optional)",
  selectedFile,
  existingImageFilename,
  removeExistingImage,
  disabled = false,
  onSelectFile,
  onRemoveImage,
}) {
  const fileInputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function clearObjectPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
  }

  function handleChosenFile(file) {
    if (!file) return;

    const validationError = validateRecordImageFile(file);
    if (validationError) {
      clearObjectPreview();
      setLocalError(validationError);
      onSelectFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setLocalError("");
    setPreviewUrl(URL.createObjectURL(file));
    onSelectFile(file);
  }

  function handleClear() {
    clearObjectPreview();
    setLocalError("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onRemoveImage();
  }

  const savedImageUrl =
    !removeExistingImage && existingImageFilename
      ? getRecordImageUrl(existingImageFilename)
      : null;

  const activePreviewSrc = (selectedFile ? previewUrl : null) || savedImageUrl;

  return (
    <div>
      <label
        htmlFor={inputId}
        className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]"
      >
        {label}
      </label>

      {activePreviewSrc ? (
        <div className="flex flex-col gap-3 rounded-2xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={activePreviewSrc}
              alt="Selected record attachment preview"
              onError={() => {
                if (selectedFile && previewUrl) {
                  clearObjectPreview();
                  setLocalError(
                    "Unsupported or corrupted image file. Please select a valid JPEG or PNG image.",
                  );
                  onSelectFile(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                  }
                }
              }}
              className="h-16 w-16 shrink-0 rounded-xl border border-[var(--mw-border)] object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[var(--mw-text)]">
                {selectedFile ? selectedFile.name : "Attached record image"}
              </p>
              <p className="mt-0.5 text-xs text-[var(--mw-text-muted)]">
                {selectedFile
                  ? `${formatFileSize(selectedFile.size)} • Ready to upload`
                  : "Saved JPEG/PNG attachment"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <label
              htmlFor={inputId}
              className={`cursor-pointer rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] ${
                disabled ? "pointer-events-none opacity-50" : ""
              }`}
            >
              Replace
            </label>
            <button
              type="button"
              disabled={disabled}
              onClick={handleClear}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20 disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Remove</span>
            </button>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled) {
              handleChosenFile(event.dataTransfer.files?.[0]);
            }
          }}
          className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${
            dragging
              ? "border-[#ec7195] bg-[#ec7195]/10"
              : "border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] hover:border-[#ec7195]/60"
          }`}
        >
          <label
            htmlFor={inputId}
            className={`flex cursor-pointer flex-col items-center gap-1.5 ${
              disabled ? "pointer-events-none opacity-60" : ""
            }`}
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ec7195]/15 text-[#ec7195]">
              <ImagePlus className="h-4 w-4" />
            </span>
            <span className="text-xs font-semibold text-[var(--mw-text)]">
              Click to upload an image or drag and drop
            </span>
            <span className="text-[11px] text-[var(--mw-text-muted)]">
              One optional JPEG or PNG per transaction • Max 2 MB
            </span>
          </label>
        </div>
      )}

      <input
        ref={fileInputRef}
        id={inputId}
        type="file"
        disabled={disabled}
        onChange={(event) => handleChosenFile(event.target.files?.[0])}
        className="sr-only"
      />

      {localError && (
        <div
          role="alert"
          className="mt-2.5 flex items-start gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{localError}</span>
        </div>
      )}
    </div>
  );
}

export default RecordImageField;
