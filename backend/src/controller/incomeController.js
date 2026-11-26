
import pool from '../config/database.js';
import { isValidDate } from '../utils/dates.js';

async function getIncome(req, res) {
    try {
        const userId = req.user.userId;
        const { categoryId, startDate, endDate } = req.query;
        const conditions = ['i.user_id = ?'];
        const values = [userId];

        if (categoryId !== undefined && categoryId !== '') {
            const parsedCategoryId = Number(categoryId)
            if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
                return res.status(400).json({
                    error: 'categoryId must be a valid positive integer'
                })
            }
            conditions.push('i.category_id = ?')
            values.push(parsedCategoryId);
        }

        // Validate YYYY-MM-DD dates
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;

        if (startDate) {
            if (!datePattern.test(startDate)) {
                return res.status(400).json({
                    error: 'startDate must use YYYY-MM-DD format'
                });
            }

            conditions.push('i.income_date >= ?');
            values.push(startDate);
        }

        if (endDate) {
            if (!datePattern.test(endDate)) {
                return res.status(400).json({
                    error: 'endDate must use YYYY-MM-DD format'
                });
            }

            conditions.push('i.income_date <= ?');
            values.push(endDate);
        }

        if (startDate && endDate && startDate > endDate) {
            return res.status(400).json({
                error: 'startDate cannot be after endDate'
            });
        }

        const query = `
            SELECT
                i.id,
                i.user_id,
                i.title,
                i.description,
                i.amount,
                i.income_date,
                i.status,
                i.created_at,
                i.updated_at,
                c.id AS category_id,
                c.name AS category_name,
                c.category_type
            FROM incomes AS i
            INNER JOIN categories AS c
                ON c.id = i.category_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY i.income_date DESC, i.created_at DESC
        `;


        const [rows] = await pool.execute(query, values);

        res.status(200).json({
            message: 'Income fetched successfully',
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching income:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


//mock function to get all incomes for testing purposes
async function getAllIncomes(req, res) {
    try {
        const query = 'SELECT * FROM incomes';

        const [rows] = await pool.execute(query);

        res.status(200).json({
            message: 'Incomes fetched successfully',
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.error('Error fetching incomes:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function createIncome(req, res) {
    try {
        const userId = req.user.userId;
        let { categoryId, title, description, incomeDate, amount, status } = req.body || {};

        if (!Number.isInteger(categoryId) || categoryId < 1) {
            return res.status(400).json({ error: 'A valid categoryId is required' });
        }

        if (typeof title !== 'string' || !title.trim()) {
            return res.status(400).json({ error: 'Income title is required' });
        }

        title = title.trim();
        if (title.length > 150) {
            return res.status(400).json({ error: 'Income title cannot exceed 150 characters' });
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

        // A user can select a global category or one of their own income categories.
        const [categories] = await pool.execute(
            `SELECT id
             FROM categories
             WHERE id = ?
               AND category_type = 'income'
               AND (user_id IS NULL OR user_id = ?)
             LIMIT 1`,
            [categoryId, userId]
        );

        if (categories.length === 0) {
            return res.status(400).json({
                error: 'Income category not found or not available to this user'
            });
        }

        if (!isValidDate(incomeDate)) {
            return res.status(400).json({
                error: 'A valid incomeDate in YYYY-MM-DD format is required'
            });
        }


        const [result] = await pool.execute(
            `INSERT INTO incomes
            (user_id, category_id, title, description, amount, income_date, status)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                categoryId,
                title,
                description,
                amountText,
                incomeDate,
                status
            ]
        );

        const [incomes] = await pool.execute(
            `SELECT
                 i.id,
                 i.user_id,
                 i.title,
                 i.description,
                 i.amount,
                 i.income_date,
                 i.status,
                 i.created_at,
                 i.updated_at,
                 c.id AS category_id,
                 c.name AS category_name,
                 c.category_type
             FROM incomes AS i
             INNER JOIN categories AS c ON c.id = i.category_id
             WHERE i.id = ?`,
            [result.insertId]
        );

        return res.status(201).json({
            message: 'Income created successfully',
            data: incomes[0]
        });
    } catch (error) {
        console.error('Error creating income:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function getIncomeById(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const query = `SELECT
                           i.id,
                           i.user_id,
                           i.title,
                           i.description,
                           i.amount,
                           i.income_date,
                           i.status,
                           i.created_at,
                           i.updated_at,
                           c.id AS category_id,
                           c.name AS category_name,
                           c.category_type
                       FROM incomes AS i
                       INNER JOIN categories AS c ON c.id = i.category_id
                       WHERE i.user_id = ? AND i.id = ?`;

        const [rows] = await pool.execute(query, [userId, incomeId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Income not found' });
        }

        res.status(200).json({
            message: 'Income fetched successfully',
            data: rows[0]
        });
    } catch (error) {
        console.error('Error fetching income by ID:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function updateIncome(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        // check if the income exists and belongs to the user
        const [rows] = await pool.execute(
            'SELECT id FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Income not found'
            });
        }

        const {
            categoryId,
            incomeDate,
            title,
            description,
            amount,
            status
        } = req.body || {};

        const updates = [];
        const values = [];

        if (incomeDate !== undefined) {
            if (!isValidDate(incomeDate)) {
                return res.status(400).json({ error: 'A valid incomeDate in YYYY-MM-DD format is required' });
            }
            updates.push('income_date = ?');
            values.push(incomeDate);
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
                   AND category_type = 'income'
                   AND (user_id IS NULL OR user_id = ?)
                 LIMIT 1`,
                [categoryId, userId]
            );

            if (categories.length === 0) {
                return res.status(400).json({
                    error: 'Income category not found or unavailable'
                });
            }

            updates.push('category_id = ?');
            values.push(categoryId);
        }

        // Validate title only if provided
        if (title !== undefined) {
            if (typeof title !== 'string' || !title.trim()) {
                return res.status(400).json({
                    error: 'Income title is required'
                });
            }

            const cleanTitle = title.trim();

            if (cleanTitle.length > 150) {
                return res.status(400).json({
                    error: 'Income title cannot exceed 150 characters'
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
            UPDATE incomes
            SET ${updates.join(', ')},
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ? AND id = ?
        `;

        values.push(userId, incomeId);

        await pool.execute(updateQuery, values);

        // 9. Retrieve updated income
        const [updatedRows] = await pool.execute(
            `SELECT
                i.*,
                c.name AS category_name,
                c.category_type
             FROM incomes AS i
             INNER JOIN categories AS c
                ON c.id = i.category_id
             WHERE i.user_id = ? AND i.id = ?`,
            [userId, incomeId]
        );

        return res.status(200).json({
            message: 'Income updated successfully',
            data: updatedRows[0]
        });

    } catch (error) {
        console.error('Error updating income:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function deleteIncome(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        // check if the income exists and belongs to the user
        const [rows] = await pool.execute(
            'SELECT id FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Income not found'
            });
        }

        const [result] = await pool.execute(
            'DELETE FROM incomes WHERE id = ? AND user_id = ?',
            [incomeId, userId]
        );

        return res.status(200).json({
            message: 'Income deleted successfully',
            data: result[0]
        });
    } catch (error) {
        console.error('Error deleting income:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}




export { getIncome, getAllIncomes, createIncome, getIncomeById, updateIncome, deleteIncome };
