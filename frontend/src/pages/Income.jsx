import { useState } from "react";
import { useFinance } from "../context/useFinance.jsx";
import SummaryCard from "../components/SummaryCard.jsx";
import ActionButton from "../components/ActionButton.jsx";
const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-500";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getEmptyForm() {
  return {
    title: "",
    category: "",
    amount: "",
    date: getTodayDate(),
    note: "",
    status: "pending",
  };
}

function formatMoney(amount) {
  return currencyFormatter.format(Number(amount) || 0);
}

function formatDate(date) {
  return dateFormatter.format(new Date(date));
}



function Income() {
  const { incomes, incomeCategories, addIncome, updateIncome, deleteIncome } = useFinance();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(getEmptyForm());
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");

  const incomeList = [...incomes]
    .map((income, index) => ({
      id: income.id || `income-${index + 1}`,
      title: income.title || income.source || income.name || "Untitled Income",
      category: income.category || "Other",
      amount: Number(income.amount) || 0,
      date: income.date || getTodayDate(),
      note: income.note || "",
      status: income.status || "pending",
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const filteredIncomeList = incomeList.filter((income) => {
    if (selectedMonth === "") {
      return true;
    }

    return (income.date || "").startsWith(selectedMonth);
  });

  const totalIncome = incomeList.reduce((total, income) => {
    return total + income.amount;
  }, 0);

  const highestIncome = incomeList.reduce((highest, income) => {
    if (!highest || income.amount > highest.amount) {
      return income;
    }

    return highest;
  }, null);

  const recentIncome = incomeList[0];

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function clearForm() {
    setFormData(getEmptyForm());
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setError("");
    setFormData(getEmptyForm());
    setEditingId(null);
    setShowForm(true);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");

    const incomeData = {
      title: formData.title,
      category: formData.category,
      amount: Number(formData.amount),
      date: formData.date,
      note: formData.note,
      status: formData.status,
    };

    try {
      if (editingId) await updateIncome(editingId, incomeData);
      else await addIncome(incomeData);
      clearForm();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  function handleEdit(income) {
    setError("");
    setEditingId(income.id);

    setFormData({
      title: income.title,
      category: income.category,
      amount: String(income.amount),
      date: income.date,
      note: income.note,
      status: income.status,
    });

    setShowForm(true);
  }

  async function handleDelete(id) {
    setBusy(true);
    setError("");
    try {
      await deleteIncome(id);
      if (editingId === id) clearForm();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  if (showForm) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 pb-8 pt-24 md:ml-64 md:px-8">
        <section className="mx-auto max-w-4xl">
          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-semibold text-slate-950">
                  {editingId ? "Edit Income" : "Add Income"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Save your income and keep it available across devices.
                </p>
              </div>

              {editingId && (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                  Editing
                </span>
              )}
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-rose-700">{error}</p>}
              <fieldset disabled={busy} className="space-y-4 disabled:opacity-60">
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <div>
                  <label htmlFor="income-title" className={labelClass}>
                    Income Title / Source
                  </label>

                  <input
                    id="income-title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Product Sales"
                    maxLength={150}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="income-category" className={labelClass}>
                    Category
                  </label>

                  <input
                    id="income-category"
                    name="category"
                    type="text"
                    value={formData.category}
                    onChange={handleInputChange}
                    placeholder="Freelance"
                    list="income-categories"
                    maxLength={100}
                    required
                    className={inputClass}
                  />
                  <datalist id="income-categories">{incomeCategories.map((category) => <option key={category} value={category} />)}</datalist>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="income-amount" className={labelClass}>
                    Amount
                  </label>

                  <input
                    id="income-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="500"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="income-date" className={labelClass}>
                    Date
                  </label>

                  <input
                    id="income-date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="income-status" className={labelClass}>Status</label>
                <select id="income-status" name="status" value={formData.status} onChange={handleInputChange} className={inputClass}>
                  <option value="pending">Pending</option><option value="cleared">Cleared</option>
                </select>
              </div>
              <div>
                <label htmlFor="income-note" className={labelClass}>
                  Note / Description
                </label>

                <textarea
                  id="income-note"
                  name="note"
                  rows="4"
                  value={formData.note}
                  onChange={handleInputChange}
                  placeholder="Daily income from sales"
                  className={inputClass}
                />
              </div>

              <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                >
                  <span className="material-symbols-outlined text-lg">
                    {editingId ? "save" : "add"}
                  </span>

                  {busy ? "Saving…" : editingId ? "Update Income" : "Save Income"}
                </button>

                <button
                  type="button"
                  onClick={clearForm}
                  className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  {editingId ? "Cancel Edit" : "Back"}
                </button>
              </div>
              </fieldset>
            </form>
          </article>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-8 pt-24 md:ml-64 md:px-8">
      <section className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-slate-950">Income Overview</h2>

          <p className="mt-2 text-base text-slate-600">
            Track and manage your revenue streams.
          </p>
        </div>

        <ActionButton onClick={openAddForm} text="Add Income"/>
      </section>

      <section className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Income"
          value={formatMoney(totalIncome)}
          detail="Combined amount from all saved income records."
          icon="payments"
          tone="emerald"
        />

        <SummaryCard
          title="Income Records"
          value={String(incomeList.length)}
          detail="Number of income records currently stored."
          icon="receipt_long"
          tone="sky"
        />

        <SummaryCard
          title="Highest Income"
          value={highestIncome ? formatMoney(highestIncome.amount) : formatMoney(0)}
          detail={
            highestIncome
              ? `${highestIncome.title} is your highest income record.`
              : "No income records available yet."
          }
          icon="trending_up"
          tone="indigo"
        />

        <SummaryCard
          title="Recent Income"
          value={recentIncome ? formatMoney(recentIncome.amount) : formatMoney(0)}
          detail={
            recentIncome
              ? `${recentIncome.title} on ${formatDate(recentIncome.date)}`
              : "No recent income to display."
          }
          icon="schedule"
          tone="slate"
        />
      </section>

      <section>
        {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-rose-700">{error}</p>}
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h3 className="text-2xl font-semibold text-slate-950">
                  Recent Income
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Add, edit, and delete records while keeping everything synced.
                </p>
              </div>

              <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
                <span className="rounded-full bg-slate-100 px-3 py-2">
                  {filteredIncomeList.length} records
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
              <div className="w-full sm:max-w-xs">
                <label htmlFor="income-month-filter" className={labelClass}>
                  Filter by Month
                </label>

                <input
                  id="income-month-filter"
                  type="month"
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className={inputClass}
                />
              </div>

              <button
                type="button"
                onClick={() => setSelectedMonth("")}
                disabled={selectedMonth === ""}
                className="rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Clear Filter
              </button>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden">
            {filteredIncomeList.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-slate-500">
                {selectedMonth
                  ? "No income records match the selected month."
                  : "No income records yet. Click Add Income to create your first one."}
              </div>
            ) : (
              <div className="space-y-4 p-4 sm:p-6">
                {filteredIncomeList.map((income) => (
                  <article
                    key={income.id}
                    className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-semibold text-slate-950">
                            {income.title}
                          </h4>
                          <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            {income.category}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-slate-500">
                          {income.note || "No note added"}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-500">
                          {formatDate(income.date)} •{" "}
                          <span className="capitalize">{income.status}</span>
                        </p>
                      </div>

                      <p className="shrink-0 text-lg font-bold text-emerald-700">
                        +{formatMoney(income.amount)}
                      </p>
                    </div>

                    <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                      <button
                        type="button"
                        onClick={() => handleEdit(income)}
                        disabled={busy}
                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(income.id)}
                        disabled={busy}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[820px]">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Source</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Note</th>
                  <th className="px-6 py-4 text-right">Amount</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {filteredIncomeList.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="px-6 py-12 text-center text-sm text-slate-500"
                    >
                      {selectedMonth
                        ? "No income records match the selected month."
                        : "No income records yet. Click Add Income to create your first one."}
                    </td>
                  </tr>
                ) : (
                  filteredIncomeList.map((income) => (
                    <tr key={income.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(income.date)}
                      </td>

                      <td className="px-6 py-4">
                        <p className="text-sm font-semibold text-slate-950">
                          {income.title}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                          {income.category}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {income.note || "No note added"}
                      </td>

                      <td className="px-6 py-4 text-right text-lg font-bold text-slate-950">
                        {formatMoney(income.amount)}
                      </td>

                      <td className="px-6 py-4">
                        <span className="text-sm capitalize">{income.status}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(income)}
                            disabled={busy}
                            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(income.id)}
                            disabled={busy}
                            className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </article>
      </section>
    </main>
  );
}

export default Income;
