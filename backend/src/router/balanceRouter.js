import {getBalance} from '../controller/balanceController.js';
import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';

const balanceRouter = express.Router();

balanceRouter.get('/balance', requireAuth, getBalance);

export default balanceRouter;