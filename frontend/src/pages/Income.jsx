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

const generalIncomeCategories = [
  "Salary",
  "Freelance",
  "Business",
  "Investments",
  "Bonus",
  "Part-Time",
  "Commission",
  "Rental",
  "Gift",
];

const ADD_CATEGORY_OPTION = "__add_new__";

function getTodayDate() {
  return new Date().toISOString().slice(0, 10);
}

function getEmptyForm(category = "Salary") {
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

function formatDate(date) {
  return dateFormatter.format(new Date(date));
}

function Income() {
  const {
    incomes,
    incomeCategories,
    addIncome,
    updateIncome,
    deleteIncome,
    addIncomeCategory,
  } = useFinance();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [categoryNotice, setCategoryNotice] = useState("");
  const [newCategory, setNewCategory] = useState("");

  const [formData, setFormData] = useState(getEmptyForm());
  const [imageFile, setImageFile] = useState(null);
  const [existingImageFilename, setExistingImageFilename] = useState(null);
  const [removeExistingImage, setRemoveExistingImage] = useState(false);
  const [previewRecord, setPreviewRecord] = useState(null);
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
      imageFilename: income.imageFilename || null,
    }))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  const generalLowerSet = new Set(
    generalIncomeCategories.map((cat) => cat.toLowerCase()),
  );
  const customCategoryMap = new Map();
  [...incomeCategories, ...incomeList.map((item) => item.category)]
    .filter(Boolean)
    .forEach((cat) => {
      const trimmed = cat.trim();
      const lower = trimmed.toLowerCase();
      if (
        trimmed &&
        lower !== "other" &&
        !generalLowerSet.has(lower) &&
        !customCategoryMap.has(lower)
      ) {
        customCategoryMap.set(lower, trimmed);
      }
    });
  const customCategories = [...customCategoryMap.values()].sort((a, b) =>
    a.localeCompare(b),
  );
  const allCategoryOptions = [...customCategories, ...generalIncomeCategories];
  const isAddingCategory = formData.category === ADD_CATEGORY_OPTION;

  const filteredIncomeList = incomeList.filter((income) => {
    if (selectedMonth === "") return true;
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
    if (name === "category") {
      setCategoryNotice("");
      if (value !== ADD_CATEGORY_OPTION) {
        setNewCategory("");
      }
    }

    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function clearForm() {
    setFormData(getEmptyForm(allCategoryOptions[0] || "Salary"));
    setImageFile(null);
    setExistingImageFilename(null);
    setRemoveExistingImage(false);
    setNewCategory("");
    setCategoryNotice("");
    setEditingId(null);
    setShowForm(false);
  }

  function openAddForm() {
    setError("");
    setCategoryNotice("");
    setNewCategory("");
    setFormData(getEmptyForm(allCategoryOptions[0] || "Salary"));
    setImageFile(null);
    setExistingImageFilename(null);
    setRemoveExistingImage(false);
    setEditingId(null);
    setShowForm(true);
  }

  async function handleAddCategory() {
    const trimmed = newCategory.trim();
    if (!trimmed) return;

    setError("");
    setCategoryNotice("");

    const existingMatch = allCategoryOptions.find(
      (cat) => cat.toLowerCase() === trimmed.toLowerCase(),
    );
    if (existingMatch) {
      setFormData((current) => ({ ...current, category: existingMatch }));
      setNewCategory("");
      setCategoryNotice(`Selected "${existingMatch}"`);
      return;
    }

    setBusy(true);
    try {
      const created = await addIncomeCategory(trimmed);
      setFormData((current) => ({ ...current, category: created.name }));
      setNewCategory("");
      setCategoryNotice(`Added "${created.name}"`);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const selectedCategory = isAddingCategory
      ? newCategory.trim()
      : formData.category;

    if (!selectedCategory || selectedCategory === ADD_CATEGORY_OPTION) {
      setError("Please select or enter a category.");
      return;
    }

    setBusy(true);
    setError("");
    setCategoryNotice("");

    const incomeData = {
      title: formData.title,
      category: selectedCategory,
      amount: Number(formData.amount),
      date: formData.date,
      note: formData.note,
      imageFile,
      removeImage: removeExistingImage,
    };

    try {
      if (editingId) await updateIncome(editingId, incomeData);
      else await addIncome(incomeData);
      clearForm();
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  function handleEdit(income) {
    setError("");
    setCategoryNotice("");
    setNewCategory("");
    setEditingId(income.id);
    setImageFile(null);
    setExistingImageFilename(income.imageFilename || null);
    setRemoveExistingImage(false);

    const matchedCategory = allCategoryOptions.find(
      (cat) => cat.toLowerCase() === (income.category || "").toLowerCase(),
    );

    if (matchedCategory) {
      setFormData({
        title: income.title,
        category: matchedCategory,
        amount: String(income.amount),
        date: income.date,
        note: income.note,
      });
    } else {
      setFormData({
        title: income.title,
        category: ADD_CATEGORY_OPTION,
        amount: String(income.amount),
        date: income.date,
        note: income.note,
      });
      setNewCategory(income.category || "");
    }

    setShowForm(true);
  }

  async function handleDelete(id) {
    setBusy(true);
    setError("");
    try {
      await deleteIncome(id);
      if (editingId === id) clearForm();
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
                  {editingId ? "Edit Income" : "Add Income"}
                </h2>
                <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
                  Save your income and keep it available across devices.
                </p>
              </div>

              {editingId && (
                <span className="rounded-full border border-[#ec7195]/30 bg-[#ec7195]/15 px-3 py-1 text-xs font-semibold text-[var(--mw-pink-text)]">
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
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <label
                        htmlFor="income-category"
                        className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]"
                      >
                        Category
                      </label>
                      {categoryNotice && (
                        <span
                          role="status"
                          className="rounded-full bg-[#52b788]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--mw-positive)]"
                        >
                          {categoryNotice}
                        </span>
                      )}
                    </div>

                    <select
                      id="income-category"
                      name="category"
                      value={formData.category}
                      onChange={handleInputChange}
                      required
                      className={inputClass}
                    >
                      <option value="">Select a category</option>
                      {customCategories.length > 0 && (
                        <optgroup label="Your Categories">
                          {customCategories.map((category) => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))}
                        </optgroup>
                      )}
                      <optgroup label="General">
                        {generalIncomeCategories.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Add">
                        <option value={ADD_CATEGORY_OPTION}>+ Add new</option>
                      </optgroup>
                    </select>

                    {isAddingCategory && (
                      <div className="mt-3 flex gap-2">
                        <label htmlFor="income-new-category" className="sr-only">
                          New category name
                        </label>
                        <input
                          id="income-new-category"
                          type="text"
                          autoFocus
                          required
                          value={newCategory}
                          onChange={(event) => setNewCategory(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              handleAddCategory();
                            }
                          }}
                          placeholder="Enter new category…"
                          maxLength={100}
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={handleAddCategory}
                          disabled={!newCategory.trim() || busy}
                          className="shrink-0 rounded-xl bg-[#ec7195] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          Add
                        </button>
                      </div>
                    )}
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

                <RecordImageField
                  inputId="income-image"
                  label="Attachment / Income Image (Optional)"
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
                    {busy ? "Saving…" : editingId ? "Update Income" : "Save Income"}
                  </button>

                  <button
                    type="button"
                    onClick={clearForm}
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
              Income Overview
            </h2>
            <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
              Track and manage your revenue streams.
            </p>
          </div>

          <ActionButton onClick={openAddForm} text="Add Income" />
        </section>

        <section className="mb-7 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-4">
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
            value={
              highestIncome ? formatMoney(highestIncome.amount) : formatMoney(0)
            }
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
                    Recent Income
                  </h3>
                  <p className="mt-1 text-xs text-[var(--mw-text-muted)]">
                    Add, edit, and delete records while keeping everything synced.
                  </p>
                </div>

                <div className="flex items-center gap-3 text-xs font-semibold text-[var(--mw-text-secondary)]">
                  <span className="rounded-full border border-[var(--mw-border)] bg-[var(--mw-surface-inner)] px-3.5 py-1.5">
                    {filteredIncomeList.length} records
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end">
                <div className="w-full sm:max-w-xs">
                  <label htmlFor="income-month-filter" className={labelClass}>
                    Filter by Month
                  </label>
                  <MonthPicker
                    id="income-month-filter"
                    value={selectedMonth}
                    onChange={setSelectedMonth}
                    placeholder="All months (MM/YYYY)"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedMonth("")}
                  disabled={selectedMonth === ""}
                  className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-4 py-3 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear Filter
                </button>
              </div>
            </div>

            {/* Mobile Card List */}
            <div className="md:hidden">
              {filteredIncomeList.length === 0 ? (
                <div className="px-6 py-12 text-center text-sm text-[var(--mw-text-muted)]">
                  {selectedMonth
                    ? "No income records match the selected month."
                    : "No income records yet. Click Add Income to create your first one."}
                </div>
              ) : (
                <div className="space-y-4 p-4 sm:p-6">
                  {filteredIncomeList.map((income) => (
                    <article
                      key={income.id}
                      className="mw-card-subtle p-4 transition hover:border-[var(--mw-border-strong)]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-base font-bold text-[var(--mw-text)]">
                              {income.title}
                            </h4>
                            <span className="inline-flex rounded-full bg-[#ec7195]/15 px-2.5 py-0.5 text-xs font-semibold text-[var(--mw-pink-text)]">
                              {income.category}
                            </span>
                            {income.imageFilename && (
                              <button
                                type="button"
                                onClick={() => setPreviewRecord(income)}
                                className="inline-flex items-center gap-1 rounded-full border border-[#ec7195]/30 bg-[#ec7195]/10 px-2.5 py-0.5 text-xs font-semibold text-[#ec7195] transition hover:bg-[#ec7195]/20"
                              >
                                <ImageIcon className="h-3 w-3" />
                                <span>View Image</span>
                              </button>
                            )}
                          </div>
                          <p className="mt-1.5 text-xs text-[var(--mw-text-muted)]">
                            {income.note || "No note added"}
                          </p>
                          <p className="mt-2 text-xs font-medium text-[var(--mw-text-subtle)]">
                            {formatDate(income.date)}
                          </p>
                        </div>

                        <p className="shrink-0 text-lg font-extrabold text-[var(--mw-positive)]">
                          +{formatMoney(income.amount)}
                        </p>
                      </div>

                      <div className="mt-4 flex justify-end gap-2 border-t border-[var(--mw-border)] pt-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(income)}
                          disabled={busy}
                          className="rounded-lg border border-[var(--mw-border-strong)] bg-[var(--mw-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(income.id)}
                          disabled={busy}
                          className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-[var(--mw-pink-text)] transition hover:bg-rose-500/20"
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
                <thead className="bg-[var(--mw-surface-inner)] text-left text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-subtle)]">
                  <tr>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4">Source</th>
                    <th className="px-6 py-4">Category</th>
                    <th className="px-6 py-4">Note</th>
                    <th className="px-6 py-4 text-right">Amount</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[var(--mw-border)]">
                  {filteredIncomeList.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-6 py-12 text-center text-sm text-[var(--mw-text-muted)]"
                      >
                        {selectedMonth
                          ? "No income records match the selected month."
                          : "No income records yet. Click Add Income to create your first one."}
                      </td>
                    </tr>
                  ) : (
                    filteredIncomeList.map((income) => (
                      <tr
                        key={income.id}
                        className="transition hover:bg-[var(--mw-hover)]"
                      >
                        <td className="px-6 py-4 text-sm text-[var(--mw-text-muted)]">
                          {formatDate(income.date)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {income.imageFilename && (
                              <button
                                type="button"
                                onClick={() => setPreviewRecord(income)}
                                title="View attached image"
                                aria-label={`View image for ${income.title}`}
                                className="h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#ec7195]/35 bg-[var(--mw-surface)] transition hover:scale-105"
                              >
                                <img
                                  src={getRecordImageUrl(income.imageFilename)}
                                  alt={`Attachment for ${income.title}`}
                                  className="h-full w-full object-cover"
                                />
                              </button>
                            )}
                            <div>
                              <p className="text-sm font-bold text-[var(--mw-text)]">
                                {income.title}
                              </p>
                              {income.imageFilename && (
                                <button
                                  type="button"
                                  onClick={() => setPreviewRecord(income)}
                                  className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-[#ec7195] hover:underline"
                                >
                                  <ImageIcon className="h-3 w-3" />
                                  <span>View Image</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span className="inline-flex rounded-full bg-[#ec7195]/15 px-3 py-1 text-xs font-semibold text-[var(--mw-pink-text)]">
                            {income.category}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-sm text-[var(--mw-text-muted)]">
                          {income.note || "No note added"}
                        </td>

                        <td className="px-6 py-4 text-right text-base font-extrabold text-[var(--mw-positive)]">
                          +{formatMoney(income.amount)}
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(income)}
                              disabled={busy}
                              className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-3 py-1.5 text-xs font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)]"
                            >
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(income.id)}
                              disabled={busy}
                              className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-[var(--mw-pink-text)] transition hover:bg-rose-500/20"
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

export default Income;
