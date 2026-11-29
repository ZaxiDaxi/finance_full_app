import { Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard.jsx";
import NotFound from "./pages/NotFound.jsx";
import Navbar from "./components/Navbar.jsx";
import Income from "./pages/Income.jsx";
import Reports from "./pages/Reports.jsx";
import SavingsGoals from "./pages/SavingsGoals.jsx";
import Expense from "./pages/Expense.jsx";
import SignIn from "./pages/SignIn.jsx";
import { useAuth } from "./context/useAuth.js";
import { FinanceProvider } from "./context/FinanceContext.jsx";
import { useFinance } from "./context/useFinance.jsx";

function FinanceApp() {
  const { loading, loadError, reload } = useFinance();
  return (
    <div className="min-h-screen bg-[var(--mw-bg)] text-[var(--mw-text)]">
      <Navbar />
      {loading || loadError ? (
        <main className="min-h-screen bg-[var(--mw-bg)] px-5 pt-28 md:ml-20 md:px-10">
          {loading ? (
            <div
              role="status"
              className="mw-card flex items-center gap-3.5 p-6 text-sm font-medium text-[var(--mw-text-muted)]"
            >
              <span className="h-2.5 w-2.5 animate-ping rounded-full bg-[#ec7195]" />
              <span>Loading your records…</span>
            </div>
          ) : (
            <div
              role="alert"
              className="mw-card max-w-xl border border-rose-500/30 p-6"
            >
              <p className="text-sm font-medium text-rose-500">{loadError}</p>
              <button
                onClick={reload}
                className="mt-4 rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95"
              >
                Retry connection
              </button>
            </div>
          )}
        </main>
      ) : (
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/income" element={<Income />} />
          <Route path="/expense" element={<Expense />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/savings-goals" element={<SavingsGoals />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      )}
    </div>
  );
}

function App() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center gap-3.5 bg-[var(--mw-bg)] px-4 text-[var(--mw-text)]"
        role="status"
      >
        <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-2xl bg-gradient-to-tr from-[#ec7195] to-[#858df4] text-lg font-extrabold text-white shadow-lg shadow-[#ec7195]/25">
          M
        </div>
        <p className="text-sm font-semibold text-[var(--mw-text-muted)]">
          Restoring your session…
        </p>
      </main>
    );
  }
  if (!user) return <SignIn />;
  return (
    <FinanceProvider key={user.userId} userId={user.userId}>
      <FinanceApp />
    </FinanceProvider>
  );
}

export default App;
