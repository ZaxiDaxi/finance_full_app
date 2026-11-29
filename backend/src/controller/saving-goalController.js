import pool from '../config/database.js';

import { isValidDate } from '../utils/dates.js';
import { readBalance } from '../utils/balance.js';

const selectGoals = `
    SELECT g.*, COALESCE((
        SELECT SUM(a.amount) FROM savings_allocations a WHERE a.goal_id = g.id
    ), 0.00) AS current_savings
    FROM savings_goals g WHERE g.user_id = ?
`;

export async function getSavingGoals(req, res) {
    try {
        const userId = req.user.userId;
        const [rows] = await pool.query(selectGoals, [userId]);
        res.status(200).json({
            message: 'Saving goals retrieved successfully',
            data: rows
        });
    } catch (error) {
        console.error('Error retrieving saving goals:', error);
        res.status(500).json({
            message: 'Error retrieving saving goals',
            error: error.message
        });
    }
}



export async function createSavingGoal(req, res) {
    try {
        const userId = req.user.userId;

        let {
            title,
            description = null,
            target_amount,
            target_date = null,
            initial_amount = 0
        } = req.body || {};

        // Validate title
        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({
                error: 'Saving goal title is required'
            });
        }

        title = title.trim();

        if (title.length > 150) {
            return res.status(400).json({
                error: 'Title must not exceed 150 characters'
            });
        }

        // Validate description
        if (description !== null) {
            if (typeof description !== 'string') {
                return res.status(400).json({
                    error: 'Description must be a string'
                });
            }

            description = description.trim() || null;
        }

        // Validate target amount
        if (
            typeof target_amount !== 'number' ||
            !Number.isFinite(target_amount) ||
            target_amount <= 0 ||
            target_amount > 99999999.99 ||
            Math.abs(target_amount * 100 - Math.round(target_amount * 100)) > 0.00001
        ) {
            return res.status(400).json({
                error: 'Target amount must be a positive number with at most two decimal places'
            });
        }

        if (!Number.isFinite(initial_amount) || initial_amount < 0 ||
            initial_amount > target_amount || Number(initial_amount.toFixed(2)) !== initial_amount) {
            return res.status(400).json({
                error: 'Initial amount must be between zero and the target with at most two decimal places'
            });
        }

        // Validate target date
        if (target_date !== null) {
            const date = new Date(target_date);

            if (
                typeof target_date !== 'string' ||
                !/^\d{4}-\d{2}-\d{2}$/.test(target_date) ||
                !Number.isFinite(date.getTime()) ||
                date.toISOString().slice(0, 10) !== target_date
            ) {
                return res.status(400).json({
                    error: 'Target date must be a valid date in YYYY-MM-DD format'
                });
            }
        }

        const connection = await pool.getConnection();
        try {
            await connection.beginTransaction();
            if (initial_amount > 0) {
                // Serialize opening allocations for this account before reading its balance.
                await connection.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);
                const balance = await readBalance(connection, userId);
                if (initial_amount > Number(balance.available_balance)) {
                    await connection.rollback();
                    return res.status(400).json({ error: 'Initial amount exceeds available balance' });
                }
            }

            const [result] = await connection.execute(`
                INSERT INTO savings_goals (user_id, title, description, target_amount, target_date, status)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [userId, title, description, target_amount, target_date,
                initial_amount === target_amount ? 'completed' : 'active']);
            if (initial_amount > 0) {
                await connection.execute(
                    'INSERT INTO savings_allocations (goal_id, amount) VALUES (?, ?)',
                    [result.insertId, initial_amount]
                );
            }
            const [[goal]] = await connection.execute(selectGoals + ' AND g.id = ?', [userId, result.insertId]);
            await connection.commit();
            return res.status(201).json({ message: 'Saving goal created successfully', data: goal });
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    } catch (error) {
        console.error('Error creating saving goal:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

export async function updateSavingGoal(req, res) {
    const userId = req.user.userId;
    const id = Number(req.params.id);
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid goal ID' });
    }

    const { name, title = name, description, target_date, allocation_amount } = req.body || {};
    if ([title, description, target_date, allocation_amount].every(value => value === undefined)) {
        return res.status(400).json({ error: 'Provide a goal detail or an allocation_amount' });
    }
    if (name !== undefined && name !== title) {
        return res.status(400).json({ error: 'Name and title refer to the same field' });
    }
    if (title !== undefined && (typeof title !== 'string' || !title.trim() || title.trim().length > 150)) {
        return res.status(400).json({ error: 'Title must contain 1 to 150 characters' });
    }
    if (description != null && typeof description !== 'string') {
        return res.status(400).json({ error: 'Description must be a string or null' });
    }
    if (target_date != null && !isValidDate(target_date)) {
        return res.status(400).json({ error: 'Target date must be a valid date in YYYY-MM-DD format' });
    }
    if (allocation_amount !== undefined && (!Number.isFinite(allocation_amount) || allocation_amount <= 0 ||
        allocation_amount > 99999999.99 || Number(allocation_amount.toFixed(2)) !== allocation_amount)) {
        return res.status(400).json({ error: 'Allocation must be a positive amount with at most two decimal places' });
    }

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        await connection.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);
        const goalQuery = selectGoals + ' AND g.id = ?';
        const [[goal]] = await connection.execute(goalQuery, [userId, id]);
        if (!goal) {
            await connection.rollback();
            return res.status(404).json({ error: 'Saving goal not found' });
        }

        let status = goal.status;
        if (allocation_amount !== undefined) {
            const remainingCents = Math.round(Number(goal.target_amount) * 100)
                - Math.round(Number(goal.current_savings) * 100);
            const cents = Math.round(allocation_amount * 100);
            if (status !== 'active' || cents > remainingCents) {
                await connection.rollback();
                return res.status(400).json({ error: 'Allocation requires an active goal with enough remaining target' });
            }
            const balance = await readBalance(connection, userId);
            if (allocation_amount > Number(balance.available_balance)) {
                await connection.rollback();
                return res.status(400).json({ error: 'Allocation exceeds available balance' });
            }
            await connection.execute('INSERT INTO savings_allocations (goal_id, amount) VALUES (?, ?)', [id, allocation_amount]);
            if (cents === remainingCents) status = 'completed';
        }

        await connection.execute(`
            UPDATE savings_goals SET title = ?, description = ?, target_date = ?, status = ?
            WHERE id = ? AND user_id = ?
        `, [
            title === undefined ? goal.title : title.trim(),
            description === undefined ? goal.description : description?.trim() || null,
            target_date === undefined ? goal.target_date : target_date,
            status, id, userId
        ]);
        const [[updated]] = await connection.execute(goalQuery, [userId, id]);
        await connection.commit();
        return res.json({ message: 'Saving goal updated successfully', data: updated });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error updating saving goal:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        connection?.release();
    }
}

export async function deleteSavingGoal(req, res) {
    const id = Number(req.params.id);
    const userId = req.user.userId;
    const { transfer_to_balance } = req.body || {};
    if (!Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'Invalid goal ID' });
    }
    if (transfer_to_balance !== undefined && typeof transfer_to_balance !== 'boolean') {
        return res.status(400).json({ error: 'transfer_to_balance must be a boolean' });
    }

    let connection;
    try {
        connection = await pool.getConnection();
        await connection.beginTransaction();
        await connection.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [userId]);
        const [[goal]] = await connection.execute(selectGoals + ' AND g.id = ?', [userId, id]);
        if (!goal) {
            await connection.rollback();
            return res.status(404).json({ error: 'Saving goal not found' });
        }

        // Cleared goals already have their allocations excluded from the balance.
        const reserved = goal.status === 'cleared' ? '0.00' : goal.current_savings;
        if (Number(reserved) > 0 && transfer_to_balance !== true) {
            await connection.rollback();
            return res.status(409).json({
                code: 'TRANSFER_CONFIRMATION_REQUIRED',
                error: 'Transfer the saved money back to your available balance and delete this goal?',
                data: { id, current_savings: reserved }
            });
        }

        // The foreign key removes allocations. Releasing them restores available funds.
        await connection.execute('DELETE FROM savings_goals WHERE user_id = ? AND id = ?', [userId, id]);
        await connection.commit();
        return res.json({ message: 'Saving goal deleted successfully', data: { id, transferred_amount: reserved } });
    } catch (error) {
        if (connection) await connection.rollback();
        console.error('Error deleting saving goal:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    } finally {
        connection?.release();
    }
}
