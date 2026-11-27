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
    status: row.status,
  };
}

function readSavings(key) {
  try {
    const goals = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(goals) ? goals : [];
  } catch {
    return [];
  }
}

export function FinanceProvider({ children, userId }) {
  const [incomes, setIncomes] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState({ income: [], expense: [] });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadVersion, setReloadVersion] = useState(0);
  const savingsKey = `moneywise:savings:${userId}`;
  const [savingsGoals, setSavingsGoals] = useState(() => readSavings(savingsKey));

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    async function load() {
      setLoading(true);
      setLoadError("");
      try {
        const options = { signal: controller.signal };
        const [income, expense, incomeCategories, expenseCategories] = await Promise.all([
          apiRequest("/income", options),
          apiRequest("/expense", options),
          apiRequest("/income/categories", options),
          apiRequest("/expense/categories", options),
        ]);
        if (!active) return;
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

  useEffect(() => {
    localStorage.setItem(savingsKey, JSON.stringify(savingsGoals));
  }, [savingsKey, savingsGoals]);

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
    const result = await apiRequest(`/${type}${id ? `/${id}` : ""}`, {
      method: id ? "PATCH" : "POST",
      body: {
        categoryId: category.id,
        title: data.title.trim(),
        description: data.note.trim(),
        amount: data.amount,
        [`${type}Date`]: data.date,
        status: data.status || "pending",
      },
    });
    const record = normalizeRecord(result.data, type);
    const setter = type === "income" ? setIncomes : setExpenses;
    setter((current) => id
      ? current.map((item) => item.id === id ? record : item)
      : [...current, record]);
    return record;
  }

  async function deleteRecord(type, id) {
    await apiRequest(`/${type}/${id}`, { method: "DELETE" });
    const setter = type === "income" ? setIncomes : setExpenses;
    setter((current) => current.filter((item) => item.id !== id));
  }

  // Savings APIs do not exist yet. Keep the existing demo separate for each account.
  const totalSaving = savingsGoals.reduce((sum, goal) => sum + Number(goal.savedAmount || 0), 0);
  const currentBalance = incomes.reduce((sum, item) => sum + item.amount, 0)
    - expenses.reduce((sum, item) => sum + item.amount, 0) - totalSaving;

  function addSavingsGoal(goal) {
    setSavingsGoals((current) => [...current, {
      id: crypto.randomUUID(),
      name: goal.name.trim() || "Untitled Goal",
      emoji: goal.emoji.trim() || "🎯",
      targetAmount: Number(goal.targetAmount) || 0,
      savedAmount: 0,
      targetDate: goal.targetDate,
    }]);
  }

  function feedSavingsGoal(id, value) {
    const amount = Number(value);
    const goal = savingsGoals.find((item) => item.id === id);
    if (!goal || !Number.isFinite(amount) || amount <= 0 || amount > currentBalance
      || amount > goal.targetAmount - goal.savedAmount) return false;
    setSavingsGoals((current) => current.map((item) => item.id === id
      ? { ...item, savedAmount: item.savedAmount + amount } : item));
    return true;
  }

  function clearCompletedSavingsGoal(id) {
    const goal = savingsGoals.find((item) => item.id === id);
    if (!goal || goal.targetAmount <= 0 || goal.savedAmount < goal.targetAmount) return false;
    setSavingsGoals((current) => current.filter((item) => item.id !== id));
    return true;
  }

  const value = {
    incomes, expenses, savingsGoals, totalSaving, currentBalance,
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
    addSavingsGoal, feedSavingsGoal, clearCompletedSavingsGoal,
  };

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export { FinanceContext };
