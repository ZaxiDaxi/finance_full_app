import { Link } from "react-router-dom";

function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--mw-bg)] px-4 pt-20 md:ml-20">
      <div className="mw-card max-w-md p-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#ec7195]">
          404
        </p>
        <h1 className="mt-2 text-2xl font-extrabold text-[var(--mw-text)]">
          Page not found
        </h1>
        <p className="mt-2 text-sm text-[var(--mw-text-muted)]">
          The page you are looking for does not exist in MoneyWise Tracker.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95"
        >
          Back to Dashboard
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
