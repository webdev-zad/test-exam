import { Request, Response, NextFunction } from 'express';
import * as officialService from '../services/official.service';
import { successResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function getOfficials(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const officials = await officialService.getOfficials(req.user.barangayId);
    successResponse(res, officials, 'Officials retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getOfficialById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const official = await officialService.getOfficialById(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, official, 'Official retrieved');
  } catch (error) {
    next(error);
  }
}

export async function createOfficial(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const official = await officialService.createOfficial(
      req.body,
      req.user.barangayId
    );

    successResponse(res, official, 'Official created', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateOfficial(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const official = await officialService.updateOfficial(
      req.params.id,
      req.body,
      req.user.barangayId
    );

    successResponse(res, official, 'Official updated');
  } catch (error) {
    next(error);
  }
}

export async function deleteOfficial(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const result = await officialService.deleteOfficial(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, result, 'Official deleted');
  } catch (error) {
    next(error);
  }
}
