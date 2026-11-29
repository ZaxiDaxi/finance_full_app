import { createContext, useCallback, useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";

const FinanceContext = createContext(null);

function normalizeRecord(row, type) {
  return {
    id: row.id,
    title: row.title,
    categoryId: row.category_id,
    category: row.category_name,
    amount: Number(row.amount),
    date: row[`${type}_date`].slice(0, 10),
    note: row.description || "",
    imageFilename: row.image_filename || null,
  };
}

function normalizeGoal(row) {
  return {
    id: String(row.id),
    name: row.title,
    description: row.description || "",
    targetDate: row.target_date || "",
    targetAmount: Number(row.target_amount),
    savedAmount: Number(row.current_savings),
    status: row.status,
  };
}

export function FinanceProvider({ children }) {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadVersion, setReloadVersion] = useState(0);
  const [savingsGoals, setSavingsGoals] = useState([]);
  const [balance, setBalance] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const options = { signal: controller.signal };
        const [income, expense, incomeCategories, expenseCategories, goals, accountBalance] = await Promise.all([
          apiRequest("/income", options),
          apiRequest("/expense", options),
          apiRequest("/income/categories", options),
          apiRequest("/expense/categories", options),
          apiRequest("/saving-goals", options),
          apiRequest("/balance", options),
        ]);
        if (!active) return;
        setSavingsGoals(goals.data.map(normalizeGoal));
        setBalance(accountBalance.data);
        setIncomes(income.data.map((row) => normalizeRecord(row, "income")));
        setExpenses(expense.data.map((row) => normalizeRecord(row, "expense")));
        setCategories({ income: incomeCategories.data, expense: expenseCategories.data });
      } catch (error) {
        if (active) setLoadError(error.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => { active = false; controller.abort(); };
  }, [reloadVersion]);

  const reload = useCallback(() => setReloadVersion((current) => current + 1), []);

  async function createCategory(type, name) {
    const result = await apiRequest(`/${type}/category`, {
      method: "POST", body: { name: name.trim() },
    });
    const category = { id: result.data.id, name: result.data.name, category_type: type };
    setCategories((current) => ({
      ...current,
      [type]: [...current[type], category].sort((a, b) => a.name.localeCompare(b.name)),
    }));
    return category;
  }

  async function saveRecord(type, data, id) {
    const category = categories[type].find((item) => item.name.toLowerCase() === data.category.trim().toLowerCase())
      || await createCategory(type, data.category);

    let body;
    if (data.imageFile) {
      const formData = new FormData();
      formData.append("categoryId", String(category.id));
      formData.append("title", data.title.trim());
      formData.append("description", data.note.trim());
      formData.append("amount", String(data.amount));
      formData.append(`${type}Date`, data.date);
      formData.append("image", data.imageFile);
      body = formData;
    } else {
      body = {
        categoryId: category.id,
        title: data.title.trim(),
        description: data.note.trim(),
        amount: data.amount,
        [`${type}Date`]: data.date,
        ...(data.removeImage ? { removeImage: true } : {}),
      };
    }

    const result = await apiRequest(`/${type}${id ? `/${id}` : ""}`, {
      method: id ? "PATCH" : "POST",
      body,
    });
    const record = normalizeRecord(result.data, type);
    const setter = type === "income" ? setIncomes : setExpenses;
    setter((current) => id
      ? current.map((item) => item.id === id ? record : item)
      : [...current, record]);
    reload();
    return record;
  }

  async function deleteRecord(type, id) {
    await apiRequest(`/${type}/${id}`, { method: "DELETE" });
    const setter = type === "income" ? setIncomes : setExpenses;
    setter((current) => current.filter((item) => item.id !== id));
    reload();
  }

  async function saveSavingsGoal(body, id) {
    const result = await apiRequest(id ? `/saving-goals/${id}` : "/saving-goals", {
      method: id ? "PATCH" : "POST", body,
    });
    if (body.allocation_amount === undefined) {
      reload();
      return;
    }

    const updated = normalizeGoal(result.data);
    setSavingsGoals(current => current.map(goal => goal.id === updated.id ? updated : goal));
    try {
      const accountBalance = await apiRequest("/balance");
      setBalance(accountBalance.data);
    } catch (error) {
      setLoadError(`Contribution saved. Could not refresh the balance: ${error.message}`);
    }
  }

  async function deleteSavingsGoal(id, confirmed = false) {
    await apiRequest(`/saving-goals/${id}`, {
      method: "DELETE",
      body: confirmed ? { transfer_to_balance: true } : undefined,
    });
    reload();
  }

  const value = {
    incomes, expenses, savingsGoals, totalSaving: Number(balance?.total_savings || 0),
    currentBalance: Number(balance?.available_balance || 0),
    incomeCategories: categories.income.map((item) => item.name),
    expenseCategories: categories.expense.map((item) => item.name),
    loading, loadError, reload,
    addIncome: (data) => saveRecord("income", data),
    updateIncome: (id, data) => saveRecord("income", data, id),
    deleteIncome: (id) => deleteRecord("income", id),
    addExpense: (data) => saveRecord("expense", data),
    updateExpense: (id, data) => saveRecord("expense", data, id),
    deleteExpense: (id) => deleteRecord("expense", id),
    addIncomeCategory: (name) => createCategory("income", name),
    addExpenseCategory: (name) => createCategory("expense", name),
    saveSavingsGoal, deleteSavingsGoal,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export { FinanceContext };
