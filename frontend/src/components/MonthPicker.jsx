import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const FULL_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function parseMonthValue(value) {
  if (!value || !/^\d{4}-\d{2}$/.test(value)) return null;
  const [year, month] = value.split("-").map(Number);
  if (month < 1 || month > 12) return null;
  return { year, month };
}

function formatMonthLabel(value) {
  const parsed = parseMonthValue(value);
  if (!parsed) return "";
  return `${FULL_MONTHS[parsed.month - 1]} ${parsed.year}`;
}

function getCurrentMonthValue() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

function computePosition(rect) {
  const popoverHeight = 276;
  const width = Math.min(Math.max(rect.width, 260), window.innerWidth - 16);
  const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
  const openAbove =
    rect.bottom + popoverHeight > window.innerHeight &&
    rect.top > popoverHeight;

  return {
    top: openAbove ? rect.top - 8 : rect.bottom + 8,
    left,
    width,
    openAbove,
  };
}

function MonthPicker({
  id,
  value,
  onChange,
  placeholder = "All months (MM/YYYY)",
  allowClear = true,
  className = "",
}) {
  const triggerRef = useRef(null);
  const popoverRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(() => {
    const parsed = parseMonthValue(value);
    return parsed ? parsed.year : new Date().getFullYear();
  });
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 260,
    openAbove: false,
  });

  const selected = parseMonthValue(value);
  const today = parseMonthValue(getCurrentMonthValue());
  const displayLabel = formatMonthLabel(value);

  useEffect(() => {
    if (!open) return undefined;

    function handlePointerDown(event) {
      if (
        triggerRef.current?.contains(event.target) ||
        popoverRef.current?.contains(event.target)
      ) {
        return;
      }
      setOpen(false);
    }

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    function handleReposition() {
      if (!triggerRef.current) return;
      setPosition(computePosition(triggerRef.current.getBoundingClientRect()));
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleReposition, true);
    window.addEventListener("resize", handleReposition);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleReposition, true);
      window.removeEventListener("resize", handleReposition);
    };
  }, [open]);

  function handleToggle() {
    if (open) {
      setOpen(false);
      return;
    }

    const parsed = parseMonthValue(value);
    setViewYear(parsed ? parsed.year : new Date().getFullYear());
    if (triggerRef.current) {
      setPosition(computePosition(triggerRef.current.getBoundingClientRect()));
    }
    setOpen(true);
  }

  function handleSelectMonth(monthIndex) {
    const monthStr = String(monthIndex + 1).padStart(2, "0");
    onChange(`${viewYear}-${monthStr}`);
    setOpen(false);
  }

  function handleSelectCurrentMonth() {
    onChange(getCurrentMonthValue());
    setOpen(false);
  }

  function handleClear() {
    onChange("");
    setOpen(false);
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={handleToggle}
        className={`mw-input flex cursor-pointer items-center justify-between gap-3 text-left ${className}`}
      >
        <span
          className={`truncate ${
            displayLabel
              ? "font-medium text-[var(--mw-text)]"
              : "text-[var(--mw-text-subtle)]"
          }`}
        >
          {displayLabel || placeholder}
        </span>
        <Calendar className="h-4 w-4 shrink-0 text-[var(--mw-text-muted)]" />
      </button>

      {open &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Choose month"
            style={{
              position: "fixed",
              top: `${position.top}px`,
              left: `${position.left}px`,
              width: `${position.width}px`,
              transform: position.openAbove ? "translateY(-100%)" : undefined,
            }}
            className="z-50 rounded-2xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewYear((year) => year - 1)}
                aria-label="Previous year"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="text-sm font-bold text-[var(--mw-text)]">
                {viewYear}
              </span>

              <button
                type="button"
                onClick={() => setViewYear((year) => year + 1)}
                aria-label="Next year"
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {SHORT_MONTHS.map((label, idx) => {
                const isSelected =
                  selected?.year === viewYear && selected?.month === idx + 1;
                const isToday =
                  today?.year === viewYear && today?.month === idx + 1;

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handleSelectMonth(idx)}
                    className={`rounded-xl px-2 py-2 text-xs transition ${
                      isSelected
                        ? "bg-gradient-to-r from-[#ec7195] to-[#858df4] font-bold text-white shadow-md shadow-[#ec7195]/20"
                        : isToday
                          ? "border border-[#ec7195]/40 bg-[#ec7195]/10 font-semibold text-[var(--mw-pink-text)] hover:bg-[#ec7195]/20"
                          : "font-medium text-[var(--mw-text-secondary)] hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-[var(--mw-border)] pt-3">
              <button
                type="button"
                onClick={handleSelectCurrentMonth}
                className="text-xs font-semibold text-[var(--mw-pink-text)] transition hover:opacity-80"
              >
                This month
              </button>

              {allowClear && (
                <button
                  type="button"
                  onClick={handleClear}
                  disabled={!value}
                  className="text-xs font-semibold text-[var(--mw-text-muted)] transition hover:text-[var(--mw-text)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  All months
                </button>
              )}
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}

export default MonthPicker;
