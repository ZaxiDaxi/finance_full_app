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
    <>
    <Navbar />
    {loading || loadError ? (
      <main className="min-h-screen bg-slate-50 px-6 pt-28 md:ml-64">
        {loading ? <p role="status">Loading your records…</p> : <div role="alert" className="rounded-xl border border-rose-200 bg-white p-6">
          <p className="text-rose-700">{loadError}</p>
          <button onClick={reload} className="mt-4 rounded-lg bg-emerald-700 px-4 py-2 text-white">Retry connection</button>
        </div>}
      </main>
    ) : (
    <div className="pb-20 md:pb-0"><Routes>
      <Route path="/" element={<Dashboard />} />
      <Route path="/income" element={<Income />} />
      <Route path="/expense" element={<Expense />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/savings-goals" element={<SavingsGoals />} />
      <Route path="*" element={<NotFound />} />
    </Routes></div>
    )}
    </>
  );
}

function App() {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <main
        className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4"
        role="status"
      >
        <div className="flex h-11 w-11 animate-pulse items-center justify-center rounded-xl bg-slate-950 text-lg font-extrabold text-white shadow-sm">
          M
        </div>
        <p className="text-sm font-semibold text-slate-600">
          Restoring your session…
        </p>
      </main>
    );
  }
  if (!user) return <SignIn />;
  return <FinanceProvider key={user.userId} userId={user.userId}><FinanceApp /></FinanceProvider>;
}

export default App;
