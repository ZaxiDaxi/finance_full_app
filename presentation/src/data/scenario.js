// Fictional record IDs. The responses project selected controller fields.
const goalPath = "/api/saving-goals/1";
export const steps = [
  {
    title: "Record income",
    method: "POST",
    path: "/api/income",
    body: {
      title: "Salary",
      categoryId: 1,
      incomeDate: "2026-11-01",
      amount: 1000,
    },
    status: 201,
    message: "Income created successfully",
    fields: { amount: "1000.00" },
    income: 1000,
    reason:
      "Recording earnings gives this empty account its first spendable funds.",
  },
  {
    title: "Record an expense",
    method: "POST",
    path: "/api/expense",
    body: {
      title: "Rent",
      categoryId: 11,
      expenseDate: "2026-11-02",
      amount: 300,
    },
    status: 201,
    message: "Expense created successfully",
    fields: { amount: "300.00" },
    expense: 300,
    reason: "The rent expense reduces available funds by $300.",
  },
  {
    title: "Create a $500 goal",
    method: "POST",
    path: "/api/saving-goals",
    body: { title: "Laptop", target_amount: 500 },
    status: 201,
    message: "Saving goal created successfully",
    fields: { status: "active", current_savings: "0.00" },
    reason: "An unfunded target reserves no money.",
  },
  ...[200, 350, 300].map((amount, i) => ({
    title: ["Allocate $200", "Attempt $350", "Allocate final $300"][i],
    method: "PATCH",
    path: goalPath,
    body: { allocation_amount: amount },
    status: i === 1 ? 400 : 200,
    message: "Saving goal updated successfully",
    fields: {
      status: i === 2 ? "completed" : "active",
      current_savings: i === 2 ? "500.00" : "200.00",
    },
    error:
      i === 1
        ? "Allocation requires an active goal with enough remaining target"
        : undefined,
    allocated: i === 1 ? 0 : amount,
    reason: [
      "Both checks pass. The contribution reserves $200.",
      "Only $300 remains to reach the target. The transaction rolls back.",
      "The contribution exactly fills the target. All $500 stays reserved.",
    ][i],
  })),
];
export function snapshot(n) {
  const done = steps.slice(0, n);
  const sum = (k) => done.reduce((total, s) => total + (s[k] || 0), 0);
  const income = sum("income"),
    expense = sum("expense"),
    saved = sum("allocated");
  return {
    income,
    expense,
    saved,
    balance: income - expense - saved,
    status: n < 3 ? "No goal" : saved === 500 ? "Completed" : "Active",
  };
}
export const dollars = (n) => "$" + n.toLocaleString("en-US");
