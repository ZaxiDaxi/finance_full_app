import { NavLink, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  BarChart2,
  Briefcase,
  Camera,
  ChevronDown,
  Home,
  LogOut,
  Menu,
  Moon,
  Receipt,
  RefreshCw,
  Sun,
  Target,
  X,
} from "lucide-react";
import { useAuth } from "../context/useAuth.js";
import { useFinance } from "../context/useFinance.jsx";
import { useTheme } from "../context/useTheme.js";
import { getAvatarUrl } from "../lib/api.js";
import ProfileImageModal from "./ProfileImageModal.jsx";
import defaultProfileImage from "../assets/images.jpeg";

const mainLinks = [
  { to: "/", label: "Dashboard", Icon: Home, end: true },
  { to: "/income", label: "Income", Icon: Briefcase },
  { to: "/expense", label: "Expenses", Icon: Receipt },
  { to: "/reports", label: "Reports", Icon: BarChart2 },
  { to: "/savings-goals", label: "Savings Goals", Icon: Target },
];

function Navbar() {
  const { user, signOut } = useAuth();
  const { reload, loading, syncing } = useFinance();
  const { isDark, toggleTheme } = useTheme();
  const location = useLocation();
  const [openAtPath, setOpenAtPath] = useState(null);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [failedAvatarKey, setFailedAvatarKey] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const menuOpen = openAtPath === location.pathname;
  const uploadedAvatarUrl = getAvatarUrl(user?.profileImage);
  const avatarSrc =
    uploadedAvatarUrl && failedAvatarKey !== user?.profileImage
      ? uploadedAvatarUrl
      : defaultProfileImage;

  function openProfileModal() {
    setOpenAtPath(null);
    setProfileModalOpen(true);
  }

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

  return (
    <>
      {/* Desktop Slim Left Icon Rail */}
      <nav
        aria-label="Sidebar navigation"
        className="fixed left-0 top-0 z-50 hidden h-screen w-20 flex-col items-center justify-between border-r border-[var(--mw-border)] bg-[var(--mw-sidebar-bg)] py-7 transition-colors md:flex"
      >
        <NavLink
          to="/"
          title="MoneyWise Dashboard"
          className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#ec7195] to-[#858df4] text-sm font-extrabold text-white shadow-lg shadow-[#ec7195]/20 transition hover:scale-105"
        >
          M
        </NavLink>

        <div className="flex w-full flex-col items-center gap-3">
          {mainLinks.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={label}
              title={label}
              className={({ isActive }) =>
                `group relative flex h-12 w-full items-center justify-center transition ${
                  isActive
                    ? "text-[#ec7195]"
                    : "text-[var(--mw-text-subtle)] hover:text-[var(--mw-text)]"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-1/2 h-7 w-[3.5px] -translate-y-1/2 rounded-r-full bg-[#ec7195] shadow-[0_0_12px_rgba(236,113,149,0.9)]"
                    />
                  )}
                  <Icon className="h-[21px] w-[21px]" strokeWidth={1.9} />
                  <span className="pointer-events-none absolute left-16 z-50 whitespace-nowrap rounded-lg bg-[var(--mw-tooltip-bg)] px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
                    {label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>

        <button
          type="button"
          disabled={busy}
          onClick={logout}
          aria-label="Sign out"
          title="Sign out"
          className="group relative flex h-11 w-11 items-center justify-center rounded-xl text-[var(--mw-text-subtle)] transition hover:bg-[var(--mw-hover)] hover:text-[#ec7195] disabled:opacity-50"
        >
          <LogOut className="h-5 w-5" strokeWidth={1.9} />
          <span className="pointer-events-none absolute left-16 z-50 whitespace-nowrap rounded-lg bg-[var(--mw-tooltip-bg)] px-2.5 py-1 text-xs font-semibold text-white opacity-0 shadow-xl transition-opacity duration-150 group-hover:opacity-100">
            {busy ? "Signing out…" : "Sign out"}
          </span>
        </button>
      </nav>

      {/* Top Header Bar */}
      <header
        style={{ backgroundColor: "var(--mw-header-bg)" }}
        className="fixed left-0 top-0 z-40 flex h-20 w-full items-center justify-between gap-4 border-b border-[var(--mw-border)] px-4 backdrop-blur-md transition-colors sm:px-7 md:left-20 md:w-[calc(100%-5rem)] md:border-b-0 xl:px-10"
      >
        {/* Left: Page Title */}
        <div className="flex items-center gap-3">
          <NavLink
            to="/"
            onClick={closeMenu}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-[#ec7195] to-[#858df4] text-xs font-extrabold text-white shadow-md md:hidden"
          >
            M
          </NavLink>
          <h1 className="text-xl font-bold tracking-tight text-[var(--mw-text)] sm:text-2xl xl:text-[26px]">
            {activeItem.label}
          </h1>
        </div>

        {/* Right: Day/Night Toggle, Profile & Sync */}
        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? "Switch to day mode" : "Switch to night mode"}
            title={isDark ? "Switch to Day Mode" : "Switch to Night Mode"}
            className="inline-flex items-center gap-2 rounded-full border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-3.5 py-2 text-xs font-bold text-[var(--mw-text)] transition hover:border-[#ec7195]/60"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" strokeWidth={2} />
                <span className="hidden sm:inline">Day mode</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-[#858df4]" strokeWidth={2} />
                <span className="hidden sm:inline">Night mode</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={toggleMenu}
            aria-expanded={menuOpen}
            aria-controls="account-navigation-menu"
            aria-label={menuOpen ? "Close account menu" : "Open account menu"}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 transition hover:bg-[var(--mw-hover)]"
          >
            <span className="rounded-full bg-gradient-to-tr from-[#ec7195] via-[#a88beb] to-[#858df4] p-[2px] shadow-md shadow-[#ec7195]/20">
              <img
                src={avatarSrc}
                alt=""
                onError={() => {
                  if (user?.profileImage) setFailedAvatarKey(user.profileImage);
                }}
                className="block h-9 w-9 rounded-full border-2 border-[var(--mw-bg)] object-cover sm:h-10 sm:w-10"
              />
            </span>
            <ChevronDown
              className={`h-4 w-4 text-[var(--mw-text-muted)] transition-transform duration-200 ${
                menuOpen ? "rotate-180 text-[#ec7195]" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={reload}
            disabled={loading || syncing}
            title="Sync records"
            aria-label="Sync records"
            className="hidden h-9 w-9 items-center justify-center rounded-xl text-[var(--mw-text-muted)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)] disabled:opacity-50 sm:flex"
          >
            <RefreshCw
              className={`h-[18px] w-[18px] ${loading || syncing ? "animate-spin text-[#ec7195]" : ""}`}
              strokeWidth={1.8}
            />
          </button>

          <button
            type="button"
            onClick={toggleMenu}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] text-[var(--mw-text)] md:hidden"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {error && (
          <p
            role="alert"
            className="absolute right-6 top-20 rounded-xl border border-rose-500/30 bg-[var(--mw-surface)] px-4 py-2.5 text-xs font-medium text-rose-500 shadow-xl"
          >
            {error}
          </p>
        )}
      </header>

      {/* Account & Mobile Navigation Popover */}
      {menuOpen && (
        <div className="fixed inset-0 z-40">
          <div
            aria-hidden="true"
            onClick={closeMenu}
            className="fixed inset-0 bg-black/35 backdrop-blur-[2px]"
          />

          <nav
            id="account-navigation-menu"
            aria-label="Account and navigation menu"
            className="mw-card fixed left-4 right-4 top-20 z-50 overflow-hidden p-3.5 sm:left-auto sm:right-8 sm:w-80"
          >
            <div className="mb-3 rounded-2xl bg-[var(--mw-surface-inner)] px-3.5 py-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={openProfileModal}
                  aria-label="Change profile image"
                  title="Change profile image"
                  className="group relative shrink-0 rounded-full bg-gradient-to-tr from-[#ec7195] to-[#858df4] p-[2px]"
                >
                  <img
                    src={avatarSrc}
                    alt=""
                    onError={() => {
                      if (user?.profileImage) setFailedAvatarKey(user.profileImage);
                    }}
                    className="h-11 w-11 rounded-full border-2 border-[var(--mw-surface)] object-cover"
                  />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--mw-surface)] bg-[#ec7195] text-white shadow-sm transition group-hover:scale-110">
                    <Camera className="h-2.5 w-2.5" />
                  </span>
                </button>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[var(--mw-text)]">
                    {user.username}
                  </p>
                  <p className="truncate text-xs text-[var(--mw-text-muted)]">
                    {user.email || "Personal Finance Account"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={openProfileModal}
                className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] px-3 py-2 text-xs font-semibold text-[var(--mw-text)] transition hover:border-[#ec7195]/60 hover:text-[#ec7195]"
              >
                <Camera className="h-3.5 w-3.5 text-[#ec7195]" />
                <span>{user.profileImage ? "Change profile image" : "Upload profile image"}</span>
              </button>
            </div>

            {/* Links */}
            <div className="space-y-1 py-1">
              {mainLinks.map(({ to, label, Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition ${
                      isActive
                        ? "bg-[#ec7195]/15 font-bold text-[var(--mw-pink-text)]"
                        : "font-medium text-[var(--mw-text-secondary)] hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
                    }`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <span className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{label}</span>
                      </span>
                      {isActive && (
                        <span className="h-2 w-2 rounded-full bg-[#ec7195]" />
                      )}
                    </>
                  )}
                </NavLink>
              ))}
            </div>

            {error && (
              <p
                role="alert"
                className="mt-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-500"
              >
                {error}
              </p>
            )}

            <div className="mt-2.5 border-t border-[var(--mw-border)] pt-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={logout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/25 bg-rose-500/10 px-4 py-2.5 text-sm font-semibold text-[var(--mw-pink-text)] transition hover:bg-rose-500/20 disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" />
                <span>{busy ? "Signing out…" : "Sign out"}</span>
              </button>
            </div>
          </nav>
        </div>
      )}

      {profileModalOpen && (
        <ProfileImageModal onClose={() => setProfileModalOpen(false)} />
      )}
    </>
  );
}

export default Navbar;
