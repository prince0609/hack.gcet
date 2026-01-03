import { Request, Response } from 'express';
import prisma from '../utils/database';
import { sendSuccess, sendError } from '../utils/response';
import { updateSalarySchema } from '../utils/validation';

// Calculate net salary
const calculateNetSalary = (basicSalary: number, hra: number | null, allowances: any, deductions: any): number => {
  const hraAmount = hra || 0;
  const allowancesTotal = typeof allowances === 'object' && allowances.total ? allowances.total : 0;
  const deductionsTotal = typeof deductions === 'object' && deductions.total ? deductions.total : 0;
  return basicSalary + hraAmount + allowancesTotal - deductionsTotal;
};

export const getMyPayroll = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const salary = await prisma.salary.findUnique({
      where: { userId },
      include: {
        user: {
          include: {
            profile: {
              select: {
                firstName: true,
                lastName: true,
                department: true,
                designation: true,
              },
            },
          },
        },
      },
    });

    if (!salary) {
      return sendError(res, 'Salary information not found', 404);
    }

    return sendSuccess(res, salary, 'Payroll fetched successfully');
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch payroll', 500);
  }
};

export const getAllPayroll = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { page = '1', limit = '20', department } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (department) {
      where.user = {
        profile: {
          department: { equals: department as string, mode: 'insensitive' },
        },
      };
    }

    const [salaries, total] = await Promise.all([
      prisma.salary.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          user: {
            include: {
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                  department: true,
                  designation: true,
                  employeeId: true,
                },
              },
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.salary.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        payrolls: salaries,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Payroll fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch payroll', 500);
  }
};

export const updatePayroll = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const validatedData = updateSalarySchema.parse(req.body);

    // Find salary record
    const existingSalary = await prisma.salary.findUnique({
      where: { id },
    });

    if (!existingSalary) {
      return sendError(res, 'Payroll record not found', 404);
    }

    // Prepare update data
    const updateData: any = {};

    if (validatedData.basicSalary !== undefined) {
      updateData.basicSalary = validatedData.basicSalary;
    }

    if (validatedData.hra !== undefined) {
      updateData.hra = validatedData.hra;
    }

    if (validatedData.allowances !== undefined) {
      // Calculate total for allowances
      const allowancesTotal = Object.values(validatedData.allowances).reduce(
        (sum: number, val: any) => sum + (typeof val === 'number' ? val : 0),
        0
      );
      updateData.allowances = {
        ...validatedData.allowances,
        total: allowancesTotal,
      };
    }

    if (validatedData.deductions !== undefined) {
      // Calculate total for deductions
      const deductionsTotal = Object.values(validatedData.deductions).reduce(
        (sum: number, val: any) => sum + (typeof val === 'number' ? val : 0),
        0
      );
      updateData.deductions = {
        ...validatedData.deductions,
        total: deductionsTotal,
      };
    }

    // Get current values for calculation
    const basicSalary = updateData.basicSalary ?? existingSalary.basicSalary;
    const hra = updateData.hra ?? existingSalary.hra;
    const allowances = updateData.allowances ?? existingSalary.allowances;
    const deductions = updateData.deductions ?? existingSalary.deductions;

    // Calculate net salary
    updateData.netSalary = calculateNetSalary(basicSalary, hra, allowances, deductions);

    // Update salary
    const updatedSalary = await prisma.salary.update({
      where: { id },
      data: updateData,
      include: {
        user: {
          include: {
            profile: {
              select: {
                firstName: true,
                lastName: true,
                department: true,
                designation: true,
              },
            },
          },
        },
      },
    });

    return sendSuccess(res, updatedSalary, 'Payroll updated successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to update payroll', 500);
  }
};

