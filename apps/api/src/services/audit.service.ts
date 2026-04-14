import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';
import { PaginationMeta } from '../utils/response.utils';

interface AuditLogData {
  userId?: string;
  barangayId?: string;
  action: string;
  entity: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
}

interface AuditFilters {
  search?: string;
  action?: string;
  entity?: string;
  userId?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function log(data: AuditLogData) {
  const auditLog = await prisma.auditLog.create({
    data: {
      userId: data.userId || null,
      barangayId: data.barangayId || null,
      action: data.action,
      entity: data.entity,
      entityId: data.entityId,
      oldValues: data.oldValues ? data.oldValues : Prisma.JsonNull,
      newValues: data.newValues ? data.newValues : Prisma.JsonNull,
      ipAddress: data.ipAddress,
      userAgent: data.userAgent,
    },
  });

  return auditLog;
}

export async function getLogs(
  barangayId: string,
  filters: AuditFilters,
  page: number,
  limit: number
): Promise<{ logs: any[]; meta: PaginationMeta }> {
  const skip = (page - 1) * limit;

  const where: Prisma.AuditLogWhereInput = { barangayId };

  if (filters.action) {
    where.action = { contains: filters.action, mode: 'insensitive' };
  }

  if (filters.entity) {
    where.entity = { contains: filters.entity, mode: 'insensitive' };
  }

  if (filters.userId) {
    where.userId = filters.userId;
  }

  if (filters.search) {
    where.OR = [
      { action: { contains: filters.search, mode: 'insensitive' } },
      { entity: { contains: filters.search, mode: 'insensitive' } },
      { entityId: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.dateFrom || filters.dateTo) {
    where.createdAt = {};
    if (filters.dateFrom) {
      where.createdAt.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.createdAt.lte = new Date(filters.dateTo);
    }
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    logs,
    meta: {
      total,
      page,
      limit,
      totalPages,
      hasNext: page < totalPages,
      hasPrev: page > 1,
    },
  };
}

export async function getEntityHistory(entity: string, entityId: string) {
  const logs = await prisma.auditLog.findMany({
    where: { entity, entityId },
    orderBy: { createdAt: 'desc' },
    include: {
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });

  return logs;
}
