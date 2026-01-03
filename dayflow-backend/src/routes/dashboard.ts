import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';
import {
  getEmployeeDashboard,
  getAdminDashboard,
  getAttendanceReport,
  getLeaveReport,
} from '../controllers/dashboardController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Employee dashboard
router.get('/employee', getEmployeeDashboard);

// Admin dashboard
router.get('/admin', roleCheck('ADMIN', 'HR'), getAdminDashboard);

// Reports
router.get('/reports/attendance', roleCheck('ADMIN', 'HR'), getAttendanceReport);
router.get('/reports/leaves', roleCheck('ADMIN', 'HR'), getLeaveReport);

export default router;

