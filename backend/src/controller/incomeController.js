import pool from '../config/database.js';
import {
    removeRecordImageFile,
    saveRecordImageBuffer,
} from '../middleware/uploadMiddleware.js';
import { isValidDate } from '../utils/dates.js';

const INCOME_SELECT_FIELDS = `
    i.id,
    i.user_id,
    i.title,
    i.description,
    i.amount,
    i.income_date,
    i.image_filename,
    i.created_at,
    i.updated_at,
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

async function fetchOwnedIncomeWithCategory(userId, incomeId) {
    const [rows] = await pool.execute(
        `SELECT ${INCOME_SELECT_FIELDS}
         FROM incomes AS i
         INNER JOIN categories AS c ON c.id = i.category_id
         WHERE i.user_id = ? AND i.id = ?`,
        [userId, incomeId]
    );
    return rows[0] || null;
}

async function getIncome(req, res) {
    try {
        const userId = req.user.userId;
        const { categoryId, startDate, endDate } = req.query;
        const conditions = ['i.user_id = ?'];
        const values = [userId];

        if (categoryId !== undefined && categoryId !== '') {
            const parsedCategoryId = Number(categoryId);
            if (!Number.isInteger(parsedCategoryId) || parsedCategoryId <= 0) {
                return res.status(400).json({
                    error: 'categoryId must be a valid positive integer'
                });
            }
            conditions.push('i.category_id = ?');
            values.push(parsedCategoryId);
        }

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
            SELECT ${INCOME_SELECT_FIELDS}
            FROM incomes AS i
            INNER JOIN categories AS c
                ON c.id = i.category_id
            WHERE ${conditions.join(' AND ')}
            ORDER BY i.income_date DESC, i.created_at DESC
        `;

        const [rows] = await pool.execute(query, values);

        return res.status(200).json({
            message: 'Income fetched successfully',
            count: rows.length,
            data: rows
        });
    } catch (error) {
        console.error('Error fetching income:', error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function getAllIncomes(req, res) {
    try {
        const query = `
            SELECT
                id,
                user_id,
                category_id,
                title,
                description,
                amount,
                income_date,
                image_filename,
                created_at,
                updated_at
            FROM incomes
        `;

        const [rows] = await pool.execute(query);

        return res.status(200).json({
            message: 'Incomes fetched successfully',
            count: rows.length,
            data: rows
        });

    } catch (error) {
        console.error('Error fetching incomes:', error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function createIncome(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        let { categoryId, title, description, incomeDate, amount } = req.body || {};
        categoryId = parseCategoryIdInput(categoryId);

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

        if (req.recordImageFile) {
            savedFilename = await saveRecordImageBuffer(
                req.recordImageFile.buffer,
                req.recordImageFile.extension
            );
        }

        const [result] = await pool.execute(
            `INSERT INTO incomes
            (user_id, category_id, title, description, amount, income_date, image_filename)
            VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
                userId,
                categoryId,
                title,
                description,
                amountText,
                incomeDate,
                savedFilename
            ]
        );

        const created = await fetchOwnedIncomeWithCategory(userId, result.insertId);

        return res.status(201).json({
            message: 'Income created successfully',
            data: created
        });
    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error creating income:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function getIncomeById(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const income = await fetchOwnedIncomeWithCategory(userId, incomeId);

        if (!income) {
            return res.status(404).json({ error: 'Income not found' });
        }

        return res.status(200).json({
            message: 'Income fetched successfully',
            data: income
        });
    } catch (error) {
        console.error('Error fetching income by ID:', error);
        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function updateIncome(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Income not found'
            });
        }

        const previousImageFilename = rows[0].image_filename || null;

        let {
            categoryId,
            incomeDate,
            title,
            description,
            amount,
            removeImage
        } = req.body || {};

        const shouldRemoveImage = removeImage === true || removeImage === 'true';

        const updates = [];
        const values = [];

        if (incomeDate !== undefined) {
            if (!isValidDate(incomeDate)) {
                return res.status(400).json({ error: 'A valid incomeDate in YYYY-MM-DD format is required' });
            }
            updates.push('income_date = ?');
            values.push(incomeDate);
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
            UPDATE incomes
            SET ${updates.join(', ')},
                updated_at = CURRENT_TIMESTAMP
            WHERE user_id = ? AND id = ?
        `;

        values.push(userId, incomeId);

        await pool.execute(updateQuery, values);

        if ((savedFilename || shouldRemoveImage) && previousImageFilename && previousImageFilename !== savedFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedIncomeWithCategory(userId, incomeId);

        return res.status(200).json({
            message: 'Income updated successfully',
            data: updated
        });

    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error updating income:', error);

        return res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}

async function uploadIncomeImage(req, res) {
    let savedFilename = null;
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Income not found' });
        }

        const previousImageFilename = rows[0].image_filename || null;

        savedFilename = await saveRecordImageBuffer(
            req.recordImageFile.buffer,
            req.recordImageFile.extension
        );

        await pool.execute(
            'UPDATE incomes SET image_filename = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND id = ?',
            [savedFilename, userId, incomeId]
        );

        if (previousImageFilename && previousImageFilename !== savedFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedIncomeWithCategory(userId, incomeId);

        return res.status(200).json({
            message: 'Income image uploaded successfully',
            data: updated
        });
    } catch (error) {
        if (savedFilename) {
            await removeRecordImageFile(savedFilename);
        }
        console.error('Error uploading income image:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function deleteIncomeImage(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Income not found' });
        }

        const previousImageFilename = rows[0].image_filename || null;

        await pool.execute(
            'UPDATE incomes SET image_filename = NULL, updated_at = CURRENT_TIMESTAMP WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (previousImageFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

        const updated = await fetchOwnedIncomeWithCategory(userId, incomeId);

        return res.status(200).json({
            message: 'Income image removed successfully',
            data: updated
        });
    } catch (error) {
        console.error('Error deleting income image:', error);
        return res.status(500).json({ error: 'Internal Server Error' });
    }
}

async function deleteIncome(req, res) {
    try {
        const userId = req.user.userId;
        const incomeId = req.params.id;

        const [rows] = await pool.execute(
            'SELECT id, image_filename FROM incomes WHERE user_id = ? AND id = ?',
            [userId, incomeId]
        );

        if (rows.length === 0) {
            return res.status(404).json({
                error: 'Income not found'
            });
        }

        const previousImageFilename = rows[0].image_filename || null;

        const [result] = await pool.execute(
            'DELETE FROM incomes WHERE id = ? AND user_id = ?',
            [incomeId, userId]
        );

        if (previousImageFilename) {
            await removeRecordImageFile(previousImageFilename);
        }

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

export {
    getIncome,
    getAllIncomes,
    createIncome,
    getIncomeById,
    updateIncome,
    uploadIncomeImage,
    deleteIncomeImage,
    deleteIncome
};
