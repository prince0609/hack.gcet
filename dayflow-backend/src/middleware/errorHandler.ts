import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';
import { ZodError } from 'zod';

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
): Response => {
  console.error('Error:', err);

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    const errors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    return sendError(
      res,
      'Validation failed',
      400,
      'VALIDATION_ERROR'
    );
  }

  // Handle Prisma errors
  if (err.name === 'PrismaClientKnownRequestError') {
    if ((err as any).code === 'P2002') {
      return sendError(
        res,
        'Duplicate entry. This record already exists.',
        409,
        'DUPLICATE_ENTRY'
      );
    }
    if ((err as any).code === 'P2025') {
      return sendError(
        res,
        'Record not found',
        404,
        'NOT_FOUND'
      );
    }
  }

  // Default error
  return sendError(
    res,
    err.message || 'Internal server error',
    500,
    'INTERNAL_ERROR'
  );
};

