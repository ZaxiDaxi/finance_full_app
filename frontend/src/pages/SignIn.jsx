import { useState } from "react";
import { useAuth } from "../context/useAuth.js";

const inputClass = "mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-emerald-600";

export default function SignIn() {
  const { signIn, register, sessionError } = useAuth();
  const [registering, setRegistering] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ username: "", email: "", password: "" });

  function change(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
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
        setNotice("Account created. Sign in with your new account.");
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
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-12">
      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="mb-6 font-bold text-emerald-700">MoneyWise Tracker</p>
        <h1 className="text-3xl font-bold text-slate-950">{registering ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-3 text-slate-600">Sign in to manage your income and expenses.</p>
        {(error || sessionError) && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-rose-700">{error || sessionError}</p>}
        {notice && <p role="status" className="mt-4 rounded-lg bg-emerald-50 p-3 text-emerald-800">{notice}</p>}
        <form onSubmit={submit} className="mt-6 space-y-4">
          {registering && <label className="block font-semibold text-slate-700">Username
            <input name="username" autoComplete="username" maxLength={50} required value={form.username} onChange={change} className={inputClass} />
          </label>}
          <label className="block font-semibold text-slate-700">Email
            <input name="email" type="email" autoComplete="email" maxLength={254} required value={form.email} onChange={change} className={inputClass} />
          </label>
          <label className="block font-semibold text-slate-700">Password
            <input name="password" type="password" autoComplete={registering ? "new-password" : "current-password"} minLength={registering ? 8 : undefined} required value={form.password} onChange={change} className={inputClass} />
          </label>
          <button disabled={busy} className="w-full rounded-lg bg-emerald-700 px-4 py-3 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">
            {busy ? "Please wait…" : registering ? "Create account" : "Sign in"}
          </button>
        </form>
        <button type="button" disabled={busy} onClick={() => { setRegistering(!registering); setError(""); setNotice(""); }} className="mt-5 text-sm font-semibold text-emerald-700">
          {registering ? "Already have an account? Sign in" : "Need an account? Register"}
        </button>
      </section>
    </main>
  );
}
