import pool from '../config/database.js';
import {
    removeRecordImageFile,
    saveRecordImageBuffer,
} from '../middleware/uploadMiddleware.js';
import { isValidDate } from '../utils/dates.js';

const EXPENSE_SELECT_FIELDS = `
    e.id,
    e.user_id,
    e.title,
    e.description,
    e.amount,
    e.expense_date,
    e.image_filename,
    e.created_at,
    e.updated_at,
    c.id AS category_id,
    c.name AS category_name,
    c.category_type
`;

function parseCategoryIdInput(rawCategoryId) {
    if (typeof rawCategoryId === 'string' && /^\d+$/.test(rawCategoryId.trim())) {
        return Number(rawCategoryId.trim());
    }
    return rawCategoryId;
}

async function fetchOwnedExpenseWithCategory(userId, expenseId) {
    const [rows] = await pool.execute(
        `SELECT ${EXPENSE_SELECT_FIELDS}
         FROM expenses AS e
         INNER JOIN categories AS c ON c.id = e.category_id
         WHERE e.user_id = ? AND e.id = ?`,
        [userId, expenseId]
    );
    return rows[0] || null;
}

async function getExpense(req, res) {
    try {
        const userId = req.user.userId;
        const { categoryId, startDate, endDate } = req.query;
        const conditions = ['e.user_id = ?'];
        const values = [userId];

        if (categoryId !== undefined && categoryId !== '') {
            const parsedCategoryId = Number(categoryId);
            if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
                return res.status(400).json({
                    error: 'categoryId must be a valid positive integer'
                });
            }
            conditions.push('e.category_id = ?');
            values.push(parsedCategoryId);
        }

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
            SELECT ${EXPENSE_SELECT_FIELDS}
            FROM expenses AS e
            INNER JOIN categories AS c
                ON c.id = e.category_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY e.expense_date DESC, e.created_at DESC
        `;

        const [rows] = await pool.execute(query, values);

        return res.status(200).json({
            message: 'Expense fetched successfully',
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching expense:', error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function createExpense(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        let { categoryId, title, description, expenseDate, amount } = req.body || {};
        categoryId = parseCategoryIdInput(categoryId);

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

        const amountText = String(amount ?? '').trim();
        if (!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(amountText) || Number(amountText) <= 0) {
            return res.status(400).json({
                error: 'Amount must be greater than 0 with at most two decimal places'
            });
        }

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

        if (req.recordImageFile) {
            savedFilename = await saveRecordImageBuffer(
                req.recordImageFile.buffer,
                req.recordImageFile.extension
            );
        }

        const [result] = await pool.execute(
            `INSERT INTO expenses
            (user_id, category_id, title, description, amount, expense_date, image_filename)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                categoryId,
                title,
                description,
                amountText,
                expenseDate,
                savedFilename
            ]
        );

        const created = await fetchOwnedExpenseWithCategory(userId, result.insertId);

        return res.status(201).json({
            message: 'Expense created successfully',
            data: created
        });
    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error creating expense:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function getExpenseById(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const expense = await fetchOwnedExpenseWithCategory(userId, expenseId);

        if (!expense) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        return res.status(200).json({
            message: 'Expense fetched successfully',
            data: expense
        });
    } catch (error) {
        console.error('Error fetching expense by ID:', error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function updateExpense(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM expenses WHERE user_id = ? AND id = ?',
            [userId, expenseId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Expense not found'
            });
        }

        const previousImageFilename = rows[0].image_filename || null;

        let {
            categoryId,
            expenseDate,
            title,
            description,
            amount,
            removeImage
        } = req.body || {};

        const shouldRemoveImage = removeImage === true || removeImage === 'true';

        const updates = [];
        const values = [];

        if (expenseDate !== undefined) {
            if (!isValidDate(expenseDate)) {
                return res.status(400).json({ error: 'A valid expenseDate in YYYY-MM-DD format is required' });
            }
            updates.push('expense_date = ?');
            values.push(expenseDate);
        }

        if (categoryId !== undefined) {
            categoryId = parseCategoryIdInput(categoryId);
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

        if (req.recordImageFile) {
            savedFilename = await saveRecordImageBuffer(
                req.recordImageFile.buffer,
                req.recordImageFile.extension
            );
            updates.push('image_filename = ?');
            values.push(savedFilename);
        } else if (shouldRemoveImage) {
            updates.push('image_filename = NULL');
        }

        if (updates.length === 0) {
            return res.status(400).json({
                error: 'No fields provided for update'
            });
        }

        const updateQuery = `
            UPDATE expenses
            SET ${updates.join(', ')},
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ? AND id = ?
        `;

        values.push(userId, expenseId);

        await pool.execute(updateQuery, values);

        if ((savedFilename || shouldRemoveImage) && previousImageFilename && previousImageFilename !== savedFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedExpenseWithCategory(userId, expenseId);

        return res.status(200).json({
            message: 'Expense updated successfully',
            data: updated
        });

    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error updating expense:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function uploadExpenseImage(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM expenses WHERE user_id = ? AND id = ?',
            [userId, expenseId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        const previousImageFilename = rows[0].image_filename || null;

        savedFilename = await saveRecordImageBuffer(
            req.recordImageFile.buffer,
            req.recordImageFile.extension
        );

        await pool.execute(
            'UPDATE expenses SET image_filename = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND id = ?',
            [savedFilename, userId, expenseId]
        );

        if (previousImageFilename && previousImageFilename !== savedFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedExpenseWithCategory(userId, expenseId);

        return res.status(200).json({
            message: 'Expense image uploaded successfully',
            data: updated
        });
    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error uploading expense image:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function deleteExpenseImage(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM expenses WHERE user_id = ? AND id = ?',
            [userId, expenseId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        const previousImageFilename = rows[0].image_filename || null;

        await pool.execute(
            'UPDATE expenses SET image_filename = NULL, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND id = ?',
            [userId, expenseId]
        );

        if (previousImageFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedExpenseWithCategory(userId, expenseId);

        return res.status(200).json({
            message: 'Expense image removed successfully',
            data: updated
        });
    } catch (error) {
        console.error('Error deleting expense image:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function deleteExpense(req, res) {
    try {
        const userId = req.user.userId;
        const expenseId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM expenses WHERE id = ? AND user_id = ?',
            [expenseId, userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Expense not found' });
        }

        const previousImageFilename = rows[0].image_filename || null;

        await pool.execute(
            'DELETE FROM expenses WHERE id = ? AND user_id = ?',
            [expenseId, userId]
        );

        if (previousImageFilename) {
            await removeRecordImageFile(previousImageFilename);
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

export {
    getExpense,
    createExpense,
    getExpenseById,
    updateExpense,
    uploadExpenseImage,
    deleteExpenseImage,
    deleteExpense
};
