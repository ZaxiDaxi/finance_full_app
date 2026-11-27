import { useState } from "react";
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { useAuth } from "../context/useAuth.js";

function IsometricFinanceIllustration() {
  return (
    <svg
      viewBox="0 0 480 390"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto h-auto w-full max-w-[270px] select-none drop-shadow-sm sm:max-w-[350px] lg:max-w-[440px]"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="mwBoardHeader" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#0f172a" />
          <stop offset="100%" stopColor="#065f46" />
        </linearGradient>
        <linearGradient id="mwLaptopSurface" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#f1f5f9" />
          <stop offset="100%" stopColor="#cbd5e1" />
        </linearGradient>
        <linearGradient id="mwShirt" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>

      {/* Subtle Isometric Connecting Lines on Floor */}
      <path
        d="M188 186 L218 171 L248 186"
        stroke="#64748b"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
      <path
        d="M202 238 L222 228 L244 239"
        stroke="#64748b"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />

      {/* Scattered Isometric Floor Diamonds */}
      {/* Left near person */}
      <polygon points="118,195 126,199 118,203 110,199" fill="#64748b" opacity="0.65" />
      {/* Bottom-left cluster */}
      <polygon points="158,302 167,306.5 158,311 149,306.5" fill="#10b981" />
      <polygon points="184,316 193,320.5 184,325 175,320.5" fill="#34d399" />
      <polygon points="162,326 170,330 162,334 154,330" fill="#94a3b8" opacity="0.7" />
      <polygon points="204,333 213,337.5 204,342 195,337.5" fill="#059669" />
      <polygon points="232,347 240,351 232,355 224,351" fill="#64748b" opacity="0.7" />
      {/* Right near laptop */}
      <polygon points="376,292 386,297 376,302 366,297" fill="#10b981" />
      <polygon points="392,272 400,276 392,280 384,276" fill="#94a3b8" opacity="0.6" />

      {/* ========================================================= */}
      {/* SEATED CHARACTER WITH LAPTOP (Upper-Left Isometric)       */}
      {/* ========================================================= */}
      <g transform="translate(8, 6)">
        {/* Stool Base Shadow */}
        <ellipse cx="148" cy="216" rx="18" ry="8" fill="#cbd5e1" opacity="0.85" />
        <ellipse cx="133" cy="206" rx="12" ry="5.5" fill="#e2e8f0" />
        {/* Stool Stem */}
        <rect x="145.5" y="168" width="5" height="47" rx="2" fill="#64748b" />
        {/* Footrest Ring */}
        <ellipse
          cx="148"
          cy="194"
          rx="11"
          ry="4.5"
          stroke="#94a3b8"
          strokeWidth="2.2"
          fill="none"
        />
        {/* Stool Seat & Backrest */}
        <ellipse cx="152" cy="166" rx="15" ry="7" fill="#0f172a" />
        <path
          d="M162 164 C170 156, 171 146, 166 140"
          stroke="#334155"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <ellipse
          cx="166"
          cy="140"
          rx="6"
          ry="9"
          transform="rotate(14 166 140)"
          fill="#0f172a"
        />

        {/* Character Legs */}
        <path
          d="M141 162 L134 196 L140 198 L149 166 Z"
          fill="#cbd5e1"
        />
        <path
          d="M151 164 L145 201 L151 203 L159 167 Z"
          fill="#e2e8f0"
        />
        {/* Shoes */}
        <ellipse cx="135" cy="199" rx="6.5" ry="3.5" fill="#0f172a" />
        <ellipse cx="146" cy="205" rx="6.5" ry="3.5" fill="#0f172a" />

        {/* Torso (Emerald Shirt) */}
        <path
          d="M134 122 C134 116, 160 116, 162 124 L160 163 C152 167, 140 166, 136 161 Z"
          fill="url(#mwShirt)"
        />
        {/* Arms reaching to mini laptop */}
        <path
          d="M135 126 L126 146 L134 152"
          stroke="#fcd5b5"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M160 127 L156 149 L144 154"
          stroke="#fcd5b5"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Shirt Sleeves */}
        <path d="M136 122 L129 136 L136 139 L141 126 Z" fill="#059669" />
        <path d="M156 123 L163 137 L156 140 L152 127 Z" fill="#047857" />

        {/* Neck & Head */}
        <rect x="144" y="109" width="7" height="9" rx="3" fill="#f5c29b" />
        <circle cx="147" cy="103" r="10.5" fill="#fcd5b5" />
        {/* Hair (Dark Slate) */}
        <path
          d="M136.5 101 C136 91, 151 88, 157 95 C159 98, 158 104, 155 106 C154 101, 148 99, 141 101 C139 102, 138 104, 137 105 Z"
          fill="#0f172a"
        />

        {/* Mini Isometric Laptop on Lap */}
        <polygon
          points="122,155 142,165 156,158 136,148"
          fill="#94a3b8"
        />
        <polygon
          points="118,136 138,146 142,165 122,155"
          fill="#e2e8f0"
          stroke="#cbd5e1"
          strokeWidth="1"
        />
      </g>

      {/* ========================================================= */}
      {/* FLOATING "$" BADGE ABOVE SPIRAL BOARD                     */}
      {/* ========================================================= */}
      <g>
        {/* Isometric Mini Note Card */}
        <polygon
          points="360,82 390,97 390,118 360,103"
          fill="#cbd5e1"
          opacity="0.85"
        />
        <polygon
          points="357,84 387,99 387,120 357,105"
          fill="#e2e8f0"
        />
        <line x1="366" y1="97" x2="381" y2="104.5" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />
        <line x1="366" y1="103" x2="376" y2="108" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" />

        {/* Emerald Dollar Coin */}
        <circle cx="356" cy="84" r="10" fill="#10b981" />
        <circle cx="356" cy="84" r="7.8" stroke="#6ee7b7" strokeWidth="1" fill="none" />
        <text
          x="356"
          y="88"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="11"
          fontWeight="800"
          fontFamily="Manrope, sans-serif"
        >
          $
        </text>
      </g>

      {/* ========================================================= */}
      {/* UPRIGHT ISOMETRIC SPIRAL FINANCIAL BOARD / CALENDAR       */}
      {/* ========================================================= */}
      <g>
        {/* Bright Emerald Back Accent Plate (Right Edge Depth) */}
        <polygon
          points="296,86 416,146 416,259 296,199"
          fill="#10b981"
        />
        {/* Subtle Middle Sheet */}
        <polygon
          points="291,89 411,149 411,262 291,202"
          fill="#cbd5e1"
        />
        {/* Main Front Isometric Board */}
        <polygon
          points="286,92 406,152 406,265 286,205"
          fill="#f8fafc"
          stroke="#cbd5e1"
          strokeWidth="1.2"
        />
        {/* Top Dark/Emerald Header Banner */}
        <polygon
          points="286,92 406,152 406,176 286,116"
          fill="url(#mwBoardHeader)"
        />

        {/* Spiral Binder Rings along Top Isometric Edge */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const x = 297 + i * 14;
          const y = 97.5 + i * 7;
          return (
            <g key={i}>
              <path
                d={`M ${x - 2} ${y + 3} C ${x - 5} ${y - 7}, ${x + 6} ${y - 10}, ${x + 6} ${y - 1}`}
                stroke="#334155"
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx={x - 2} cy={y + 4} r="1.8" fill="#94a3b8" />
            </g>
          );
        })}

        {/* Left Column Mini Summary Bars on Board */}
        {[0, 1, 2, 3, 4].map((row) => {
          const yTop = 128 + row * 14;
          const isAccent = row === 1 || row === 3;
          return (
            <polygon
              key={row}
              points={`296,${yTop} 316,${yTop + 10} 316,${yTop + 18} 296,${yTop + 8}`}
              fill={isAccent ? "#a7f3d0" : "#cbd5e1"}
            />
          );
        })}

        {/* Right 4x4 Isometric Calendar / Milestone Grid */}
        {[0, 1, 2, 3].map((row) =>
          [0, 1, 2, 3].map((col) => {
            const x = 326 + col * 17;
            const y = 143 + col * 8.5 + row * 15;
            const isHighlighted = row === 1 && col === 1;
            const isCompleted = (row === 0 && col === 2) || (row === 2 && col === 3);
            return (
              <polygon
                key={`${row}-${col}`}
                points={`${x},${y} ${x + 12},${y + 6} ${x + 12},${y + 15} ${x},${y + 9}`}
                fill={
                  isHighlighted
                    ? "#ffe4e6"
                    : isCompleted
                      ? "#d1fae5"
                      : "#ffffff"
                }
                stroke={isHighlighted ? "#fda4af" : "#e2e8f0"}
                strokeWidth="1"
              />
            );
          }),
        )}

        {/* Hand-drawn Rose Target Circle around Milestone Cell */}
        <ellipse
          cx="349"
          cy="174"
          rx="11"
          ry="9"
          transform="rotate(24 349 174)"
          stroke="#f43f5e"
          strokeWidth="2.4"
          strokeDasharray="56 8"
          strokeLinecap="round"
          fill="none"
        />

        {/* Rose Checkmark on Lower Cell */}
        <path
          d="M361 205 L365 210 L374 201"
          stroke="#f43f5e"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>

      {/* ========================================================= */}
      {/* FLOATING EMERALD CHAT / NOTIFICATION BUBBLE (Left)        */}
      {/* ========================================================= */}
      <g>
        <polygon
          points="154,242 178,254 178,277 154,265"
          fill="#047857"
        />
        <polygon
          points="151,244 175,256 175,279 151,267"
          fill="#10b981"
        />
        {/* 3 Isometric Dots */}
        <circle cx="158" cy="259" r="1.9" fill="#ffffff" />
        <circle cx="163" cy="261.5" r="1.9" fill="#ffffff" />
        <circle cx="168" cy="264" r="1.9" fill="#ffffff" />
      </g>

      {/* Small Connector Plugs into Laptop Back Edge */}
      <polygon points="240,236 249,240.5 245,243 236,238.5" fill="#475569" />
      <polygon points="318,275 327,279.5 323,282 314,277.5" fill="#475569" />

      {/* ========================================================= */}
      {/* FOREGROUND LARGE ISOMETRIC LAPTOP DECK                    */}
      {/* ========================================================= */}
      <g>
        {/* Soft Ground Shadow */}
        <polygon
          points="180,282 268,238 386,297 298,341"
          fill="#0f172a"
          opacity="0.12"
        />

        {/* Dark Slate Bottom Chassis Thickness */}
        <path
          d="M182 276 L268 233 L380 289 L380 296 L296 338 C291 340.5, 285 340.5, 280 338 L182 289 Z"
          fill="#0f172a"
        />

        {/* Metallic Mid Rim */}
        <path
          d="M182 273 L268 230 L380 286 L296 328 C291 330.5, 285 330.5, 280 328 L182 279 Z"
          fill="#94a3b8"
        />

        {/* Top Brushed Deck Surface */}
        <path
          d="M185 272 L268 230.5 L377 285 L295 326 C290.5 328.2, 285.5 328.2, 281 326 L185 278 Z"
          fill="url(#mwLaptopSurface)"
        />

        {/* Recessed Keyboard Tray */}
        <polygon
          points="226,258 270,236 364,283 320,305"
          fill="#cbd5e1"
        />

        {/* Isometric Keyboard Keys (5 rows x 10 cols) */}
        {[0, 1, 2, 3, 4].map((r) =>
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((c) => {
            // Skip spacebar middle merges for realism
            if (r === 4 && (c === 4 || c === 5)) return null;
            const isSpacebar = r === 4 && c === 3;
            const keySpan = isSpacebar ? 3 : 1;

            // Base origin at top-left of keyboard tray (270, 238)
            // Step along length (down-right): (+8.6, +4.3)
            // Step across rows (down-left): (-7.6, +3.8)
            const x0 = 268 + c * 8.6 - r * 7.6;
            const y0 = 239 + c * 4.3 + r * 3.8;
            const wX = 6.6 * keySpan + (keySpan - 1) * 2;
            const wY = 3.3 * keySpan + (keySpan - 1) * 1;
            const dX = -5.4;
            const dY = 2.7;

            const isEmeraldKey = r === 0 && c === 9;

            return (
              <polygon
                key={`${r}-${c}`}
                points={`${x0},${y0} ${x0 + wX},${y0 + wY} ${x0 + wX + dX},${y0 + wY + dY} ${x0 + dX},${y0 + dY}`}
                fill={isEmeraldKey ? "#10b981" : "#1e293b"}
              />
            );
          }),
        )}

        {/* Isometric Trackpad on Palm Rest */}
        <polygon
          points="232,286 250,277 278,291 260,300"
          fill="#cbd5e1"
          opacity="0.85"
        />
      </g>
    </svg>
  );
}

