import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

type Role = 'EMPLOYEE' | 'HR' | 'ADMIN';

export const roleCheck = (...allowedRoles: Role[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    if (!allowedRoles.includes(req.user.role as Role)) {
      sendError(
        res,
        'Insufficient permissions',
        403,
        'FORBIDDEN'
      );
      return;
    }

    next();
  };
};

