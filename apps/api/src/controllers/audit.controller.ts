import { Request, Response, NextFunction } from 'express';
import * as auditService from '../services/audit.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function getLogs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 50;
    const { search, action, entity, userId, dateFrom, dateTo } =
      req.query as any;

    const result = await auditService.getLogs(
      req.user.barangayId,
      { search, action, entity, userId, dateFrom, dateTo },
      page,
      limit
    );

    paginatedResponse(res, result.logs, result.meta, 'Audit logs retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getEntityHistory(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { entity, entityId } = req.params;
    const logs = await auditService.getEntityHistory(entity, entityId);
    successResponse(res, logs, 'Entity history retrieved');
  } catch (error) {
    next(error);
  }
}
