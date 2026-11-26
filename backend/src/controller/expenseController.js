
import pool from '../config/database.js';
import { isValidDate } from '../utils/dates.js';

async function getExpense(req, res) {
    try {
        const userId = req.user.userId;
        const { categoryId, startDate, endDate } = req.query;
        const conditions = ['e.user_id = ?'];
        const values = [userId];

        if (categoryId !== undefined && categoryId !== '') {
            const parsedCategoryId = Number(categoryId)
            if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
                return res.status(400).json({
                    error: 'categoryId must be a valid positive integer'
                })
            }
            conditions.push('e.category_id = ?')
            values.push(parsedCategoryId);
        }

        // Validate YYYY-MM-DD dates

        if (startDate) {
            if (!isValidDate(startDate)) {
                return res.status(400).json({
                    error: 'startDate must use YYYY-MM-DD format'
                });
            }

            conditions.push('e.expense_date >= ?');
            values.push(startDate);
        }

        if (endDate) {
            if (!isValidDate(endDate)) {
                return res.status(400).json({
                    error: 'endDate must use YYYY-MM-DD format'
                });
            }

            conditions.push('e.expense_date <= ?');
            values.push(endDate);
        }

        if (startDate && endDate && startDate > endDate) {
            return res.status(400).json({
                error: 'startDate cannot be after endDate'
            });
        }

        const query = `
            SELECT
                e.id,
                e.user_id,
                e.title,
                e.description,
                e.amount,
                e.expense_date,
                e.status,
                e.created_at,
                e.updated_at,
                c.id AS category_id,
                c.name AS category_name,
                c.category_type
            FROM expenses AS e
            INNER JOIN categories AS c
                ON c.id = e.category_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY e.expense_date DESC, e.created_at DESC
        `;


        const [rows] = await pool.execute(query, values);

        res.status(200).json({
            message: 'Expense fetched successfully',
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching expense:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function createExpense(req, res) {
    try {
        const userId = req.user.userId;
        let { categoryId, title, description, expenseDate, amount, status } = req.body || {};

        if (!Number.isInteger(categoryId) || categoryId < 1) {
            return res.status(400).json({ error: 'A valid categoryId is required' });
        }

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ error: 'Expense title is required' });
        }

        title = title.trim();
        if (title.length > 150) {
            return res.status(400).json({ error: 'Expense title cannot exceed 150 characters' });
        }

        if (description !== undefined && description !== null && typeof description !== 'string') {
            return res.status(400).json({ error: 'Description must be a string' });
        }

        description = typeof description === 'string' ? description.trim() || null : null;

        // DECIMAL(10,2) allows up to eight digits before the decimal point.
        const amountText = String(amount ?? '').trim();
        if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(amountText) || Number(amountText) <= 0) {
            return res.status(400).json({
                error: 'Amount must be greater than 0 with at most two decimal places'
            });
        }

        status = status ?? 'pending';
        if (!['pending', 'cleared'].includes(status)) {
            return res.status(400).json({ error: 'Status must be pending or cleared' });
        }

        // A user can select a global category or one of their own expense categories.
        const [categories] = await pool.execute(
            `SELECT id
             FROM categories
             WHERE id = ?
               AND category_type = 'expense'
               AND (user_id IS NULL OR user_id = ?)
             LIMIT 1`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(400).json({
                error: 'Expense category not found or not available to this user'
            });
        }

        if (!isValidDate(expenseDate)) {
            return res.status(400).json({
                error: 'A valid expenseDate in YYYY-MM-DD format is required'
            });
        }


        const [result] = await pool.execute(
            `INSERT INTO expenses
            (user_id, category_id, title, description, amount, expense_date, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                categoryId,
                title,
                description,
                amountText,
                expenseDate,
                status
            ]
        );

        const [expenses] = await pool.execute(
            `SELECT
                 e.id,
                 e.user_id,
                 e.title,
                 e.description,
                 e.amount,
                 e.expense_date,
                 e.status,
                 e.created_at,
                 e.updated_at,
                 c.id AS category_id,
                 c.name AS category_name,
                 c.category_type
             FROM expenses AS e
             INNER JOIN categories AS c ON c.id = e.category_id
             WHERE e.id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            message: 'Expense created successfully',
            data: expenses[0]
        });
    } catch (error) {
        console.error('Error creating expense:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function getExpenseById(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const query = `SELECT
                           e.id,
                           e.user_id,
                           e.title,
                           e.description,
                           e.amount,
                           e.expense_date,
                           e.status,
                           e.created_at,
                           e.updated_at,
                           c.id AS category_id,
                           c.name AS category_name,
                           c.category_type
                       FROM expenses AS e
                       INNER JOIN categories AS c ON c.id = e.category_id
                       WHERE e.user_id = ? AND e.id = ?`;

        const [rows] = await pool.execute(query, [userId, expenseId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        res.status(200).json({
            message: 'Expense fetched successfully',
            data: rows[0]
        });
    } catch (error) {
        console.error('Error fetching expense by ID:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function updateExpense(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        // check if the expense exists and belongs to the user
        const [rows] = await pool.execute(
            'SELECT id FROM expenses WHERE user_id = ? AND id = ?',
            [userId, expenseId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Expense not found'
            });
        }

        const {
            categoryId,
            expenseDate,
            title,
            description,
            amount,
            status
        } = req.body || {};

        const updates = [];
        const values = [];

        if (expenseDate !== undefined) {
            if (!isValidDate(expenseDate)) {
                return res.status(400).json({ error: 'A valid expenseDate in YYYY-MM-DD format is required' });
            }
            updates.push('expense_date = ?');
            values.push(expenseDate);
        }

        // validate if provided and whether the category belong to the user or is a global category
        if (categoryId !== undefined) {
            if (!Number.isInteger(categoryId) || categoryId < 1) {
                return res.status(400).json({
                    error: 'A valid categoryId is required'
                });
            }

            const [categories] = await pool.execute(
                `SELECT id FROM categories
                 WHERE id = ?
                   AND category_type = 'expense'
                   AND (user_id IS NULL OR user_id = ?)
                 LIMIT 1`,
                [categoryId, userId]
            );

            if (categories.length === 0) {
                return res.status(400).json({
                    error: 'Expense category not found or unavailable'
                });
            }

            updates.push('category_id = ?');
            values.push(categoryId);
        }

        // Validate title only if provided
        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    error: 'Expense title is required'
                });
            }

            const cleanTitle = title.trim();

            if (cleanTitle.length > 150) {
                return res.status(400).json({
                    error: 'Expense title cannot exceed 150 characters'
                });
            }

            updates.push('title = ?');
            values.push(cleanTitle);
        }

        //  Validate description only if provided
        if (description !== undefined) {
            if (description !== null && typeof description !== 'string') {
                return res.status(400).json({
                    error: 'Description must be a string'
                });
            }

            const cleanDescription =
                typeof description === 'string'
                    ? description.trim() || null
                    : null;

            updates.push('description = ?');
            values.push(cleanDescription);
        }

        // Validate amount only if provided
        if (amount !== undefined) {
            const amountText = String(amount ?? '').trim();

            if (
                !/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(amountText) ||
                Number(amountText) <= 0
            ) {
                return res.status(400).json({
                    error: 'Amount must be greater than 0 with at most two decimal places'
                });
            }

            updates.push('amount = ?');
            values.push(amountText);
        }

        // validate status only if provided
        if (status !== undefined) {
            if (!['pending', 'cleared'].includes(status)) {
                return res.status(400).json({
                    error: 'Status must be pending or cleared'
                });
            }

            updates.push('status = ?');
            values.push(status);
        }

        // 7. Reject empty updates
        if (updates.length === 0) {
            return res.status(400).json({
                error: 'No fields provided for update'
            });
        }

        // 8. Execute dynamic UPDATE query
        const updateQuery = `
            UPDATE expenses
            SET ${updates.join(', ')},
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ? AND id = ?
        `;

        values.push(userId, expenseId);

        await pool.execute(updateQuery, values);

        // 9. Retrieve updated expense
        const [updatedRows] = await pool.execute(
            `SELECT
                e.*,
                c.name AS category_name,
                c.category_type
             FROM expenses AS e
             INNER JOIN categories AS c
                ON c.id = e.category_id
             WHERE e.user_id = ? AND e.id = ?`,
            [userId, expenseId]
        );

        return res.status(200).json({
            message: 'Expense updated successfully',
            data: updatedRows[0]
        });

    } catch (error) {
        console.error('Error updating expense:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function deleteExpense(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const [result] = await pool.execute(
            'DELETE FROM expenses WHERE id = ? AND user_id = ?',
            [expenseId, userId]
        );

        if (!result.affectedRows) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        return res.status(200).json({
            message: 'Expense deleted successfully'
        });
    } catch (error) {
        console.error('Error deleting expense:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}




export { getExpense, createExpense, getExpenseById, updateExpense, deleteExpense };
