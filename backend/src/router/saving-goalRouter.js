import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getSavingGoals, createSavingGoal, updateSavingGoal, deleteSavingGoal } from '../controller/saving-goalController.js';

const savingGoalRouter = express.Router();

savingGoalRouter.get('/saving-goals', requireAuth, getSavingGoals);
savingGoalRouter.post('/saving-goals', requireAuth, createSavingGoal);

savingGoalRouter.patch('/saving-goals/:id', requireAuth, updateSavingGoal);

savingGoalRouter.delete('/saving-goals/:id', requireAuth, deleteSavingGoal);

export default savingGoalRouter;