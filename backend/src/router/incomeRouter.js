import express from 'express';
import {
    createIncome,
    deleteIncome,
    deleteIncomeImage,
    getAllIncomes,
    getIncome,
    getIncomeById,
    updateIncome,
    uploadIncomeImage
} from '../controller/incomeController.js';
import { createIncomeCategory, getIncomeCategories } from '../controller/categoryController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { parseOptionalRecordImage, parseRequiredRecordImage } from '../middleware/uploadMiddleware.js';

const incomeRouter = express.Router();

// Protect every endpoint declared in this router.
incomeRouter.use(requireAuth);

incomeRouter.get('/income', getIncome);
incomeRouter.post('/income', parseOptionalRecordImage, createIncome);
incomeRouter.get('/incomes', getAllIncomes);
incomeRouter.post('/income/category', createIncomeCategory);
incomeRouter.get('/income/categories', getIncomeCategories);
incomeRouter.get('/income/:id', getIncomeById);
incomeRouter.patch('/income/:id', parseOptionalRecordImage, updateIncome);
incomeRouter.post('/income/:id/image', parseRequiredRecordImage, uploadIncomeImage);
incomeRouter.put('/income/:id/image', parseRequiredRecordImage, uploadIncomeImage);
incomeRouter.delete('/income/:id/image', deleteIncomeImage);
incomeRouter.delete('/income/:id', deleteIncome);

export default incomeRouter;
