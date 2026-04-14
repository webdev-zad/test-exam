import { Request, Response, NextFunction } from 'express';
import * as blotterService from '../services/blotter.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function createBlotter(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const blotter = await blotterService.createBlotter(
      req.body,
      req.user.userId,
      req.user.barangayId
    );

    successResponse(res, blotter, 'Blotter record created', 201);
  } catch (error) {
    next(error);
  }
}

export async function getBlotters(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { page, limit, search, status, incidentType, dateFrom, dateTo } =
      req.query as any;

    const result = await blotterService.getBlotters(
      req.user.barangayId,
      { search, status, incidentType, dateFrom, dateTo },
      page || 1,
      limit || 20
    );

    paginatedResponse(res, result.blotters, result.meta, 'Blotter records retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getBlotterById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const blotter = await blotterService.getBlotterById(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, blotter, 'Blotter record retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateBlotter(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const blotter = await blotterService.updateBlotter(
      req.params.id,
      req.body,
      req.user.barangayId
    );

    successResponse(res, blotter, 'Blotter record updated');
  } catch (error) {
    next(error);
  }
}

export async function addHearing(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const hearing = await blotterService.addHearing(
      req.params.id,
      req.body,
      req.user.barangayId
    );

    successResponse(res, hearing, 'Hearing added', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateBlotterStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const blotter = await blotterService.updateBlotterStatus(
      req.params.id,
      req.body.status,
      req.body.resolution,
      req.user.barangayId
    );

    successResponse(res, blotter, 'Blotter status updated');
  } catch (error) {
    next(error);
  }
}

export async function generateReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const report = await blotterService.generateReport(req.user.barangayId);
    successResponse(res, report, 'Blotter report generated');
  } catch (error) {
    next(error);
  }
}

export async function getBlotterStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const stats = await blotterService.getBlotterStats(req.user.barangayId);
    successResponse(res, stats, 'Blotter statistics retrieved');
  } catch (error) {
    next(error);
  }
}
