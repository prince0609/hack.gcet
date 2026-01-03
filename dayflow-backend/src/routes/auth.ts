import { Router } from 'express';
import {
  signup,
  signin,
  verifyEmail,
  forgotPassword,
} from '../controllers/authController';

const router = Router();

router.post('/signup', signup);
router.post('/signin', signin);
router.get('/verify/:token', verifyEmail);
router.post('/forgot-password', forgotPassword);

export default router;

