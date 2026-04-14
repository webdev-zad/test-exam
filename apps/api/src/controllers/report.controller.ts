import { Request, Response, NextFunction } from 'express';
import * as reportService from '../services/report.service';
import { successResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function populationReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const report = await reportService.populationReport(req.user.barangayId);
    successResponse(res, report, 'Population report generated');
  } catch (error) {
    next(error);
  }
}

export async function documentReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { dateFrom, dateTo } = req.query as any;
    const report = await reportService.documentReport(
      req.user.barangayId,
      dateFrom,
      dateTo
    );
    successResponse(res, report, 'Document report generated');
  } catch (error) {
    next(error);
  }
}

export async function blotterReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { dateFrom, dateTo } = req.query as any;
    const report = await reportService.blotterReport(
      req.user.barangayId,
      dateFrom,
      dateTo
    );
    successResponse(res, report, 'Blotter report generated');
  } catch (error) {
    next(error);
  }
}

export async function collectionReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { dateFrom, dateTo } = req.query as any;
    if (!dateFrom || !dateTo) {
      throw new AppError('dateFrom and dateTo are required', 400);
    }

    const report = await reportService.collectionReport(
      req.user.barangayId,
      dateFrom,
      dateTo
    );
    successResponse(res, report, 'Collection report generated');
  } catch (error) {
    next(error);
  }
}

export async function annualReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const year = req.query.year
      ? parseInt(req.query.year as string, 10)
      : undefined;
    const report = await reportService.annualReport(
      req.user.barangayId,
      year
    );
    successResponse(res, report, 'Annual report generated');
  } catch (error) {
    next(error);
  }
}
