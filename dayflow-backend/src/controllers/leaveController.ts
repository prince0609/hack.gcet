import { Request, Response } from 'express';
import { LeaveStatus, AttendanceStatus } from '@prisma/client';
import prisma from '../utils/database';
import { sendSuccess, sendError } from '../utils/response';
import { applyLeaveSchema, approveLeaveSchema } from '../utils/validation';
import { sendLeaveNotificationEmail } from '../services/emailService';

export const applyLeave = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const validatedData = applyLeaveSchema.parse(req.body);
    const startDate = new Date(validatedData.startDate);
    const endDate = new Date(validatedData.endDate);

    // Check for overlapping approved leaves
    const overlappingLeave = await prisma.leave.findFirst({
      where: {
        userId,
        status: 'APPROVED',
        OR: [
          {
            AND: [
              { startDate: { lte: endDate } },
              { endDate: { gte: startDate } },
            ],
          },
        ],
      },
    });

    if (overlappingLeave) {
      return sendError(
        res,
        'You already have an approved leave for this period',
        400
      );
    }

    // Create leave request
    const leave = await prisma.leave.create({
      data: {
        userId,
        type: validatedData.type,
        startDate,
        endDate,
        remarks: validatedData.remarks,
        status: LeaveStatus.PENDING,
      },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    return sendSuccess(res, leave, 'Leave request submitted successfully', 201);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to apply for leave', 500);
  }
};

export const getMyLeaves = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const { status, page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = { userId };
    if (status) {
      where.status = status as string;
    }

    const [leaves, total] = await Promise.all([
      prisma.leave.findMany({
        where,
        skip,
        take: limitNum,
        include: {
          approvedBy: {
            select: {
              employeeId: true,
              email: true,
              profile: {
                select: {
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.leave.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        leaves,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Leaves fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch leaves', 500);
  }
};

export const getPendingLeaves = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { page = '1', limit = '20' } = req.query;
    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const [leaves, total] = await Promise.all([
      prisma.leave.findMany({
        where: { status: LeaveStatus.PENDING },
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
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.leave.count({ where: { status: LeaveStatus.PENDING } }),
    ]);

    return sendSuccess(
      res,
      {
        leaves,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Pending leaves fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch pending leaves', 500);
  }
};

export const approveLeave = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    if (!adminId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const validatedData = approveLeaveSchema.parse(req.body);

    // Find leave
    const leave = await prisma.leave.findUnique({
      where: { id },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!leave) {
      return sendError(res, 'Leave request not found', 404);
    }

    if (leave.status !== LeaveStatus.PENDING) {
      return sendError(res, 'Leave request is not pending', 400);
    }

    // Update leave status
    const updatedLeave = await prisma.leave.update({
      where: { id },
      data: {
        status: LeaveStatus.APPROVED,
        approvedById: adminId,
        adminComments: validatedData.adminComments,
      },
    });

    // Update attendance records for the leave period
    const startDate = new Date(leave.startDate);
    const endDate = new Date(leave.endDate);
    const dates = [];
    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d));
    }

    // Update or create attendance records
    for (const date of dates) {
      await prisma.attendance.upsert({
        where: {
          userId_date: {
            userId: leave.userId,
            date,
          },
        },
        update: {
          status: AttendanceStatus.LEAVE,
        },
        create: {
          userId: leave.userId,
          date,
          status: AttendanceStatus.LEAVE,
        },
      });
    }

    // Send notification email
    try {
      await sendLeaveNotificationEmail(
        leave.user.email,
        'approval',
        {
          startDate: leave.startDate.toISOString().split('T')[0],
          endDate: leave.endDate.toISOString().split('T')[0],
          leaveType: leave.type,
          adminComments: validatedData.adminComments,
        }
      );
    } catch (emailError) {
      console.error('Failed to send leave approval email:', emailError);
    }

    return sendSuccess(res, updatedLeave, 'Leave approved successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to approve leave', 500);
  }
};

export const rejectLeave = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { id } = req.params;
    const adminId = req.user?.id;
    if (!adminId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const validatedData = approveLeaveSchema.parse(req.body);

    if (!validatedData.adminComments) {
      return sendError(res, 'Comments are required when rejecting leave', 400);
    }

    // Find leave
    const leave = await prisma.leave.findUnique({
      where: { id },
      include: {
        user: {
          include: {
            profile: true,
          },
        },
      },
    });

    if (!leave) {
      return sendError(res, 'Leave request not found', 404);
    }

    if (leave.status !== LeaveStatus.PENDING) {
      return sendError(res, 'Leave request is not pending', 400);
    }

    // Update leave status
    const updatedLeave = await prisma.leave.update({
      where: { id },
      data: {
        status: LeaveStatus.REJECTED,
        approvedById: adminId,
        adminComments: validatedData.adminComments,
      },
    });

    // Send notification email
    try {
      await sendLeaveNotificationEmail(
        leave.user.email,
        'rejection',
        {
          startDate: leave.startDate.toISOString().split('T')[0],
          endDate: leave.endDate.toISOString().split('T')[0],
          leaveType: leave.type,
          adminComments: validatedData.adminComments,
        }
      );
    } catch (emailError) {
      console.error('Failed to send leave rejection email:', emailError);
    }

    return sendSuccess(res, updatedLeave, 'Leave rejected successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Failed to reject leave', 500);
  }
};