export default function SignIn() {
  const { signIn, register, sessionError } = useAuth();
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

  const inputCardClass =
    "w-full rounded-lg border border-slate-100 bg-white px-4 py-3.5 text-base font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 shadow-[0_6px_22px_rgba(15,23,42,0.05)] outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/15 sm:px-5 sm:text-sm";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-900 px-4 py-8 sm:px-8 sm:py-12">
      {/* ========================================================= */}
      {/* GEOMETRIC BACKDROP IN MONEYWISE PALETTE (Slate & Emerald) */}
      {/* ========================================================= */}
      {/* Base Gradient + Diagonal Wave Split */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-emerald-800 via-emerald-900 to-slate-950"
      />
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        <path
          d="M 830 0 C 720 300, 690 610, 1080 900 L 1440 900 L 1440 0 Z"
          fill="#0f172a"
          fillOpacity="0.45"
        />
      </svg>

      {/* Top-Left Mint Triangle */}
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className="pointer-events-none absolute left-6 top-6 h-8 w-8 text-emerald-400 sm:left-12 sm:top-8"
      >
        <polygon points="4,4 36,18 10,36" fill="currentColor" />
      </svg>

      {/* Top-Left Dot Matrix Grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-6 top-20 hidden h-36 w-56 opacity-25 sm:block sm:left-12"
        style={{
          backgroundImage: "radial-gradient(#a7f3d0 2.2px, transparent 2.2px)",
          backgroundSize: "22px 22px",
        }}
      />

      {/* Top-Right Soft Translucent Circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-[22%] top-8 h-9 w-9 rounded-full bg-emerald-300/25"
      />

      {/* Bottom-Left Soft Translucent Large Circle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-8 left-6 h-44 w-44 rounded-full bg-emerald-400/15 sm:left-10"
      />

      {/* Bottom-Left Dashed Square + Mint Triangle */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 left-[28%] hidden sm:block"
      >
        <div className="h-9 w-9 rotate-12 border border-dashed border-emerald-300/50" />
        <svg
          viewBox="0 0 36 36"
          className="-mt-4 ml-4 h-7 w-7 text-emerald-400"
        >
          <polygon points="4,4 34,16 8,34" fill="currentColor" />
        </svg>
      </div>

      {/* Bottom-Right Dot Matrix Grid & White Accent Dot */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-8 right-10 hidden h-28 w-52 opacity-25 sm:block"
        style={{
          backgroundImage: "radial-gradient(#a7f3d0 2.2px, transparent 2.2px)",
          backgroundSize: "22px 22px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-6 h-7 w-7 rounded-full bg-white/90"
      />

      {/* ========================================================= */}
      {/* CENTERED FLOATING CARD WRAPPER (With Edge Ribbons)        */}
      {/* ========================================================= */}
      <div className="relative z-10 w-full max-w-[1040px]">
        {/* Left Peeking Emerald Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-8 top-[40%] hidden h-5 w-14 -skew-y-[22deg] bg-emerald-400 lg:block"
        />
        {/* Right Peeking Emerald Ribbon */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-8 bottom-[32%] hidden h-5 w-14 -skew-y-[22deg] bg-emerald-400 lg:block"
        />

        {/* Main White / Slate-50 Card */}
        <section className="flex flex-col rounded-[24px] bg-[#f8fafc] px-5 py-6 shadow-[0_28px_80px_rgba(2,6,23,0.45)] sm:rounded-[26px] sm:px-12 sm:py-10 lg:min-h-[560px] lg:px-16 lg:py-11">
          {/* Card Top Header: Logo Left + Pill Switch Right */}
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-slate-900 bg-white shadow-2xs">
                <span className="text-sm font-extrabold text-emerald-600">
                  M
                </span>
                <span
                  aria-hidden="true"
                  className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-[#f8fafc]"
                />
              </div>
              <span className="text-lg font-extrabold tracking-tight text-slate-900">
                Money<span className="text-emerald-500">Wise</span>
              </span>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={toggleMode}
              className="rounded-full border border-slate-300/90 bg-white/70 px-5 py-2 text-xs font-semibold text-slate-500 transition hover:border-emerald-600 hover:bg-white hover:text-emerald-700 disabled:opacity-60 sm:px-7"
            >
              {registering ? "Log in" : "Register"}
            </button>
          </header>

          {/* Card Center Content: Form Left + Isometric Illustration Right */}
          <div className="my-auto grid items-center gap-8 pb-1 pt-6 lg:grid-cols-[1fr_1.12fr] lg:gap-8 lg:pb-2 lg:pt-6">
            {/* Left Column: Clean Auth Form */}
            <div className="mx-auto w-full max-w-[360px] lg:mx-0 lg:ml-4">
              {/* Form Header */}
              <h1 className="mb-6 text-base font-extrabold text-slate-900 sm:text-lg">
                {registering
                  ? "Create your account"
                  : "Login to your account"}
              </h1>

              {/* Error & Notice Banners */}
              {(error || sessionError) && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{error || sessionError}</span>
                </div>
              )}

              {notice && (
                <div
                  role="status"
                  className="mb-4 flex items-start gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{notice}</span>
                </div>
              )}

              {/* Inputs */}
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
                      className={inputCardClass}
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
                    className={inputCardClass}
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
                    className={`${inputCardClass} pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 transition hover:text-emerald-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Action Row: Subtle Secondary Link Left + Pill CTA Right */}
                <div className=" flex items-center justify-between gap-4 pt-3">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={toggleMode}
                    className="text-xs font-medium text-slate-400 transition hover:text-emerald-700 disabled:opacity-60"
                  >
                    {registering
                      ? "Already have an account?"
                      : "Need an account?"}
                  </button>

                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-w-[116px] items-center justify-center gap-2 rounded-full bg-emerald-600 px-7 py-2.5 text-xs font-bold text-white shadow-lg shadow-emerald-600/30 transition hover:bg-emerald-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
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

            {/* Right Column: Isometric Finance Illustration */}
            <div className="order-last flex items-center justify-center">
              <IsometricFinanceIllustration />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
