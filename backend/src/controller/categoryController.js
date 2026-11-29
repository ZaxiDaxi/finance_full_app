import pool from '../config/database.js';

async function getSeedCategories(req, res) {
    try {
        const query = 'SELECT * FROM categories WHERE user_id IS NULL';
        const [rows] = await pool.execute(query);

        res.status(200).json({
            message: 'Seed categories fetched successfully',
            count: rows.length,
            data: rows
        });
    }
    catch (error) {
        console.error('Error fetching seed categories:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}



async function getAllCategories(req, res) {
    try {
        const userId = req.user.userId;
        const query = 'SELECT * FROM categories WHERE user_id = ?';
        const [rows] = await pool.execute(query, [userId]);

        res.status(200).json({
            message: 'Categories fetched successfully',
            count: rows.length,
            data: rows
        });
    }
    catch (error) {
        console.error('Error fetching categories:', error);
        res.status(500).json({
            error: 'Internal Server Error'
        });
    }
}


async function createCategory(type, label, req, res) {
  try {
    const userId = req.user.userId;
    let { name } = req.body || {};

    if (typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({
        error: 'Category name is required'
      });
    }

    name = name.trim();

    if (name.length > 100) {
      return res.status(400).json({
        error: 'Category name cannot exceed 100 characters'
      });
    }

    // Prevent duplicate category names for the same user or global seed categories.
    const [existingCategories] = await pool.execute(
      `SELECT id
       FROM categories
       WHERE (user_id IS NULL OR user_id = ?)
         AND category_type = ?
         AND LOWER(name) = LOWER(?)
       LIMIT 1`,
      [userId, type, name]
    );

    if (existingCategories.length > 0) {
      return res.status(409).json({
        error: `An ${type} category with this name already exists`
      });
    }

    const [result] = await pool.execute(
      `INSERT INTO categories (user_id, name, category_type)
       VALUES (?, ?, ?)`,
      [userId, name, type]
    );

    return res.status(201).json({
      message: `${label} category created successfully`,
      data: {
        id: result.insertId,
        userId,
        name,
        categoryType: type
      }
    });
  } catch (error) {
    console.error('Error creating category:', error);

    return res.status(500).json({
      error: 'Internal server error'
    });
  }
}

async function getCategories(type, label, req, res) {
  try {
    const userId = req.user.userId;
    const query = `SELECT id, user_id, name, category_type
                   FROM categories
                   WHERE category_type = ?
                     AND (user_id IS NULL OR user_id = ?)
                   ORDER BY name`;
    const [rows] = await pool.execute(query, [type, userId]);

    res.status(200).json({
      message: `${label} categories fetched successfully`,
      count: rows.length,
      data: rows
    });
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({
      error: 'Internal Server Error'
    });
  }
}

const createIncomeCategory = createCategory.bind(null, 'income', 'Income');
const createExpenseCategory = createCategory.bind(null, 'expense', 'Expense');
const getIncomeCategories = getCategories.bind(null, 'income', 'Income');
const getExpenseCategories = getCategories.bind(null, 'expense', 'Expense');

export { createExpenseCategory, getExpenseCategories, getAllCategories, getSeedCategories, createIncomeCategory, getIncomeCategories };

