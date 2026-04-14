import { Request, Response, NextFunction } from 'express';
import * as cashierService from '../services/cashier.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function createOR(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const receipt = await cashierService.createOR(
      req.body,
      req.user.userId,
      req.user.barangayId
    );

    successResponse(res, receipt, 'Official receipt created', 201);
  } catch (error) {
    next(error);
  }
}

export async function getORs(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { page, limit, search, dateFrom, dateTo, paymentMethod, includeVoided } =
      req.query as any;

    const result = await cashierService.getORs(
      req.user.barangayId,
      { search, dateFrom, dateTo, paymentMethod, includeVoided },
      page || 1,
      limit || 20
    );

    paginatedResponse(res, result.receipts, result.meta, 'Receipts retrieved');
  } catch (error) {
    next(error);
  }
}

export async function voidOR(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const receipt = await cashierService.voidOR(
      req.params.id,
      req.body.reason,
      req.user.userId,
      req.user.barangayId
    );

    successResponse(res, receipt, 'Receipt voided');
  } catch (error) {
    next(error);
  }
}

export async function getDailyCollection(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { date } = req.query as any;
    const result = await cashierService.getDailyCollection(
      req.user.barangayId,
      date
    );

    successResponse(res, result, 'Daily collection retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getCollectionReport(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { dateFrom, dateTo } = req.query as any;
    const result = await cashierService.getCollectionReport(
      req.user.barangayId,
      dateFrom,
      dateTo
    );

    successResponse(res, result, 'Collection report generated');
  } catch (error) {
    next(error);
  }
}

export async function getFeeConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const configs = await cashierService.getFeeConfig(req.user.barangayId);
    successResponse(res, configs, 'Fee configurations retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateFeeConfig(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const config = await cashierService.updateFeeConfig(
      req.user.barangayId,
      req.body.documentType,
      req.body.amount
    );

    successResponse(res, config, 'Fee configuration updated');
  } catch (error) {
    next(error);
  }
}
