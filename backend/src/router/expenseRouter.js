import express from 'express';
import {
    createExpense,
    deleteExpense,
    deleteExpenseImage,
    getExpense,
    getExpenseById,
    updateExpense,
    uploadExpenseImage
} from '../controller/expenseController.js';
import { createExpenseCategory, getExpenseCategories } from '../controller/categoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { parseOptionalRecordImage, parseRequiredRecordImage } from '../middleware/uploadMiddleware.js';

const expenseRouter = express.Router();

// Protect every endpoint declared in this router.
expenseRouter.use(requireAuth);

expenseRouter.get('/expense', getExpense);
expenseRouter.post('/expense', parseOptionalRecordImage, createExpense);
expenseRouter.get('/expenses', getExpense);
expenseRouter.post('/expense/category', createExpenseCategory);
expenseRouter.get('/expense/categories', getExpenseCategories);
expenseRouter.get('/expense/:id', getExpenseById);
expenseRouter.patch('/expense/:id', parseOptionalRecordImage, updateExpense);
expenseRouter.post('/expense/:id/image', parseRequiredRecordImage, uploadExpenseImage);
expenseRouter.put('/expense/:id/image', parseRequiredRecordImage, uploadExpenseImage);
expenseRouter.delete('/expense/:id/image', deleteExpenseImage);
expenseRouter.delete('/expense/:id', deleteExpense);

export default expenseRouter;
