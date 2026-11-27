import { useState } from "react";
import { LucideHandCoins } from "lucide-react";
import ActionButton from "../components/ActionButton";
import SavingGoalCard from "../components/SavingGoalCard";
import { useFinance } from "../context/useFinance.jsx";

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

const inputClass = "mw-input";
const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]";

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
    Number(selectedGoal?.targetAmount || 0) -
      Number(selectedGoal?.savedAmount || 0),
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
    <main className="min-h-screen bg-[var(--mw-bg)] px-4 pb-10 pt-24 sm:px-7 md:ml-20 xl:px-10">
      <div className="mx-auto max-w-[1380px]">
        <section className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <h2 className="text-2xl font-bold text-[var(--mw-text)]">
              Saving Goals
            </h2>
            <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
              Track and manage your progress towards financial milestones.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionButton text="Add new goal" onClick={openAddGoalForm} />
            <button
              type="button"
              onClick={openFeedGoalForm}
              disabled={isFeedDisabled}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-6 py-3 text-sm font-bold text-[var(--mw-text)] transition hover:bg-[var(--mw-hover)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Feed your goals
            </button>
          </div>
        </section>

        {activeForm === "add" && (
          <section className="mw-card mb-6 p-6">
            <h3 className="text-xl font-bold text-[var(--mw-text)]">
              Create a new goal
            </h3>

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
                  className="rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95"
                >
                  Save goal
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-5 py-3 text-sm font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {activeForm === "feed" && (
          <section className="mw-card mb-6 p-6">
            <h3 className="text-xl font-bold text-[var(--mw-text)]">
              Feed your goals
            </h3>
            <p className="mt-1 text-sm text-[var(--mw-text-muted)]">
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
                  className={`${inputClass} opacity-75`}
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

              <div className="rounded-2xl border border-[#858df4]/25 bg-[#858df4]/10 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-purple-text)]">
                  Available to move
                </p>
                <p className="mt-1 text-2xl font-extrabold text-[var(--mw-text)]">
                  {currency.format(currentBalance)}
                </p>
                <p className="mt-1.5 text-xs text-[var(--mw-text-secondary)]">
                  Remaining for this goal:{" "}
                  {currency.format(selectedGoalRemaining)}
                </p>
              </div>

              {feedError && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-500 md:col-span-2">
                  {feedError}
                </div>
              )}

              <div className="flex gap-3 pt-2 md:col-span-2">
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#ec7195]/20 transition hover:opacity-95"
                >
                  Feed goal
                </button>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded-xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-5 py-3 text-sm font-semibold text-[var(--mw-text-secondary)] transition hover:bg-[var(--mw-hover)]"
                >
                  Cancel
                </button>
              </div>
            </form>
          </section>
        )}

        {!activeForm && isFeedDisabled && (
          <section className="mw-card-subtle mb-6 px-6 py-4 text-xs text-[var(--mw-text-muted)]">
            {savingsGoals.length === 0
              ? "Add a savings goal first before feeding money into it."
              : currentBalance <= 0
                ? "There is no available balance to move into savings right now."
                : "All savings goals have already reached their targets."}
          </section>
        )}

        <section>
          <div className="mw-card flex flex-col justify-between p-5 sm:p-6">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#ec7195]/25 bg-[#ec7195]/15 text-[var(--mw-pink-text)]">
                  <LucideHandCoins className="h-7 w-7" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
                    Total Saved
                  </span>
                  <h3 className="mt-1 text-2xl font-extrabold text-[var(--mw-text)] sm:text-3xl">
                    {currency.format(totalSaving)}
                  </h3>
                </div>
              </div>

              <div className="flex w-full flex-col justify-center gap-2 sm:w-[56%]">
                <div className="flex justify-between text-xs font-semibold uppercase tracking-wider text-[var(--mw-text-muted)]">
                  <div>Overall Progress</div>
                  <div className="text-[var(--mw-positive)]">
                    {overallProgress}%
                  </div>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--mw-track)]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#858df4] via-[#a88beb] to-[#ec7195] transition-all duration-300"
                    style={{ width: `${overallProgress}%` }}
                  />
                </div>
                <div className="text-xs text-[var(--mw-text-subtle)]">
                  {currency.format(totalGoalSaved)} of{" "}
                  {currency.format(totalGoalTarget)}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {savingsGoals.length > 0 ? (
            savingsGoals.map((goal) => (
              <SavingGoalCard
                key={goal.id}
                goal={goal}
                onClear={clearCompletedSavingsGoal}
              />
            ))
          ) : (
            <div className="mw-card-subtle border-dashed p-10 text-center text-sm text-[var(--mw-text-muted)] md:col-span-2 xl:col-span-3">
              No savings goals yet. Add your first goal to get started.
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default SavingsGoals;
