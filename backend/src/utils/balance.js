export async function readBalance(db, userId) {
    const [[balance]] = await db.execute(`
        SELECT totals.*, total_income - total_expenses - total_savings AS available_balance
        FROM (
            SELECT
                (SELECT COALESCE(SUM(amount), 0.00) FROM incomes WHERE user_id = ?) AS total_income,
                (SELECT COALESCE(SUM(amount), 0.00) FROM expenses WHERE user_id = ?) AS total_expenses,
                (SELECT COALESCE(SUM(a.amount), 0.00)
                 FROM savings_allocations a JOIN savings_goals g ON g.id = a.goal_id
                 WHERE g.user_id = ? AND g.status <> 'cleared') AS total_savings
        ) totals
    `, [userId, userId, userId]);
    return balance;
}
