import express from 'express';
import { requireAuth } from '../middleware/authMiddleware.js';
import { parseAvatarUpload } from '../middleware/uploadMiddleware.js';
import {
  deleteUserAvatar,
  getAllUsers,
  getUser,
  serveUserAvatar,
  uploadUserAvatar,
} from '../controller/userController.js';

const userRouter = express.Router();

// Public endpoint. Password hashes are never returned.
userRouter.get('/users', getAllUsers);

// Publicly serve validated avatar files so <img> tags work cleanly.
userRouter.get('/uploads/avatars/:filename', serveUserAvatar);

// Protected endpoint for the currently authenticated user.
userRouter.get('/users/me', requireAuth, getUser);

// Protected endpoints to upload/replace or remove the signed-in user's profile image.
userRouter.post('/users/me/avatar', requireAuth, parseAvatarUpload, uploadUserAvatar);
userRouter.put('/users/me/avatar', requireAuth, parseAvatarUpload, uploadUserAvatar);
userRouter.delete('/users/me/avatar', requireAuth, deleteUserAvatar);

export default userRouter;
