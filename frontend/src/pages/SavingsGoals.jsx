import { useState } from "react";
import { LucideHandCoins } from "lucide-react";
import ActionButton from "../components/ActionButton";
import SavingGoalCard from "../components/SavingGoalCard";
import { useFinance } from "../context/useFinance.jsx";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-500";

const labelClass = "mb-2 block text-sm font-semibold text-slate-700";

const emptyGoalForm = {
  name: "",
  emoji: "",
  targetAmount: "",
  targetDate: "",
};

const emptyFeedForm = {
  amount: "",
  goalId: "",
};

function SavingsGoals() {
  const {
    totalSaving,
    currentBalance,
    savingsGoals,
    addSavingsGoal,
    feedSavingsGoal,
    clearCompletedSavingsGoal,
  } = useFinance();
  const [activeForm, setActiveForm] = useState(null);
  const [goalForm, setGoalForm] = useState(emptyGoalForm);
  const [feedForm, setFeedForm] = useState(emptyFeedForm);
  const [feedError, setFeedError] = useState("");
  const feedableGoals = savingsGoals.filter(
    (goal) => Number(goal.savedAmount || 0) < Number(goal.targetAmount || 0),
  );
  const selectedGoal = savingsGoals.find((goal) => goal.id === feedForm.goalId);
  const selectedGoalRemaining = Math.max(
    Number(selectedGoal?.targetAmount || 0) - Number(selectedGoal?.savedAmount || 0),
    0,
  );

  const totalGoalTarget = savingsGoals.reduce(
    (sum, goal) => sum + Number(goal.targetAmount || 0),
    0,
  );

  const totalGoalSaved = savingsGoals.reduce(
    (sum, goal) => sum + Number(goal.savedAmount || 0),
    0,
  );

  const overallProgress =
    totalGoalTarget > 0
      ? Math.round((totalGoalSaved / totalGoalTarget) * 100)
      : 0;

  function openAddGoalForm() {
    setGoalForm(emptyGoalForm);
    setFeedError("");
    setActiveForm("add");
  }

  function openFeedGoalForm() {
    setFeedForm({
      amount: "",
      goalId: feedableGoals[0]?.id || "",
    });
    setFeedError("");
    setActiveForm("feed");
  }

  function handleGoalFormChange(event) {
    const { name, value } = event.target;

    setGoalForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleFeedFormChange(event) {
    const { name, value } = event.target;

    setFeedError("");
    setFeedForm((currentForm) => ({
      ...currentForm,
      [name]: value,
    }));
  }

  function handleGoalSubmit(event) {
    event.preventDefault();

    if (!goalForm.name.trim() || !goalForm.targetAmount || !goalForm.targetDate) {
      return;
    }

    addSavingsGoal({
      name: goalForm.name,
      emoji: goalForm.emoji,
      targetAmount: goalForm.targetAmount,
      targetDate: goalForm.targetDate,
      savedAmount: 0,
    });

    setGoalForm(emptyGoalForm);
    setActiveForm(null);
  }

  function handleFeedSubmit(event) {
    event.preventDefault();

    const transferAmount = Number(feedForm.amount) || 0;

    if (!feedForm.goalId) {
      setFeedError("Choose a goal to fund.");
      return;
    }

    if (transferAmount <= 0) {
      setFeedError("Enter an amount greater than 0.");
      return;
    }

    if (transferAmount > currentBalance) {
      setFeedError("You cannot move more than the current balance.");
      return;
    }

    if (selectedGoalRemaining <= 0) {
      setFeedError("This goal has already reached its target.");
      return;
    }

    if (transferAmount > selectedGoalRemaining) {
      setFeedError(
        `You can only add up to ${currency.format(selectedGoalRemaining)} to this goal.`,
      );
      return;
    }

    const didTransfer = feedSavingsGoal(feedForm.goalId, transferAmount);

    if (!didTransfer) {
      setFeedError("The transfer could not be completed.");
      return;
    }

    setFeedForm(emptyFeedForm);
    setFeedError("");
    setActiveForm(null);
  }

  function handleCancel() {
    setGoalForm(emptyGoalForm);
    setFeedForm(emptyFeedForm);
    setFeedError("");
    setActiveForm(null);
  }

  const isFeedDisabled = feedableGoals.length === 0 || currentBalance <= 0;

  return (
    <main className="min-h-screen bg-slate-50 px-4 pb-8 pt-24 md:ml-64 md:px-8">
      <p role="status" className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-900">
        Savings demo: goals and contributions are saved only in this browser for your account. They do not sync across devices.
      </p>
      <section className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-950">Saving Goals</h2>
          <p className="mt-2 text-slate-600">
            Track and manage your progress towards financial milestones.
          </p>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <ActionButton text="Add new goal" onClick={openAddGoalForm} />
          <button
            type="button"
            onClick={openFeedGoalForm}
            disabled={isFeedDisabled}
            className="flex items-center justify-center gap-2 rounded-sm border border-slate-300 bg-white px-8 py-3 text-lg font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Feed your goals
          </button>
        </div>
      </section>

      {activeForm === "add" && (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-950">Create a new goal</h3>

          <form
            className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2"
            onSubmit={handleGoalSubmit}
          >
            <div>
              <label htmlFor="name" className={labelClass}>
                Goal name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={goalForm.name}
                onChange={handleGoalFormChange}
                placeholder="Buy Laptop"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="emoji" className={labelClass}>
                Emoji
              </label>
              <input
                id="emoji"
                name="emoji"
                type="text"
                value={goalForm.emoji}
                onChange={handleGoalFormChange}
                placeholder="💻"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="targetAmount" className={labelClass}>
                Money to save
              </label>
              <input
                id="targetAmount"
                name="targetAmount"
                type="number"
                min="0"
                value={goalForm.targetAmount}
                onChange={handleGoalFormChange}
                placeholder="2000"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="targetDate" className={labelClass}>
                Expected date
              </label>
              <input
                id="targetDate"
                name="targetDate"
                type="date"
                value={goalForm.targetDate}
                onChange={handleGoalFormChange}
                className={inputClass}
              />
            </div>

            <div className="flex gap-3 pt-2 md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Save goal
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {activeForm === "feed" && (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-xl font-bold text-slate-950">Feed your goals</h3>
          <p className="mt-2 text-sm text-slate-500">
            Move part of your current balance into a selected savings goal.
          </p>

          <form
            className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2"
            onSubmit={handleFeedSubmit}
          >
            <div>
              <label htmlFor="current-balance" className={labelClass}>
                Current balance
              </label>
              <input
                id="current-balance"
                type="text"
                value={currency.format(currentBalance)}
                readOnly
                className={`${inputClass} bg-slate-50 text-slate-600`}
              />
            </div>

            <div>
              <label htmlFor="feed-goal" className={labelClass}>
                Choose a goal
              </label>
              <select
                id="feed-goal"
                name="goalId"
                value={feedForm.goalId}
                onChange={handleFeedFormChange}
                className={inputClass}
              >
                {feedableGoals.map((goal) => (
                  <option key={goal.id} value={goal.id}>
                    {goal.emoji || "🎯"} {goal.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="feed-amount" className={labelClass}>
                How much to move
              </label>
              <input
                id="feed-amount"
                name="amount"
                type="number"
                min="0"
                step="0.01"
                value={feedForm.amount}
                onChange={handleFeedFormChange}
                placeholder="250"
                className={inputClass}
              />
            </div>

            <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-4 py-3">
              <p className="text-sm font-semibold text-emerald-800">
                Available to move
              </p>
              <p className="mt-1 text-2xl font-bold text-emerald-900">
                {currency.format(currentBalance)}
              </p>
              <p className="mt-2 text-sm text-emerald-700">
                Remaining for this goal: {currency.format(selectedGoalRemaining)}
              </p>
            </div>

            {feedError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 md:col-span-2">
                {feedError}
              </div>
            )}

            <div className="flex gap-3 pt-2 md:col-span-2">
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Feed goal
              </button>
              <button
                type="button"
                onClick={handleCancel}
                className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
          </form>
        </section>
      )}

      {!activeForm && isFeedDisabled && (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white px-6 py-4 text-sm text-slate-500 shadow-sm">
          {savingsGoals.length === 0
            ? "Add a savings goal first before feeding money into it."
            : currentBalance <= 0
              ? "There is no available balance to move into savings right now."
              : "All savings goals have already reached their targets."}
        </section>
      )}

      <section>
        <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                <LucideHandCoins className="h-7 w-7" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold uppercase text-slate-500">
                  Total Saved
                </span>
                <h3 className="text-2xl font-bold text-slate-950 sm:text-3xl">
                  {currency.format(totalSaving)}
                </h3>
              </div>
            </div>

            <div className="flex w-full flex-col justify-center gap-1.5 sm:w-[56%]">
              <div className="flex justify-between text-xs font-semibold uppercase text-slate-500">
                <div>Overall Progress</div>
                <div>{overallProgress}%</div>
              </div>
              <div>
                <div className="h-2 w-full rounded-full bg-slate-200">
                  <div
                    className="h-2 rounded-full bg-emerald-600 transition-all duration-300"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
              </div>
              <div className="text-xs text-slate-500">
                {currency.format(totalGoalSaved)} of{" "}
                {currency.format(totalGoalTarget)}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {savingsGoals.length > 0 ? (
          savingsGoals.map((goal) => (
            <SavingGoalCard
              key={goal.id}
              goal={goal}
              onClear={clearCompletedSavingsGoal}
            />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
            No savings goals yet. Add your first goal to get started.
          </div>
        )}
      </section>
    </main>
  );
}

export default SavingsGoals;
