import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getAllCategories, getSeedCategories } from '../controller/categoryController.js';

const categoryRouter = express.Router();

categoryRouter.get('/categories', requireAuth, getAllCategories);
categoryRouter.get('/seedCategories', getSeedCategories);

export default categoryRouter;