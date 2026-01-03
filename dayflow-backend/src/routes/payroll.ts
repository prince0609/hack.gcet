import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';
import {
  getMyPayroll,
  getAllPayroll,
  updatePayroll,
} from '../controllers/payrollController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Employee route
router.get('/me', getMyPayroll);

// Admin routes
router.get('/all', roleCheck('ADMIN', 'HR'), getAllPayroll);
router.put('/:id', roleCheck('ADMIN'), updatePayroll);

export default router;

