import { Request, Response, NextFunction } from 'express';
import * as residentService from '../services/resident.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function getResidents(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { page, limit, search, purok, gender, civilStatus, voterStatus, isArchived } =
      req.query as any;

    const result = await residentService.getResidents(
      req.user.barangayId,
      { search, purok, gender, civilStatus, voterStatus, isArchived },
      page || 1,
      limit || 20
    );

    paginatedResponse(res, result.residents, result.meta, 'Residents retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getResidentById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const resident = await residentService.getResidentById(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, resident, 'Resident retrieved');
  } catch (error) {
    next(error);
  }
}

export async function createResident(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const resident = await residentService.createResident(
      req.body,
      req.user.barangayId
    );

    successResponse(res, resident, 'Resident created', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateResident(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const resident = await residentService.updateResident(
      req.params.id,
      req.body,
      req.user.barangayId
    );

    successResponse(res, resident, 'Resident updated');
  } catch (error) {
    next(error);
  }
}

export async function archiveResident(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const resident = await residentService.archiveResident(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, resident, 'Resident archived');
  } catch (error) {
    next(error);
  }
}

export async function getResidentStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const stats = await residentService.getResidentStats(req.user.barangayId);
    successResponse(res, stats, 'Resident statistics retrieved');
  } catch (error) {
    next(error);
  }
}
