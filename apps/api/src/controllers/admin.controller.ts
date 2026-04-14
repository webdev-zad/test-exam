import { Request, Response, NextFunction } from 'express';
import * as adminService from '../services/admin.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';

export async function getTenants(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 20;

    const result = await adminService.getTenants(page, limit);
    paginatedResponse(res, result.tenants, result.meta, 'Tenants retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenant = await adminService.getTenant(req.params.id);
    successResponse(res, tenant, 'Tenant retrieved');
  } catch (error) {
    next(error);
  }
}

export async function createTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await adminService.createTenant(req.body);
    successResponse(res, result, 'Tenant created', 201);
  } catch (error) {
    next(error);
  }
}

export async function updateTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenant = await adminService.updateTenant(req.params.id, req.body);
    successResponse(res, tenant, 'Tenant updated');
  } catch (error) {
    next(error);
  }
}

export async function suspendTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenant = await adminService.suspendTenant(req.params.id);
    successResponse(res, tenant, 'Tenant suspended');
  } catch (error) {
    next(error);
  }
}

export async function activateTenant(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tenant = await adminService.activateTenant(req.params.id);
    successResponse(res, tenant, 'Tenant activated');
  } catch (error) {
    next(error);
  }
}

export async function getPlatformStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const stats = await adminService.getPlatformStats();
    successResponse(res, stats, 'Platform statistics retrieved');
  } catch (error) {
    next(error);
  }
}
