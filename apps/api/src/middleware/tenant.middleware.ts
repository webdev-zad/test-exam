import { Request, Response, NextFunction } from 'express';
import { AppError } from './error.middleware';

export function ensureTenant(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  if (!req.user) {
    next(new AppError('Authentication required', 401));
    return;
  }

  // SUPER_ADMIN can access any tenant
  if (req.user.role === 'SUPER_ADMIN') {
    next();
    return;
  }

  if (!req.user.barangayId) {
    next(new AppError('User is not associated with any barangay', 403));
    return;
  }

  // If a barangayId is provided in params, verify it matches the user's barangay
  const paramBarangayId = req.params.barangayId;
  if (paramBarangayId && paramBarangayId !== req.user.barangayId) {
    next(
      new AppError('You do not have access to this barangay resource', 403)
    );
    return;
  }

  next();
}
