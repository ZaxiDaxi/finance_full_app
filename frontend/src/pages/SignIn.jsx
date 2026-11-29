import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Moon,
  Sun,
} from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { useTheme } from "../context/useTheme.js";

function FinancePreviewArt() {
  return (
    <svg
      viewBox="0 0 460 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto h-auto w-full max-w-[300px] select-none sm:max-w-[360px] lg:max-w-[420px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="authCardGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#838cf5" />
          <stop offset="50%" stopColor="#a989ec" />
          <stop offset="100%" stopColor="#e58cb3" />
        </linearGradient>
        <linearGradient id="authWavePink" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ec7195" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ec7195" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="authWaveBlue" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#858df4" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#858df4" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Main Analytics Panel */}
      <rect
        x="36"
        y="46"
        width="340"
        height="210"
        rx="24"
        fill="var(--mw-surface-inner)"
        stroke="var(--mw-border-strong)"
      />

      {/* Legend Dots */}
      <circle cx="66" cy="76" r="4.5" fill="#ec7195" />
      <rect
        x="77"
        y="72"
        width="38"
        height="8"
        rx="4"
        fill="var(--mw-track)"
      />
      <circle cx="132" cy="76" r="4.5" fill="#858df4" />
      <rect
        x="143"
        y="72"
        width="42"
        height="8"
        rx="4"
        fill="var(--mw-track)"
      />

      {/* Grid Lines */}
      {[110, 140, 170, 200, 230].map((y) => (
        <line
          key={y}
          x1="62"
          y1={y}
          x2="348"
          y2={y}
          stroke="var(--mw-grid)"
        />
      ))}

      {/* Smooth Dual Waves */}
      <path
        d="M 62 182 C 95 120, 128 175, 165 152 C 202 128, 224 96, 260 135 C 296 174, 318 122, 348 148 L 348 230 L 62 230 Z"
        fill="url(#authWavePink)"
      />
      <path
        d="M 62 182 C 95 120, 128 175, 165 152 C 202 128, 224 96, 260 135 C 296 174, 318 122, 348 148"
        stroke="#ec7195"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      <path
        d="M 62 198 C 98 220, 125 168, 165 190 C 205 212, 225 150, 264 185 C 300 215, 320 165, 348 195 L 348 230 L 62 230 Z"
        fill="url(#authWaveBlue)"
      />
      <path
        d="M 62 198 C 98 220, 125 168, 165 190 C 205 212, 225 150, 264 185 C 300 215, 320 165, 348 195"
        stroke="#858df4"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Floating Layered Balance Card */}
      <g transform="translate(216, 198)">
        <rect
          x="8"
          y="-4"
          width="202"
          height="116"
          rx="22"
          transform="rotate(4 109 54)"
          fill="#c96f98"
          opacity="0.4"
        />
        <rect width="204" height="116" rx="22" fill="url(#authCardGrad)" />
        <path
          d="M 0 32 C 65 12, 130 68, 204 45"
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1.2"
        />
        <rect
          x="22"
          y="24"
          width="46"
          height="7"
          rx="3.5"
          fill="rgba(255,255,255,0.65)"
        />
        <rect x="22" y="42" width="98" height="18" rx="6" fill="#ffffff" />
        <circle
          cx="162"
          cy="90"
          r="8"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.5"
        />
        <circle
          cx="172"
          cy="90"
          r="8"
          stroke="rgba(255,255,255,0.85)"
          strokeWidth="1.5"
        />
      </g>

      {/* Floating Metric Ring Card */}
      <g transform="translate(22, 232)">
        <rect
          width="164"
          height="88"
          rx="20"
          fill="var(--mw-surface)"
          stroke="var(--mw-border-strong)"
        />
        <rect
          x="18"
          y="24"
          width="56"
          height="7"
          rx="3.5"
          fill="var(--mw-text-subtle)"
        />
        <rect
          x="18"
          y="42"
          width="68"
          height="16"
          rx="5"
          fill="var(--mw-text)"
        />
        <circle
          cx="126"
          cy="44"
          r="21"
          stroke="var(--mw-track)"
          strokeWidth="5"
        />
        <path
          d="M 126 23 A 21 21 0 1 1 108 55"
          stroke="#ec7195"
          strokeWidth="5"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}

