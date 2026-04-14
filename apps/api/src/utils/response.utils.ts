import { Response } from 'express';

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export function successResponse(
  res: Response,
  data: unknown,
  message = 'Success',
  statusCode = 200
): Response {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}

export function errorResponse(
  res: Response,
  message = 'Internal Server Error',
  statusCode = 500
): Response {
  return res.status(statusCode).json({
    success: false,
    error: message,
  });
}

export function paginatedResponse(
  res: Response,
  data: unknown[],
  meta: PaginationMeta,
  message = 'Success'
): Response {
  return res.status(200).json({
    success: true,
    message,
    data,
    meta,
  });
}
