import express from 'express';
import {
  register,
  login,
  getMe,
  logout
} from '../controllers/authController.js';
import {
  registerValidator,
  loginValidator
} from '../validators/authValidator.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// Public routes (Only need input validation)
router.post('/register', registerValidator, register);
router.post('/login', loginValidator, login);

// Protected routes (Require active session verification)
router.get('/me', protect, getMe);
router.post('/logout', protect, logout);

export default router;
