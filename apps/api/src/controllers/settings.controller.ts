import { Request, Response, NextFunction } from 'express';
import * as settingsService from '../services/settings.service';
import { successResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function getBarangaySettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const settings = await settingsService.getBarangaySettings(
      req.user.barangayId
    );
    successResponse(res, settings, 'Barangay settings retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateBarangaySettings(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const settings = await settingsService.updateBarangaySettings(
      req.user.barangayId,
      req.body
    );
    successResponse(res, settings, 'Barangay settings updated');
  } catch (error) {
    next(error);
  }
}

export async function getUsers(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const users = await settingsService.getUsers(req.user.barangayId);
    successResponse(res, users, 'Users retrieved');
  } catch (error) {
    next(error);
  }
}

export async function inviteUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const user = await settingsService.inviteUser(
      req.user.barangayId,
      req.body
    );
    successResponse(res, user, 'User invited', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateUser(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const user = await settingsService.updateUser(
      req.params.id,
      req.user.barangayId,
      req.body
    );
    successResponse(res, user, 'User updated');
  } catch (error) {
    next(error);
  }
}
