import { Router } from 'express';
import { getMe, loginUser, refreshSession, registerUser, logoutUser } from '../controller/authController.js';
import { requireAuth } from '../middleware/authMiddleware.js';

const authRouter = Router();

authRouter.post('/register', registerUser);
authRouter.post('/login', loginUser);
authRouter.post('/refresh', refreshSession);
authRouter.get('/me', requireAuth, getMe);
authRouter.post('/logout', requireAuth, logoutUser);
export default authRouter;
