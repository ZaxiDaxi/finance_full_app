import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Trash2, Upload, X } from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { getAvatarUrl } from "../lib/api.js";
import defaultProfileImage from "../assets/images.jpeg";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024; // 2 MB
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
]);
const ALLOWED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function validateProfileImageFile(file) {
  if (!file) {
    return "Please select an image file to upload.";
  }

  if (file.size === 0) {
    return "The selected file is empty. Please choose a valid image.";
  }

  const hasValidMime = ALLOWED_MIME_TYPES.has((file.type || "").toLowerCase());
  const hasValidExt = ALLOWED_EXTENSIONS.test(file.name || "");

  if (!hasValidMime || !hasValidExt) {
    return "Unsupported file format. Only JPEG, PNG, and WebP images are allowed.";
  }

  if (file.size > MAX_AVATAR_BYTES) {
    return `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is 2 MB.`;
  }

  return null;
}

function ProfileImageModal({ onClose }) {
  const { user, uploadAvatar, removeAvatar } = useAuth();
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [failedAvatarKey, setFailedAvatarKey] = useState(null);

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape" && !busy) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [busy, onClose]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function clearPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(null);
    setSelectedFile(null);
  }

  function processChosenFile(file) {
    setSuccess("");
    if (!file) return;

    const validationError = validateProfileImageFile(file);
    if (validationError) {
      clearPreview();
      setError(validationError);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
    }
    setError("");
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    processChosenFile(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (busy) return;
    const file = event.dataTransfer.files?.[0];
    processChosenFile(file);
  }

  async function handleUpload(event) {
    event.preventDefault();
    if (!selectedFile || busy) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await uploadAvatar(selectedFile);
      clearPreview();
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSuccess("Profile image uploaded successfully.");
    } catch (uploadError) {
      setError(uploadError.message || "Failed to upload profile image.");
    } finally {
      setBusy(false);
    }
  }

  async function handleRemove() {
    if (busy || !user?.profileImage) return;

    setBusy(true);
    setError("");
    setSuccess("");

    try {
      await removeAvatar();
      clearPreview();
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      setSuccess("Custom profile image removed.");
    } catch (removeError) {
      setError(removeError.message || "Failed to remove profile image.");
    } finally {
      setBusy(false);
    }
  }

  const serverAvatarUrl = getAvatarUrl(user?.profileImage);
  const currentAvatarSrc =
    previewUrl ||
    (serverAvatarUrl && failedAvatarKey !== user?.profileImage
      ? serverAvatarUrl
      : defaultProfileImage);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-photo-modal-title"
    >
      <div
        aria-hidden="true"
        onClick={() => {
          if (!busy) onClose();
        }}
        className="fixed inset-0 bg-black/50 backdrop-blur-xs"
      />

      <div className="mw-card relative z-10 w-full max-w-md overflow-hidden p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="profile-photo-modal-title"
              className="text-lg font-bold text-[var(--mw-text)]"
            >
              Profile Image
            </h2>
            <p className="mt-0.5 text-xs text-[var(--mw-text-muted)]">
              Upload a JPEG, PNG, or WebP photo up to 2 MB.
            </p>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close profile image dialog"
            className="flex h-8 w-8 items-center justify-center rounded-xl text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)] disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleUpload} className="mt-5 space-y-4">
          {/* Avatar Preview */}
          <div className="flex flex-col items-center gap-3 rounded-2xl bg-[var(--mw-surface-inner)] p-5">
            <span className="rounded-full bg-gradient-to-tr from-[#ec7195] via-[#a88beb] to-[#858df4] p-[3px] shadow-lg shadow-[#ec7195]/20">
              <img
                src={currentAvatarSrc}
                alt={`${user?.username || "User"} profile preview`}
                onError={() => {
                  if (!previewUrl && user?.profileImage) {
                    setFailedAvatarKey(user.profileImage);
                  } else if (previewUrl) {
                    clearPreview();
                    setError(
                      "Unsupported or corrupted image file. Please select a valid JPEG, PNG, or WebP image.",
                    );
                  }
                }}
                className="h-24 w-24 rounded-full border-4 border-[var(--mw-surface)] object-cover"
              />
            </span>
            <div className="text-center">
              <p className="text-sm font-bold text-[var(--mw-text)]">
                {user?.username}
              </p>
              {selectedFile ? (
                <p className="mt-0.5 text-xs font-medium text-[#ec7195]">
                  Selected: {selectedFile.name} ({formatFileSize(selectedFile.size)})
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-[var(--mw-text-muted)]">
                  {user?.profileImage ? "Custom photo active" : "Using default avatar"}
                </p>
              )}
            </div>
          </div>

          {/* File Picker / Dropzone */}
          <div
            onDragOver={(event) => {
              event.preventDefault();
              if (!busy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded-2xl border-2 border-dashed p-4 text-center transition ${
              dragging
                ? "border-[#ec7195] bg-[#ec7195]/10"
                : "border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] hover:border-[#ec7195]/60"
            }`}
          >
            <input
              ref={fileInputRef}
              id="profile-image-input"
              type="file"
              disabled={busy}
              onChange={handleFileChange}
              className="sr-only"
            />
            <label
              htmlFor="profile-image-input"
              className={`flex cursor-pointer flex-col items-center gap-2 ${
                busy ? "pointer-events-none opacity-60" : ""
              }`}
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#ec7195]/15 text-[#ec7195]">
                <ImagePlus className="h-5 w-5" />
              </span>
              <span className="text-xs font-semibold text-[var(--mw-text)]">
                Click to choose a file or drag and drop here
              </span>
              <span className="text-[11px] text-[var(--mw-text-muted)]">
                Supported formats: JPG, PNG, WebP • Max 2 MB
              </span>
            </label>
          </div>

          {/* Validation / API Error Alert */}
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Success Alert */}
          {success && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-[var(--mw-positive)]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{success}</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            {user?.profileImage ? (
              <button
                type="button"
                disabled={busy}
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/25 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Remove</span>
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={onClose}
                className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-4 py-2.5 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] disabled:opacity-50"
              >
                Close
              </button>
              <button
                type="submit"
                disabled={!selectedFile || busy}
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-4 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>{busy ? "Uploading…" : "Upload photo"}</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProfileImageModal;
