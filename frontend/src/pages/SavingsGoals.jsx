import { useEffect, useRef, useState } from "react";
import { LoaderCircle, LucideHandCoins } from "lucide-react";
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
  description: "",
  initialAmount: "",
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
    saveSavingsGoal,
    deleteSavingsGoal,
  } = useFinance();
  const formDialog = useRef(null);
  const confirmationDialog = useRef(null);
  const [decision, setDecision] = useState(null);
  const [busy, setBusy] = useState(false);
  const [activeForm, setActiveForm] = useState(null);
  const [goalForm, setGoalForm] = useState(emptyGoalForm);
  const [feedForm, setFeedForm] = useState(emptyFeedForm);
  const [feedError, setFeedError] = useState("");

  useEffect(() => {
    const dialog = formDialog.current;
    if (!activeForm) return;
    dialog.showModal();
    return () => dialog.close();
  }, [activeForm]);

  const feedableGoals = savingsGoals.filter(
    (goal) => goal.status === "active" && Number(goal.savedAmount || 0) < Number(goal.targetAmount || 0),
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

  function openFeedGoalForm(goalId = feedableGoals[0]?.id) {
    setFeedForm({
      amount: "",
      goalId: goalId || "",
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

  function askConfirmation(options) {
    setFeedError("");
    setDecision(options);
    if (!confirmationDialog.current.open) confirmationDialog.current.showModal();
  }

  function deleteGoal(goal) {
    const reserved = goal.status === "cleared" ? 0 : goal.savedAmount;
    askConfirmation({
      label: "Delete goal",
      pending: "Deleting goal…",
      summary: reserved > 0
        ? `Delete “${goal.name}” and return ${currency.format(reserved)} to your available balance?`
        : `Permanently delete “${goal.name}”?`,
      execute: () => deleteSavingsGoal(goal.id, reserved > 0),
      goal,
    });
  }

  async function confirmDecision() {
    if (busy || !decision) return;
    setBusy(true);
    try {
      await decision.execute();
      confirmationDialog.current?.close();
      setActiveForm(null);
    } catch (error) {
      if (decision.goal && error.body?.code === "TRANSFER_CONFIRMATION_REQUIRED") {
        deleteGoal({ ...decision.goal, status: "active", savedAmount: Number(error.body.data.current_savings) });
      } else {
        confirmationDialog.current?.close();
        setFeedError(error.message);
      }
    } finally {
      setBusy(false);
    }
  }

  function handleGoalSubmit(event) {
    event.preventDefault();
    const body = {
      title: goalForm.name.trim(),
      target_date: goalForm.targetDate || null,
      description: goalForm.description.trim() || null,
    };
    body.target_amount = Number(goalForm.targetAmount);
    body.initial_amount = Number(goalForm.initialAmount);
    askConfirmation({
      label: "Create goal",
      pending: "Creating goal…",
      summary: `Create “${body.title}” with a target of ${currency.format(body.target_amount)}?` +
        (body.initial_amount ? ` This moves ${currency.format(body.initial_amount)} from your available balance into the goal.` : ""),
      execute: () => saveSavingsGoal(body),
    });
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

    askConfirmation({
      label: "Confirm contribution",
      pending: "Updating goal…",
      summary: `Move ${currency.format(transferAmount)} from your available balance into “${selectedGoal.name}”?`,
      execute: () => saveSavingsGoal({ allocation_amount: transferAmount }, feedForm.goalId),
    });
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
      <fieldset disabled={busy} className="mx-auto min-w-0 max-w-[1380px]">
        {!activeForm && feedError && <p role="alert" className="mb-4 text-rose-500">{feedError}</p>}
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
              onClick={() => openFeedGoalForm()}
              disabled={isFeedDisabled}
              className="flex items-center justify-center gap-2 rounded-2xl border border-[var(--mw-border-strong)] bg-[var(--mw-surface-inner)] px-6 py-3 text-sm font-bold text-[var(--mw-text)] transition hover:bg-[var(--mw-hover)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Feed your goals
            </button>
          </div>
        </section>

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
                onDelete={deleteGoal}
                onFeed={goal.status === "active" && goal.savedAmount < goal.targetAmount ? openFeedGoalForm : undefined}
              />
            ))
          ) : (
            <div className="mw-card-subtle border-dashed p-10 text-center text-sm text-[var(--mw-text-muted)] md:col-span-2 xl:col-span-3">
              No savings goals yet. Add your first goal to get started.
            </div>
          )}
        </section>
      </fieldset>
      <dialog ref={formDialog} aria-labelledby="goal-form-title"
        onCancel={event => { event.preventDefault(); if (!busy) handleCancel(); }}
        className="mw-card fixed inset-0 m-auto max-h-[90dvh] w-[min(40rem,92vw)] overflow-y-auto p-6 text-[var(--mw-text)] backdrop:bg-black/60">
        <fieldset disabled={busy} className="min-w-0">
          {feedError && <p role="alert" className="mb-4 text-rose-500">{feedError}</p>}
        {activeForm === "add" && (
          <section>
            <h3 id="goal-form-title" className="text-xl font-bold text-[var(--mw-text)]">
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
                  required
                  maxLength={150}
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
                <label htmlFor="description" className={labelClass}>
                  Description
                </label>
                <input
                  id="description"
                  name="description"
                  type="text"
                  value={goalForm.description}
                  onChange={handleGoalFormChange}
                  placeholder="Optional description"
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
                  min="0.01"
                  step="0.01"
                  required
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

                <div>
                  <label htmlFor="initialAmount" className={labelClass}>Opening allocation (optional)</label>
                  <input id="initialAmount" name="initialAmount" type="number" min="0" step="0.01"
                    value={goalForm.initialAmount} onChange={handleGoalFormChange} className={inputClass} />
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
          <section>
            <h3 id="goal-form-title" className="text-xl font-bold text-[var(--mw-text)]">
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
                      {goal.name}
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

        </fieldset>
      </dialog>
      <dialog
        ref={confirmationDialog}
        aria-labelledby="confirm-goal-title"
        aria-describedby="confirm-goal-summary"
        onCancel={event => { if (busy) event.preventDefault(); }}
        className="mw-card fixed inset-0 m-auto w-[min(26rem,90vw)] p-6 text-[var(--mw-text)] backdrop:bg-black/60"
      >
        <h2 id="confirm-goal-title" className="text-xl font-bold">{decision?.label}</h2>
        <p id="confirm-goal-summary" className="mt-3 text-sm">
          {decision?.summary}
        </p>
        <div className="mt-6 flex items-center justify-end gap-3">
          <button type="button" disabled={busy} onClick={() => confirmationDialog.current.close()}
            className="rounded-xl border border-[var(--mw-border)] px-4 py-2">
            Cancel
          </button>
          <button type="button" disabled={busy} onClick={confirmDecision}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#ec7195] to-[#858df4] px-4 py-2 font-bold text-white disabled:opacity-70">
            {busy && <LoaderCircle aria-hidden="true" className="h-4 w-4 motion-safe:animate-spin" />}
            <span role="status">{busy ? decision?.pending : decision?.label}</span>
          </button>
        </div>
      </dialog>
    </main>
  );
}

export default SavingsGoals;
