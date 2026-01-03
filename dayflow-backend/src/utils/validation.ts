import { z } from 'zod';

// Auth validation schemas
export const signupSchema = z.object({
  employeeId: z.string().min(3).max(20),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['EMPLOYEE', 'HR', 'ADMIN']).optional(),
});

export const signinSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

// Employee validation schemas
export const updateProfileSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  address: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
  dateOfJoining: z.string().optional(),
  reportingManagerId: z.string().optional(),
});

export const createEmployeeSchema = z.object({
  employeeId: z.string().min(3).max(20),
  email: z.string().email(),
  password: z.string().min(8),
  role: z.enum(['EMPLOYEE', 'HR', 'ADMIN']).optional(),
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  phone: z.string().optional(),
  department: z.string().optional(),
  designation: z.string().optional(),
});

// Attendance validation schemas
export const checkinSchema = z.object({
  remarks: z.string().optional(),
});

export const checkoutSchema = z.object({
  remarks: z.string().optional(),
});

// Leave validation schemas
export const applyLeaveSchema = z.object({
  type: z.enum(['PAID', 'SICK', 'UNPAID']),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  remarks: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  return end >= start;
}, {
  message: "End date must be after or equal to start date",
});

export const approveLeaveSchema = z.object({
  adminComments: z.string().optional(),
});

// Payroll validation schemas
export const updateSalarySchema = z.object({
  basicSalary: z.number().min(0).optional(),
  hra: z.number().min(0).optional(),
  allowances: z.record(z.number()).optional(),
  deductions: z.record(z.number()).optional(),
});

