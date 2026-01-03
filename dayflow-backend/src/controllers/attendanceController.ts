import { Request, Response } from 'express';
import { AttendanceStatus } from '@prisma/client';
import prisma from '../utils/database';
import { sendSuccess, sendError } from '../utils/response';
import { checkinSchema, checkoutSchema } from '../utils/validation';

// Calculate status based on total hours
const calculateStatus = (totalHours: number | null): AttendanceStatus => {
  if (!totalHours) return AttendanceStatus.ABSENT;
  if (totalHours >= 6) return AttendanceStatus.PRESENT;
  if (totalHours >= 3) return AttendanceStatus.HALF_DAY;
  return AttendanceStatus.ABSENT;
};

// Calculate total hours between two timestamps
const calculateHours = (checkin: Date, checkout: Date): number => {
  const diff = checkout.getTime() - checkin.getTime();
  return diff / (1000 * 60 * 60); // Convert to hours
};

export const checkin = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const validatedData = checkinSchema.parse(req.body);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already checked in today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    if (existingAttendance && existingAttendance.checkinTime) {
      return sendError(res, 'Already checked in today', 400);
    }

    // Check if there's an approved leave for today
    const todayLeave = await prisma.leave.findFirst({
      where: {
        userId,
        status: 'APPROVED',
        startDate: { lte: today },
        endDate: { gte: today },
      },
    });

    const status = todayLeave ? AttendanceStatus.LEAVE : AttendanceStatus.ABSENT;

    // Create or update attendance
    const attendance = await prisma.attendance.upsert({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
      update: {
        checkinTime: new Date(),
        status,
        remarks: validatedData.remarks,
      },
      create: {
        userId,
        date: today,
        checkinTime: new Date(),
        status,
        remarks: validatedData.remarks,
      },
    });

    return sendSuccess(res, attendance, 'Check-in recorded successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Check-in failed', 500);
  }
};

export const checkout = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const validatedData = checkoutSchema.parse(req.body);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find today's attendance
    const attendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    if (!attendance || !attendance.checkinTime) {
      return sendError(res, 'Please check in first', 400);
    }

    if (attendance.checkoutTime) {
      return sendError(res, 'Already checked out today', 400);
    }

    const checkoutTime = new Date();
    const totalHours = calculateHours(attendance.checkinTime, checkoutTime);
    const status = calculateStatus(totalHours);

    // Update attendance
    const updatedAttendance = await prisma.attendance.update({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
      data: {
        checkoutTime,
        totalHours,
        status,
        remarks: validatedData.remarks || attendance.remarks,
      },
    });

    return sendSuccess(res, updatedAttendance, 'Check-out recorded successfully');
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return sendError(res, 'Validation failed', 400);
    }
    return sendError(res, error.message || 'Check-out failed', 500);
  }
};

export const getMyAttendance = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const { date, view = 'daily' } = req.query;

    let startDate: Date;
    let endDate: Date;

    if (date) {
      // Specific date
      startDate = new Date(date as string);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setHours(23, 59, 59, 999);
    } else if (view === 'weekly') {
      // Current week
      const today = new Date();
      const dayOfWeek = today.getDay();
      startDate = new Date(today);
      startDate.setDate(today.getDate() - dayOfWeek);
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 6);
      endDate.setHours(23, 59, 59, 999);
    } else if (view === 'monthly') {
      // Current month
      const today = new Date();
      startDate = new Date(today.getFullYear(), today.getMonth(), 1);
      endDate = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      endDate.setHours(23, 59, 59, 999);
    } else {
      // Today
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      endDate = new Date();
      endDate.setHours(23, 59, 59, 999);
    }

    const attendances = await prisma.attendance.findMany({
      where: {
        userId,
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { date: 'desc' },
    });

    // Calculate summary
    const summary = {
      totalDays: attendances.length,
      present: attendances.filter((a) => a.status === AttendanceStatus.PRESENT).length,
      absent: attendances.filter((a) => a.status === AttendanceStatus.ABSENT).length,
      halfDay: attendances.filter((a) => a.status === AttendanceStatus.HALF_DAY).length,
      leave: attendances.filter((a) => a.status === AttendanceStatus.LEAVE).length,
      totalHours: attendances.reduce((sum, a) => sum + (a.totalHours || 0), 0),
    };

    return sendSuccess(
      res,
      {
        attendances,
        summary,
        period: {
          startDate,
          endDate,
          view,
        },
      },
      'Attendance fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch attendance', 500);
  }
};

export const getAllAttendance = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { dateFrom, dateTo, userId, department, page = '1', limit = '50' } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);
    const skip = (pageNum - 1) * limitNum;

    const where: any = {};

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) {
        where.date.gte = new Date(dateFrom as string);
      }
      if (dateTo) {
        where.date.lte = new Date(dateTo as string);
      }
    }

    if (userId) {
      where.userId = userId as string;
    }

    if (department) {
      where.user = {
        profile: {
          department: { equals: department as string, mode: 'insensitive' },
        },
      };
    }

    const [attendances, total] = await Promise.all([
      prisma.attendance.findMany({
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
                },
              },
            },
          },
        },
        orderBy: { date: 'desc' },
      }),
      prisma.attendance.count({ where }),
    ]);

    return sendSuccess(
      res,
      {
        attendances,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum),
        },
      },
      'Attendance fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch attendance', 500);
  }
};

