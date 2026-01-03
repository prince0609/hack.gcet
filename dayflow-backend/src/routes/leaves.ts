import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';
import {
  applyLeave,
  getMyLeaves,
  getPendingLeaves,
  approveLeave,
  rejectLeave,
} from '../controllers/leaveController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Employee routes
router.post('/', applyLeave);
router.get('/me', getMyLeaves);

// Admin routes
router.get('/pending', roleCheck('ADMIN', 'HR'), getPendingLeaves);
router.patch('/:id/approve', roleCheck('ADMIN', 'HR'), approveLeave);
router.patch('/:id/reject', roleCheck('ADMIN', 'HR'), rejectLeave);

export default router;