export default function SignIn() {
  const { signIn, register, sessionError } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [registering, setRegistering] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  function change(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function toggleMode() {
    if (busy) return;
    setRegistering((prev) => !prev);
    setError("");
    setNotice("");
  }

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (registering) {
        await register(form);
        setRegistering(false);
        setNotice("Account created. Log in with your new account.");
      } else {
        await signIn({ email: form.email, password: form.password });
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--mw-bg)] px-4 py-8 sm:px-8 sm:py-12">
      {/* Ambient Background Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-[#ec7195]/15 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-20 h-96 w-96 rounded-full bg-[#858df4]/15 blur-[110px]"
      />

      <div className="relative z-10 w-full max-w-[1040px]">
        <section className="mw-card flex flex-col px-6 py-7 sm:px-12 sm:py-10 lg:min-h-[540px] lg:px-14 lg:py-11">
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#ec7195] to-[#858df4] text-sm font-extrabold text-white shadow-lg shadow-[#ec7195]/25">
                M
              </div>
              <span className="text-lg font-extrabold tracking-tight text-[var(--mw-text)]">
                Money<span className="text-[#ec7195]">Wise</span>
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  isDark ? "Switch to day mode" : "Switch to night mode"
                }
                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-3.5 py-2 text-xs font-bold text-[var(--mw-text)] transition hover:border-[#ec7195]/60"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5 text-amber-400" />
                    <span className="hidden sm:inline">Day</span>
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5 text-[#858df4]" />
                    <span className="hidden sm:inline">Night</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={toggleMode}
                className="rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-5 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:border-[#ec7195]/50 hover:text-[var(--mw-text)] disabled:opacity-60 sm:px-7"
              >
                {registering ? "Log in" : "Register"}
              </button>
            </div>
          </header>

          <div className="my-auto grid items-center gap-8 pb-1 pt-8 lg:grid-cols-[1fr_1.1fr]">
            <div className="mx-auto w-full max-w-[360px] lg:mx-0 lg:ml-2">
              <h1 className="mb-2 text-2xl font-extrabold tracking-tight text-[var(--mw-text)]">
                {registering ? "Create your account" : "Welcome back"}
              </h1>
              <p className="mb-6 text-xs text-[var(--mw-text-muted)]">
                {registering
                  ? "Start tracking your income, expenses, and savings goals."
                  : "Sign in to access your personal finance dashboard."}
              </p>

              {(error || sessionError) && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-500"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#ec7195]" />
                  <span>{error || sessionError}</span>
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#52b788]/30 bg-[#52b788]/15 px-3.5 py-2.5 text-xs font-medium text-[var(--mw-positive)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--mw-positive)]" />
                  <span>{notice}</span>
                </div>
              )}

              <form onSubmit={submit} className="space-y-3.5">
                {registering && (
                  <div>
                    <label htmlFor="auth-username" className="sr-only">
                      Username
                    </label>
                    <input
                      id="auth-username"
                      name="username"
                      autoComplete="username"
                      placeholder="Username"
                      maxLength={50}
                      required
                      value={form.username}
                      onChange={change}
                      className="mw-input py-3.5"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="sr-only">
                    Email
                  </label>
                  <input
                    id="auth-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder="Your Email"
                    maxLength={254}
                    required
                    value={form.email}
                    onChange={change}
                    className="mw-input py-3.5"
                  />
                </div>

                <div className="relative">
                  <label htmlFor="auth-password" className="sr-only">
                    Password
                  </label>
                  <input
                    id="auth-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={
                      registering ? "new-password" : "current-password"
                    }
                    placeholder={
                      registering ? "Password (min. 8 characters)" : "Password"
                    }
                    minLength={registering ? 8 : undefined}
                    maxLength={72}
                    required
                    value={form.password}
                    onChange={change}
                    className="mw-input py-3.5 pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--mw-text-muted)] transition hover:text-[var(--mw-text)]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-between gap-4 pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={toggleMode}
                    className="text-xs font-medium text-[var(--mw-text-muted)] transition hover:text-[var(--mw-text)] disabled:opacity-60"
                  >
                    {registering
                      ? "Already have an account?"
                      : "Need an account?"}
                  </button>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-w-[122px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#ec7195] to-[#858df4] px-7 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#ec7195]/25 transition hover:opacity-95 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {busy ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Wait…</span>
                      </>
                    ) : registering ? (
                      "Register"
                    ) : (
                      "Log in"
                    )}
                  </button>
                </div>
              </form>
            </div>

            <div className="order-last flex items-center justify-center">
              <FinancePreviewArt />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
