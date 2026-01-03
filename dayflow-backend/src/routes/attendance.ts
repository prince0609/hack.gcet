import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';
import {
  checkin,
  checkout,
  getMyAttendance,
  getAllAttendance,
} from '../controllers/attendanceController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Employee routes
router.post('/checkin', checkin);
router.post('/checkout', checkout);
router.get('/me', getMyAttendance);

// Admin routes
router.get('/all', roleCheck('ADMIN', 'HR'), getAllAttendance);

export default router;

