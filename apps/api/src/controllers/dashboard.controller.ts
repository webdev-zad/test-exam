import { Request, Response, NextFunction } from 'express';
import * as dashboardService from '../services/dashboard.service';
import { successResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function getDashboardStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const stats = await dashboardService.getDashboardStats(req.user.barangayId);
    successResponse(res, stats, 'Dashboard statistics retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getRecentActivity(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const activity = await dashboardService.getRecentActivity(
      req.user.barangayId
    );
    successResponse(res, activity, 'Recent activity retrieved');
  } catch (error) {
    next(error);
  }
}
