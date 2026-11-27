import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { ChevronDown, LogOut, Menu, X } from "lucide-react";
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
  const location = useLocation();
  const [openAtPath, setOpenAtPath] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const menuOpen = openAtPath === location.pathname;

  function closeMenu() {
    setOpenAtPath(null);
  }

  function toggleMenu() {
    setOpenAtPath((current) =>
      current === location.pathname ? null : location.pathname,
    );
  }

  useEffect(() => {
    if (!menuOpen) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setOpenAtPath(null);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen]);

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await signOut();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  const activeItem =
    mainLinks.find((link) =>
      link.end
        ? location.pathname === link.to
        : location.pathname.startsWith(link.to),
    ) || mainLinks[0];

  const desktopLinkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-lg px-4 py-3 transition duration-150 active:scale-95 ${
      isActive
        ? "bg-emerald-50 text-emerald-700 font-bold"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
    }`;

  const mobileLinkClass = ({ isActive }) =>
    `flex items-center justify-between rounded-xl px-3.5 py-3 text-sm transition ${
      isActive
        ? "bg-emerald-50 font-bold text-emerald-700"
        : "font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950"
    }`;

  return (
    <>
      {/* Desktop Left Sidebar */}
      <nav
        aria-label="Sidebar navigation"
        className="fixed left-0 top-0 z-50 hidden h-screen w-64 flex-col border-r border-slate-200 bg-white py-6 shadow-sm md:flex"
      >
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
              className={desktopLinkClass}
            >
              <span className="material-symbols-outlined">{link.icon}</span>
              <span>{link.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>

      {/* Top Header Bar (Mobile + Desktop) */}
      <header className="fixed left-0 top-0 z-50 flex h-18 w-full items-center justify-between border-b border-slate-200 bg-white/95 px-4 shadow-2xs backdrop-blur-md sm:px-6 md:left-64 md:h-20 md:w-[calc(100%-16rem)] md:bg-slate-50 md:backdrop-blur-none">
        {/* Mobile Brand Link */}
        <NavLink
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-2.5 md:hidden"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-950 text-sm font-bold text-white shadow-2xs">
            M
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-950">
              MoneyWise
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Tracker
            </p>
          </div>
        </NavLink>

        <div className="hidden md:block" />

        {/* Desktop Profile + Sign Out */}
        <div className="hidden items-center gap-5 md:flex">
          <div className="flex items-center gap-3">
            <img
              src={profileImage}
              alt=""
              className="h-10 w-10 rounded-full object-cover ring-2 ring-white"
            />
            <span className="text-sm font-semibold text-slate-900">
              {user.username}
            </span>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={logout}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-800 transition hover:bg-slate-100 disabled:opacity-60"
          >
            {busy ? "Signing out…" : "Sign out"}
          </button>
        </div>

        {/* Mobile Dropdown Trigger Button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="mobile-dropdown-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex items-center gap-2.5 rounded-full border border-slate-200 bg-slate-50 py-1.5 pl-2 pr-3 text-sm font-semibold text-slate-800 shadow-2xs transition hover:border-emerald-300 hover:bg-white active:scale-[0.98]"
          >
            <img
              src={profileImage}
              alt=""
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="max-w-[110px] truncate text-xs font-bold text-slate-800">
              {activeItem.label}
            </span>
            <ChevronDown
              className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                menuOpen ? "rotate-180 text-emerald-700" : ""
              }`}
            />
            <span className="ml-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900 text-white">
              {menuOpen ? (
                <X className="h-3.5 w-3.5" />
              ) : (
                <Menu className="h-3.5 w-3.5" />
              )}
            </span>
          </button>
        </div>

        {/* Error Alert (Desktop) */}
        {error && (
          <p
            role="alert"
            className="absolute right-4 top-20 hidden rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700 shadow-md md:block"
          >
            {error}
          </p>
        )}
      </header>

      {/* Mobile Dropdown Backdrop + Menu Panel */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          {/* Tap-outside Backdrop */}
          <div
            aria-hidden="true"
            onClick={closeMenu}
            className="fixed inset-0 bg-slate-950/30 backdrop-blur-[2px]"
          />

          {/* Dropdown Menu Card */}
          <nav
            id="mobile-dropdown-menu"
            aria-label="Mobile navigation"
            className="fixed left-3 right-3 top-[4.75rem] z-50 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-2xl shadow-slate-950/20 sm:left-auto sm:right-6 sm:w-80"
          >
            {/* Signed-in Account Summary */}
            <div className="mb-2 flex items-center gap-3 rounded-xl bg-slate-50 px-3.5 py-3">
              <img
                src={profileImage}
                alt=""
                className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-white"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold text-slate-950">
                  {user.username}
                </p>
                <p className="truncate text-xs text-slate-500">
                  {user.email || "Personal Finance Account"}
                </p>
              </div>
            </div>

            {/* Navigation Links */}
            <div className="space-y-1 py-1">
              {mainLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.end}
                  onClick={closeMenu}
                  className={mobileLinkClass}
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <span className="material-symbols-outlined text-[20px]">
                          {link.icon}
                        </span>
                        <span>{link.label}</span>
                      </span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
              >
                {error}
              </p>
            )}

            {/* Divider + Sign Out */}
            <div className="mt-2 border-t border-slate-100 pt-2">
              <button
                type="button"
                disabled={busy}
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:border-rose-200 hover:bg-rose-50 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                <span>{busy ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          </nav>
        </div>
      )}
    </>
  );
}

export default Navbar;
