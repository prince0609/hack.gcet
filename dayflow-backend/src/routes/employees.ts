import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { roleCheck } from '../middleware/roleCheck';
import {
  getAllEmployees,
  getEmployeeById,
  updateEmployee,
  createEmployee,
} from '../controllers/employeeController';

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all employees (Admin/HR only)
router.get('/', roleCheck('ADMIN', 'HR'), getAllEmployees);

// Get employee by ID (or 'me' for own profile)
router.get('/:id', getEmployeeById);

// Update employee (own profile or Admin/HR)
router.put('/:id', updateEmployee);

// Create employee (Admin only)
router.post('/', roleCheck('ADMIN'), createEmployee);

export default router;

