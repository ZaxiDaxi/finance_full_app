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

function getEmptyForm(category = "") {
  return {
    title: "",
    category,
    amount: "",
    date: getTodayDate(),
    note: "",
    status: "pending",
  };
}

function formatMoney(amount) {
  return currencyFormatter.format(Number(amount) || 0);
}

function formatExpenseAmount(amount) {
  return `-${formatMoney(Math.abs(Number(amount) || 0))}`;
}

function formatDate(date) {
  return dateFormatter.format(new Date(date));
}

function getExpenseIcon(category = "") {
  const name = category.toLowerCase();

  if (name.includes("food")) return "restaurant";
  if (name.includes("rent") || name.includes("housing")) return "home";
  if (name.includes("transport")) return "directions_car";
  if (name.includes("util")) return "flash_on";
  if (name.includes("health")) return "medical_services";
  if (name.includes("shop")) return "shopping_bag";
  if (name.includes("education")) return "school";

  return "receipt_long";
}

function Expense() {
  const {
    expenses,
    expenseCategories,
    addExpense,
    updateExpense,
    deleteExpense,
    addExpenseCategory,
  } = useFinance();

  const firstCategory = expenseCategories[0] || "";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(getEmptyForm(firstCategory));
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  const expenseList = [...expenses]
    .map((expense, index) => {
      return {
        id: expense.id || `expense-${index + 1}`,
        title: expense.title || expense.name || "Untitled Expense",
        category: expense.category || "Other",
        amount: Number(expense.amount) || 0,
        date: expense.date || getTodayDate(),
        note: expense.note || "",
        status: expense.status || "pending",
      };
    })
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const categoryOptions = [
    ...new Set([
      ...expenseCategories,
      ...expenseList.map((expense) => expense.category),
    ]),
  ].filter(Boolean);

  const filteredExpenseList = expenseList.filter((expense) => {
    const isSameCategory =
      selectedCategory === "" || expense.category === selectedCategory;

    const isSameMonth =
      selectedMonth === "" || (expense.date || "").startsWith(selectedMonth);

    return isSameCategory && isSameMonth;
  });

  const totalExpense = expenseList.reduce((total, expense) => {
    return total + expense.amount;
  }, 0);

  const highestExpense = expenseList.reduce((highest, expense) => {
    if (!highest || expense.amount > highest.amount) {
      return expense;
    }

    return highest;
  }, null);

  const recentExpense = expenseList[0];

  function resetForm() {
    setFormData(getEmptyForm(categoryOptions[0] || ""));
    setNewCategory("");
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setError("");
    setFormData(getEmptyForm(categoryOptions[0] || ""));
    setNewCategory("");
    setEditingId(null);
    setShowForm(true);
  }

  function handleInputChange(event) {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  async function handleAddCategory() {
    const category = newCategory.trim();

    if (!category) {
      return;
    }

    setBusy(true);
    setError("");
    try {
      const created = await addExpenseCategory(category);
      setFormData((current) => ({ ...current, category: created.name }));
      setNewCategory("");
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const typedCategory = newCategory.trim();
    const selectedCategory = typedCategory || formData.category;

    if (!selectedCategory) {
      return;
    }

    const expenseData = {
      title: formData.title,
      category: selectedCategory,
      amount: Number(formData.amount),
      date: formData.date,
      note: formData.note,
      status: formData.status,
    };

    setBusy(true);
    setError("");
    try {
      if (editingId) await updateExpense(editingId, expenseData);
      else await addExpense(expenseData);
      resetForm();
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  function handleEdit(expense) {
    setError("");
    setFormData({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      date: expense.date,
      note: expense.note,
      status: expense.status,
    });

    setEditingId(expense.id);
    setNewCategory("");
    setShowForm(true);
  }

  async function handleDelete(id) {
    setBusy(true);
    setError("");
    try {
      await deleteExpense(id);
      if (editingId === id) resetForm();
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
                  {editingId ? "Edit Expense" : "Add Expense"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Save your expenses and keep them available across devices.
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
                  <label htmlFor="expense-title" className={labelClass}>
                    Expense Title / Name
                  </label>

                  <input
                    id="expense-title"
                    name="title"
                    type="text"
                    value={formData.title}
                    onChange={handleInputChange}
                    placeholder="Monthly Rent"
                    maxLength={150}
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="expense-category" className={labelClass}>
                    Category
                  </label>

                  <select
                    id="expense-category"
                    name="category"
                    value={formData.category}
                    onChange={handleInputChange}
                    required={!newCategory.trim()}
                    className={inputClass}
                  >
                    <option value="">Select a category</option>

                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_auto]">
                <div>
                  <label htmlFor="expense-new-category" className={labelClass}>
                    Add New Category
                  </label>

                  <input
                    id="expense-new-category"
                    type="text"
                    value={newCategory}
                    onChange={(event) => setNewCategory(event.target.value)}
                    placeholder="Office Supplies"
                    maxLength={100}
                    className={inputClass}
                  />
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    onClick={handleAddCategory}
                    className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 lg:w-auto"
                  >
                    Save Category
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="expense-amount" className={labelClass}>
                    Amount
                  </label>

                  <input
                    id="expense-amount"
                    name="amount"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleInputChange}
                    placeholder="300"
                    required
                    className={inputClass}
                  />
                </div>

                <div>
                  <label htmlFor="expense-date" className={labelClass}>
                    Date
                  </label>

                  <input
                    id="expense-date"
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
                <label htmlFor="expense-status" className={labelClass}>Status</label>
                <select id="expense-status" name="status" value={formData.status} onChange={handleInputChange} className={inputClass}>
                  <option value="pending">Pending</option><option value="cleared">Cleared</option>
                </select>
              </div>
              <div>
                <label htmlFor="expense-note" className={labelClass}>
                  Note / Description
                </label>

                <textarea
                  id="expense-note"
                  name="note"
                  rows="4"
                  value={formData.note}
                  onChange={handleInputChange}
                  placeholder="Monthly business expense"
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

                  {busy ? "Saving…" : editingId ? "Update Expense" : "Save Expense"}
                </button>

                <button
                  type="button"
                  onClick={resetForm}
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
          <h2 className="text-3xl font-bold text-slate-950">Expenses</h2>

          <p className="mt-2 text-base text-slate-600">
            Track and manage your outgoing funds.
          </p>
        </div>

        <ActionButton onClick={openAddForm} text="Add Expense" />
      </section>

      <section className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <SummaryCard
          title="Total Expense"
          value={formatMoney(totalExpense)}
          detail="Combined amount from all saved expense records."
          icon="payments"
          tone="slate"
        />

        <SummaryCard
          title="Expense Records"
          value={String(expenseList.length)}
          detail="Number of expense records currently stored."
          icon="receipt_long"
          tone="sky"
        />

        <SummaryCard
          title="Highest Expense"
          value={
            highestExpense ? formatMoney(highestExpense.amount) : formatMoney(0)
          }
          detail={
            highestExpense
              ? `${highestExpense.title} is your largest expense record.`
              : "No expense records available yet."
          }
          icon="trending_down"
          tone="indigo"
        />

        <SummaryCard
          title="Recent Expense"
          value={
            recentExpense ? formatMoney(recentExpense.amount) : formatMoney(0)
          }
          detail={
            recentExpense
              ? `${recentExpense.title} on ${formatDate(recentExpense.date)}`
              : "No recent expense to display."
          }
          icon="schedule"
          tone="emerald"
        />
      </section>

      <section>
        {error && <p role="alert" className="mb-4 rounded-lg bg-rose-50 p-3 text-rose-700">{error}</p>}
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <h3 className="text-2xl font-semibold text-slate-950">
                  Recent Expenses
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Add, edit, and delete expense records while keeping everything
                  synced.
                </p>
              </div>

              <div className="flex items-center gap-3 text-sm font-semibold text-slate-500">
                <span className="rounded-full bg-slate-100 px-3 py-2">
                  {filteredExpenseList.length} records
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <div>
                <label htmlFor="expense-category-filter" className={labelClass}>
                  Filter by Category
                </label>

                <select
                  id="expense-category-filter"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                  className={inputClass}
                >
                  <option value="">All categories</option>

                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="expense-month-filter" className={labelClass}>
                  Filter by Month
                </label>

                <input
                  id="expense-month-filter"
                  type="month"
                  value={selectedMonth}
                  onChange={(event) => setSelectedMonth(event.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="flex items-end">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory("");
                    setSelectedMonth("");
                  }}
                  disabled={selectedCategory === "" && selectedMonth === ""}
                  className="w-full rounded-lg border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 md:w-auto"
                >
                  Clear Filter
                </button>
              </div>
            </div>
          </div>

          {filteredExpenseList.length === 0 ? (
            <div className="px-6 py-12 text-center text-sm text-slate-500">
              {selectedCategory || selectedMonth
                ? "No expense records match the selected filters."
                : "No expense records yet. Click Add Expense to create your first one."}
            </div>
          ) : (
            <div className="space-y-4 p-6">
              {filteredExpenseList.map((expense) => (
                <article
                  key={expense.id}
                  className="rounded-xl border border-slate-200 p-5 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
                        <span className="material-symbols-outlined">
                          {getExpenseIcon(expense.category)}
                        </span>
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-xl font-semibold text-slate-950">
                            {expense.title}
                          </h4>

                          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                            {expense.category}
                          </span>
                        </div>

                        <p className="mt-2 text-sm text-slate-500">
                          {expense.note || "No note added"}
                        </p>

                        <div className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                          <span className="material-symbols-outlined text-base">
                            calendar_month
                          </span>

                          <span>{formatDate(expense.date)}</span>
                          <span className="capitalize">{expense.status}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-start gap-3 xl:items-end">
                      <p className="text-3xl font-bold text-rose-600">
                        {formatExpenseAmount(expense.amount)}
                      </p>

                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleEdit(expense)}
                          disabled={busy}
                          className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(expense.id)}
                          disabled={busy}
                          className="rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </article>
      </section>
    </main>
  );
}

export default Expense;
