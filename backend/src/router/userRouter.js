import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { getAllUsers, getUser } from '../controller/userController.js';

const userRouter = express.Router();

// Public endpoint. Password hashes are never returned.
userRouter.get('/users', getAllUsers);

// Protected endpoint for the currently authenticated user.
userRouter.get('/users/me', requireAuth, getUser);

export default userRouter;
