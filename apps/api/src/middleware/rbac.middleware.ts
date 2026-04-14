import { Request, Response, NextFunction } from 'express';
import { UserRole } from '@prisma/client';
import { AppError } from './error.middleware';

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError('Authentication required', 401));
      return;
    }

    // SUPER_ADMIN bypasses all role checks
    if (req.user.role === 'SUPER_ADMIN') {
      next();
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(
        new AppError(
          'You do not have permission to perform this action',
          403
        )
      );
      return;
    }

    next();
  };
}
