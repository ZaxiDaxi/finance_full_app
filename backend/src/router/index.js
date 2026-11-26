import express from 'express';
import userRouter from './userRouter.js';
import expenseRouter from './expenseRouter.js';
import incomeRouter from './incomeRouter.js';
import authRouter from './authRouter.js';
import categoryRouter from './categoryRouter.js';
const router = express.Router();

// Authentication endpoints must stay public so users can obtain a token.
router.use('/api/auth', authRouter);

// These routers apply authentication to their own private endpoints.
router.use('/api', userRouter);
router.use('/api', incomeRouter);
router.use('/api', expenseRouter);
router.use('/api', categoryRouter);

export default router;
