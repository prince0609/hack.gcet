import { Request, Response } from 'express';
import prisma from '../utils/database';
import { hashPassword } from '../utils/bcrypt';
import { sendSuccess, sendError } from '../utils/response';
import {
  updateProfileSchema,
  createEmployeeSchema,
} from '../utils/validation';

export const getAllEmployees = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { search, page = '1', limit = '20', department, role } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (search) {
      where.OR = [
        { employeeId: { contains: search as string, mode: 'insensitive' } },
        { email: { contains: search as string, mode: 'insensitive' } },
        {
          profile: {
            OR: [
              { firstName: { contains: search as string, mode: 'insensitive' } },
              { lastName: { contains: search as string, mode: 'insensitive' } },
            ],
          },
        },
      ];
    }

    if (department) {
      where.profile = {
        department: { equals: department as string, mode: 'insensitive' },
      };
    }

    if (role) {
      where.role = role as string;
    }

    const [employees, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          profile: true,
          salary: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.user.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        employees,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Employees fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch employees', 500);
  }
};

export const getEmployeeById = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;

    // Employees can only view their own profile unless they're admin/hr
    if (req.user?.role !== 'ADMIN' && req.user?.role !== 'HR' && id !== userId) {
      return sendError(res, 'Access denied', 403);
    }

    const user = await prisma.user.findUnique({
      where: { id: id === 'me' ? userId : id },
      include: {
        profile: true,
        salary: true,
      },
    });

    if (!user) {
      return sendError(res, 'Employee not found', 404);
    }

    return sendSuccess(res, user, 'Employee fetched successfully');
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch employee', 500);
  }
};

export const updateEmployee = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Check permissions
    if (userRole !== 'ADMIN' && userRole !== 'HR' && id !== userId && id !== 'me') {
      return sendError(res, 'Access denied', 403);
    }

    const targetUserId = id === 'me' ? userId : id;

    const validatedData = updateProfileSchema.parse(req.body);

    // Update profile
    const profile = await prisma.profile.upsert({
      where: { userId: targetUserId! },
      update: {
        ...validatedData,
        dateOfJoining: validatedData.dateOfJoining
          ? new Date(validatedData.dateOfJoining)
          : undefined,
      },
      create: {
        userId: targetUserId!,
        firstName: validatedData.firstName || 'Unknown',
        ...validatedData,
        dateOfJoining: validatedData.dateOfJoining
          ? new Date(validatedData.dateOfJoining)
          : undefined,
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: targetUserId! },
      include: {
        profile: true,
        salary: true,
      },
    });

    return sendSuccess(res, user, 'Employee updated successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to update employee', 500);
  }
};

export const createEmployee = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const validatedData = createEmployeeSchema.parse(req.body);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: validatedData.email },
          { employeeId: validatedData.employeeId },
        ],
      },
    });

    if (existingUser) {
      return sendError(
        res,
        'User with this email or employee ID already exists',
        409
      );
    }

    // Hash password
    const passwordHash = await hashPassword(validatedData.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        employeeId: validatedData.employeeId,
        email: validatedData.email,
        passwordHash,
        role: validatedData.role || 'EMPLOYEE',
        isVerified: true, // Admin-created users are auto-verified
      },
      select: {
        id: true,
        employeeId: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    // Create profile
    await prisma.profile.create({
      data: {
        userId: user.id,
        firstName: validatedData.firstName,
        lastName: validatedData.lastName,
        phone: validatedData.phone,
        department: validatedData.department,
        designation: validatedData.designation,
      },
    });

    const createdUser = await prisma.user.findUnique({
      where: { id: user.id },
      include: {
        profile: true,
      },
    });

    return sendSuccess(
      res,
      createdUser,
      'Employee created successfully',
      201
    );
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to create employee', 500);
  }
};

