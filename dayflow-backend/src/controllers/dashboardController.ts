import { Request, Response } from 'express';
import { AttendanceStatus, LeaveStatus } from '@prisma/client';
import prisma from '../utils/database';
import { sendSuccess, sendError } from '../utils/response';

export const getEmployeeDashboard = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      return sendError(res, 'User not authenticated', 401);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Get user profile
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        profile: true,
        salary: true,
      },
    });

    // Today's attendance
    const todayAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });

    // Monthly attendance summary
    const monthlyAttendance = await prisma.attendance.findMany({
      where: {
        userId,
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const attendanceSummary = {
      present: monthlyAttendance.filter((a) => a.status === AttendanceStatus.PRESENT).length,
      absent: monthlyAttendance.filter((a) => a.status === AttendanceStatus.ABSENT).length,
      halfDay: monthlyAttendance.filter((a) => a.status === AttendanceStatus.HALF_DAY).length,
      leave: monthlyAttendance.filter((a) => a.status === AttendanceStatus.LEAVE).length,
      totalDays: monthlyAttendance.length,
      totalHours: monthlyAttendance.reduce((sum, a) => sum + (a.totalHours || 0), 0),
    };

    // Pending leave requests
    const pendingLeaves = await prisma.leave.count({
      where: {
        userId,
        status: LeaveStatus.PENDING,
      },
    });

    // Recent leaves
    const recentLeaves = await prisma.leave.findMany({
      where: { userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        approvedBy: {
          select: {
            employeeId: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    });

    // Recent attendance
    const recentAttendance = await prisma.attendance.findMany({
      where: { userId },
      take: 7,
      orderBy: { date: 'desc' },
    });

    return sendSuccess(
      res,
      {
        user,
        todayAttendance,
        attendanceSummary,
        pendingLeaves,
        recentLeaves,
        recentAttendance,
      },
      'Dashboard data fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch dashboard data', 500);
  }
};

export const getAdminDashboard = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);

    // Total employees
    const totalEmployees = await prisma.user.count({
      where: { role: 'EMPLOYEE' },
    });

    // Pending leave requests
    const pendingLeaves = await prisma.leave.findMany({
      where: { status: LeaveStatus.PENDING },
      take: 10,
      orderBy: { createdAt: 'asc' },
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

    // Today's attendance summary
    const todayAttendance = await prisma.attendance.findMany({
      where: { date: today },
      include: {
        user: {
          include: {
            profile: {
              select: {
                firstName: true,
                lastName: true,
                department: true,
              },
            },
          },
        },
      },
    });

    const todaySummary = {
      present: todayAttendance.filter((a) => a.status === AttendanceStatus.PRESENT).length,
      absent: todayAttendance.filter((a) => a.status === AttendanceStatus.ABSENT).length,
      halfDay: todayAttendance.filter((a) => a.status === AttendanceStatus.HALF_DAY).length,
      leave: todayAttendance.filter((a) => a.status === AttendanceStatus.LEAVE).length,
      total: todayAttendance.length,
    };

    // Monthly attendance summary
    const monthlyAttendance = await prisma.attendance.findMany({
      where: {
        date: {
          gte: startOfMonth,
          lte: endOfMonth,
        },
      },
    });

    const monthlySummary = {
      present: monthlyAttendance.filter((a) => a.status === AttendanceStatus.PRESENT).length,
      absent: monthlyAttendance.filter((a) => a.status === AttendanceStatus.ABSENT).length,
      halfDay: monthlyAttendance.filter((a) => a.status === AttendanceStatus.HALF_DAY).length,
      leave: monthlyAttendance.filter((a) => a.status === AttendanceStatus.LEAVE).length,
      totalDays: monthlyAttendance.length,
    };

    // Recent employees
    const recentEmployees = await prisma.user.findMany({
      where: { role: 'EMPLOYEE' },
      take: 5,
      orderBy: { createdAt: 'desc' },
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
    });

    return sendSuccess(
      res,
      {
        totalEmployees,
        pendingLeaves: {
          count: pendingLeaves.length,
          leaves: pendingLeaves,
        },
        todaySummary,
        monthlySummary,
        recentEmployees,
      },
      'Admin dashboard data fetched successfully'
    );
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch admin dashboard data', 500);
  }
};

export const getAttendanceReport = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { dateFrom, dateTo, department, userId } = req.query;

    const where: any = {};

    if (dateFrom || dateTo) {
      where.date = {};
      if (dateFrom) {
        where.date.gte = new Date(dateFrom as string);
      }
      if (dateTo) {
        where.date.lte = new Date(dateTo as string);
      }
    } else {
      // Default to current month
      const today = new Date();
      const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      where.date = {
        gte: startOfMonth,
        lte: endOfMonth,
      };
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

    const attendances = await prisma.attendance.findMany({
      where,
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
      orderBy: { date: 'desc' },
    });

    return sendSuccess(res, attendances, 'Attendance report fetched successfully');
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch attendance report', 500);
  }
};

export const getLeaveReport = async (
  req: Request,
  res: Response
): Promise<Response> => {
  try {
    const { dateFrom, dateTo, status, department } = req.query;

    const where: any = {};

    if (dateFrom || dateTo) {
      where.startDate = {};
      if (dateFrom) {
        where.startDate.gte = new Date(dateFrom as string);
      }
      if (dateTo) {
        where.endDate = { lte: new Date(dateTo as string) };
      }
    }

    if (status) {
      where.status = status as string;
    }

    if (department) {
      where.user = {
        profile: {
          department: { equals: department as string, mode: 'insensitive' },
        },
      };
    }

    const leaves = await prisma.leave.findMany({
      where,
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
        approvedBy: {
          select: {
            employeeId: true,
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
    });

    return sendSuccess(res, leaves, 'Leave report fetched successfully');
  } catch (error: any) {
    return sendError(res, error.message || 'Failed to fetch leave report', 500);
  }
};

