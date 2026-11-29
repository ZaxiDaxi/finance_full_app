import { useState } from "react";
import { Image as ImageIcon } from "lucide-react";
import { useFinance } from "../context/useFinance.jsx";
import { getRecordImageUrl } from "../lib/api.js";
import SummaryCard from "../components/SummaryCard.jsx";
import ActionButton from "../components/ActionButton.jsx";
import MonthPicker from "../components/MonthPicker.jsx";
import RecordImageField from "../components/RecordImageField.jsx";
import RecordImageModal from "../components/RecordImageModal.jsx";

const currencyFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "2-digit",
  year: "numeric",
});

const inputClass = "mw-input";
const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]";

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
  const [imageFile, setImageFile] = useState(null);
  const [existingImageFilename, setExistingImageFilename] = useState(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [previewRecord, setPreviewRecord] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedMonth, setSelectedMonth] = useState("");

  const expenseList = [...expenses]
    .map((expense, index) => ({
      id: expense.id || `expense-${index + 1}`,
      title: expense.title || expense.name || "Untitled Expense",
      category: expense.category || "Other",
      amount: Number(expense.amount) || 0,
      date: expense.date || getTodayDate(),
      note: expense.note || "",
      imageFilename: expense.imageFilename || null,
    }))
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
    setImageFile(null);
    setExistingImageFilename(null);
    setRemoveExistingImage(false);
    setNewCategory("");
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setError("");
    setFormData(getEmptyForm(categoryOptions[0] || ""));
    setImageFile(null);
    setExistingImageFilename(null);
    setRemoveExistingImage(false);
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
    if (!category) return;

    setBusy(true);
    setError("");
    try {
      const created = await addExpenseCategory(category);
      setFormData((current) => ({ ...current, category: created.name }));
      setNewCategory("");
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const typedCategory = newCategory.trim();
    const chosenCategory = typedCategory || formData.category;

    if (!chosenCategory) return;

    const expenseData = {
      title: formData.title,
      category: chosenCategory,
      amount: Number(formData.amount),
      date: formData.date,
      note: formData.note,
      imageFile,
      removeImage: removeExistingImage,
    };

    setBusy(true);
    setError("");
    try {
      if (editingId) await updateExpense(editingId, expenseData);
      else await addExpense(expenseData);
      resetForm();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function handleEdit(expense) {
    setError("");
    setFormData({
      title: expense.title,
      category: expense.category,
      amount: String(expense.amount),
      date: expense.date,
      note: expense.note,
    });
    setImageFile(null);
    setExistingImageFilename(expense.imageFilename || null);
    setRemoveExistingImage(false);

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
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  if (showForm) {
    return (
      <main className="min-h-screen bg-[var(--mw-bg)] px-4 pb-10 pt-24 sm:px-7 md:ml-20 xl:px-10">
        <section className="mx-auto max-w-4xl">
          <article className="mw-card p-6 sm:p-8">
            <div className="mb-6 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold text-[var(--mw-text)]">
                  {editingId ? "Edit Expense" : "Add Expense"}
                </h2>
                <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
                  Save your expenses and keep them available across devices.
                </p>
              </div>

              {editingId && (
                <span className="rounded-full border border-[#858df4]/30 bg-[#858df4]/15 px-3 py-1 text-xs font-semibold text-[var(--mw-blue-text)]">
                  Editing
                </span>
              )}
            </div>

            <form className="space-y-4" onSubmit={handleSubmit}>
              {error && (
                <p
                  role="alert"
                  className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-500"
                >
                  {error}
                </p>
              )}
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
                      className="w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-4 py-3 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] lg:w-auto"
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

                <RecordImageField
                  inputId="expense-image"
                  label="Receipt / Expense Image (Optional)"
                  selectedFile={imageFile}
                  existingImageFilename={existingImageFilename}
                  removeExistingImage={removeExistingImage}
                  disabled={busy}
                  onSelectFile={(file) => {
                    setImageFile(file);
                    if (file) setRemoveExistingImage(false);
                  }}
                  onRemoveImage={() => {
                    if (imageFile) {
                      setImageFile(null);
                    } else if (existingImageFilename) {
                      setRemoveExistingImage(true);
                    }
                  }}
                />

                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95"
                  >
                    <span className="material-symbols-outlined text-lg">
                      {editingId ? "save" : "add"}
                    </span>
                    {busy
                      ? "Saving…"
                      : editingId
                        ? "Update Expense"
                        : "Save Expense"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-5 py-3 text-sm font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] hover:text-[var(--mw-text)]"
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
    <main className="min-h-screen bg-[var(--mw-bg)] px-4 pb-10 pt-24 sm:px-7 md:ml-20 xl:px-10">
      <div className="mx-auto max-w-[1380px]">
        <section className="mb-7 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-[var(--mw-text)]">
              Expenses
            </h2>
            <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
              Track and manage your outgoing funds.
            </p>
          </div>

          <ActionButton onClick={openAddForm} text="Add Expense" />
        </section>

        <section className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Expense"
            value={formatMoney(totalExpense)}
            detail="Combined amount from all saved expense records."
            icon="payments"
            tone="sky"
          />

          <SummaryCard
            title="Expense Records"
            value={String(expenseList.length)}
            detail="Number of expense records currently stored."
            icon="receipt_long"
            tone="emerald"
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
            tone="slate"
          />
        </section>

        <section>
          {error && (
            <p
              role="alert"
              className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-sm text-rose-500"
            >
              {error}
            </p>
          )}
          <article className="mw-card overflow-hidden">
            <div className="border-b border-[var(--mw-border)] px-6 py-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <h3 className="text-xl font-bold text-[var(--mw-text)]">
                    Recent Expenses
                  </h3>
                  <p className="mt-1 text-xs text-[var(--mw-text-muted)]">
                    Add, edit, and delete expense records while keeping everything
                    synced.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold text-[var(--mw-text-secondary)]">
                  <span className="rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] px-3.5 py-1.5">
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
                  <MonthPicker
                    id="expense-month-filter"
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    placeholder="All months (MM/YYYY)"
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
                    className="w-full rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-4 py-3 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] disabled:cursor-not-allowed disabled:opacity-40 md:w-auto"
                  >
                    Clear Filter
                  </button>
                </div>
              </div>
            </div>

            {filteredExpenseList.length === 0 ? (
              <div className="px-6 py-12 text-center text-sm text-[var(--mw-text-muted)]">
                {selectedCategory || selectedMonth
                  ? "No expense records match the selected filters."
                  : "No expense records yet. Click Add Expense to create your first one."}
              </div>
            ) : (
              <div className="space-y-4 p-5 sm:p-6">
                {filteredExpenseList.map((expense) => (
                  <article
                    key={expense.id}
                    className="mw-card-subtle p-5 transition hover:border-[var(--mw-border-strong)]"
                  >
                    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                      <div className="flex items-start gap-4">
                        {expense.imageFilename ? (
                          <button
                            type="button"
                            onClick={() => setPreviewRecord(expense)}
                            title="View attached receipt image"
                            aria-label={`View image for ${expense.title}`}
                            className="group relative h-14 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#ec7195]/35 bg-[var(--mw-surface)] shadow-sm transition hover:scale-105"
                          >
                            <img
                              src={getRecordImageUrl(expense.imageFilename)}
                              alt={`Receipt for ${expense.title}`}
                              className="h-full w-full object-cover"
                            />
                          </button>
                        ) : (
                          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#858df4]/25 bg-[#858df4]/15 text-[var(--mw-blue-text)]">
                            <span className="material-symbols-outlined">
                              {getExpenseIcon(expense.category)}
                            </span>
                          </div>
                        )}

                        <div>
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h4 className="text-lg font-bold text-[var(--mw-text)]">
                              {expense.title}
                            </h4>
                            <span className="inline-flex rounded-full bg-[var(--mw-surface)] px-3 py-1 text-xs font-semibold text-[var(--mw-text-secondary)] border border-[var(--mw-border)]">
                              {expense.category}
                            </span>
                            {expense.imageFilename && (
                              <button
                                type="button"
                                onClick={() => setPreviewRecord(expense)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#ec7195]/30 bg-[#ec7195]/10 px-2.5 py-0.5 text-xs font-semibold text-[#ec7195] transition hover:bg-[#ec7195]/20"
                              >
                                <ImageIcon className="h-3 w-3" />
                                <span>View Image</span>
                              </button>
                            )}
                          </div>

                          <p className="mt-1.5 text-sm text-[var(--mw-text-muted)]">
                            {expense.note || "No note added"}
                          </p>

                          <div className="mt-2.5 flex items-center gap-2 text-xs text-[var(--mw-text-subtle)]">
                            <span className="material-symbols-outlined text-base">
                              calendar_month
                            </span>
                            <span>{formatDate(expense.date)}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-3 xl:items-end">
                        <p className="text-2xl font-extrabold text-[var(--mw-pink-text)]">
                          {formatExpenseAmount(expense.amount)}
                        </p>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(expense)}
                            disabled={busy}
                            className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] px-3.5 py-2 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)]"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(expense.id)}
                            disabled={busy}
                            className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-[var(--mw-pink-text)] transition hover:bg-rose-500/20"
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
      </div>

      {previewRecord && (
        <RecordImageModal
          record={previewRecord}
          onClose={() => setPreviewRecord(null)}
        />
      )}
    </main>
  );
}

export default Expense;
