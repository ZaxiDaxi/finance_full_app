import express from 'express';
import { createExpense, getExpense, getExpenseById, updateExpense, deleteExpense } from '../controller/expenseController.js';
import { createExpenseCategory, getExpenseCategories } from '../controller/categoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const expenseRouter = express.Router();

// Protect every endpoint declared in this router.
expenseRouter.use(requireAuth);

expenseRouter.get('/expense', getExpense);
expenseRouter.post('/expense', createExpense);
expenseRouter.get('/expenses', getExpense);
expenseRouter.post('/expense/category', createExpenseCategory);
expenseRouter.get('/expense/categories', getExpenseCategories);
expenseRouter.get('/expense/:id', getExpenseById);
expenseRouter.patch('/expense/:id', updateExpense);
expenseRouter.delete('/expense/:id', deleteExpense);


export default expenseRouter;
