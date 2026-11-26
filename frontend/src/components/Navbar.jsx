import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/useAuth.js";
import profileImage from "../assets/images.jpeg";

const mainLinks = [
  { to: "/", label: "Dashboard", icon: "dashboard", end: true },
  { to: "/income", label: "Income", icon: "payments" },
  { to: "/expense", label: "Expense", icon: "receipt_long" },
  { to: "/reports", label: "Reports", icon: "analytics" },
  { to: "/savings-goals", label: "Savings Goals", icon: "savings" },
];

function Navbar() {
  const { user, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function logout() {
    setBusy(true);
    setError("");
    try { await signOut(); } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }
  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3 transition duration-150 active:scale-95 ${
      isActive
        ? "bg-emerald-50 text-emerald-700 font-bold"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
    }`;
  return (
    <>
      <nav className="fixed left-0 top-0 z-50 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white py-6 shadow-sm md:flex">
        <div className="mb-8 flex items-center gap-3 px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 font-bold text-white shadow-sm">
            M
          </div>

          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-950">
              MoneyWise Tracker
            </h1>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Personal Finance
            </p>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-1 px-4">
          {mainLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={linkClass}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      <header className="fixed left-0 top-0 z-40 flex h-20 w-full items-center justify-between border-b border-slate-200 bg-slate-50 px-6 shadow-sm md:left-64 md:w-[calc(100%-16rem)]">
        <div className="flex items-center gap-3 md:hidden">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-950 font-bold text-white">
            M
          </div>
          <div>
            <h1 className="text-lg font-bold leading-tight text-slate-950">
              MoneyWise
            </h1>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Tracker
            </p>
          </div>
        </div>

        <div className="hidden md:block"></div>
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-3">
            <img
              src={profileImage}
              alt=""
              className="h-11 w-11 rounded-full object-cover"
            />
            <span className="hidden text-sm font-semibold text-slate-900 sm:inline">
              {user.username}
            </span>
          </div>
          <button type="button" disabled={busy} onClick={logout} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold disabled:opacity-60">
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>
        {error && <p role="alert" className="absolute right-4 top-20 rounded-lg bg-rose-50 p-3 text-rose-700">{error}</p>}
      </header>
      <nav aria-label="Mobile navigation" className="fixed bottom-0 left-0 z-50 flex w-full justify-around border-t border-slate-200 bg-white p-2 md:hidden">
        {mainLinks.map((link) => <NavLink key={link.to} to={link.to} end={link.end} className={({ isActive }) => `px-1 py-3 text-sm ${isActive ? "font-bold text-emerald-700" : "text-slate-600"}`}>{link.label}</NavLink>)}
      </nav>
    </>
  );
}

export default Navbar;
