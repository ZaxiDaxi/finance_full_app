import express from 'express';
import { createIncome, getIncome, getAllIncomes, getIncomeById, updateIncome, deleteIncome } from '../controller/incomeController.js';
import { createIncomeCategory, getIncomeCategories } from '../controller/categoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const incomeRouter = express.Router();

// Protect every endpoint declared in this router.
incomeRouter.use(requireAuth);

incomeRouter.get('/income', getIncome);
incomeRouter.post('/income', createIncome);
incomeRouter.get('/incomes', getAllIncomes);
incomeRouter.post('/income/category', createIncomeCategory);
incomeRouter.get('/income/categories', getIncomeCategories);
incomeRouter.get('/income/:id', getIncomeById); 
incomeRouter.patch('/income/:id', updateIncome);
incomeRouter.delete('/income/:id', deleteIncome);


export default incomeRouter;
