import { Prisma, BlotterStatus, IncidentType } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { generateCaseNumber } from '../utils/case-number.utils';
import { PaginationMeta } from '../utils/response.utils';

interface BlotterFilters {
  search?: string;
  status?: string;
  incidentType?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function createBlotter(
  data: any,
  userId: string,
  barangayId: string
) {
  const caseNumber = await generateCaseNumber(barangayId, prisma);

  const blotter = await prisma.blotterRecord.create({
    data: {
      caseNumber,
      complainantId: data.complainantId || null,
      complainantName: data.complainantName,
      respondentId: data.respondentId || null,
      respondentName: data.respondentName,
      incidentType: data.incidentType,
      incidentDate: new Date(data.incidentDate),
      incidentLocation: data.incidentLocation,
      narrative: data.narrative,
      witnesses: data.witnesses || [],
      filedById: userId,
      barangayId,
    },
    include: {
      complainant: {
        select: { id: true, firstName: true, lastName: true },
      },
      respondent: {
        select: { id: true, firstName: true, lastName: true },
      },
      filedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return blotter;
}

export async function getBlotters(
  barangayId: string,
  filters: BlotterFilters,
  page: number,
  limit: number
): Promise<{ blotters: any[]; meta: PaginationMeta }> {
  const skip = (page - 1) * limit;

  const where: Prisma.BlotterRecordWhereInput = { barangayId };

  if (filters.status) {
    where.status = filters.status as BlotterStatus;
  }

  if (filters.incidentType) {
    where.incidentType = filters.incidentType as IncidentType;
  }

  if (filters.search) {
    where.OR = [
      { caseNumber: { contains: filters.search, mode: 'insensitive' } },
      { complainantName: { contains: filters.search, mode: 'insensitive' } },
      { respondentName: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.dateFrom || filters.dateTo) {
    where.incidentDate = {};
    if (filters.dateFrom) {
      where.incidentDate.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.incidentDate.lte = new Date(filters.dateTo);
    }
  }

  const [blotters, total] = await Promise.all([
    prisma.blotterRecord.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        complainant: {
          select: { id: true, firstName: true, lastName: true },
        },
        respondent: {
          select: { id: true, firstName: true, lastName: true },
        },
        filedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        _count: { select: { hearings: true } },
      },
    }),
    prisma.blotterRecord.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    blotters,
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

export async function getBlotterById(id: string, barangayId: string) {
  const blotter = await prisma.blotterRecord.findFirst({
    where: { id, barangayId },
    include: {
      complainant: {
        select: { id: true, firstName: true, lastName: true, contactNumber: true },
      },
      respondent: {
        select: { id: true, firstName: true, lastName: true, contactNumber: true },
      },
      filedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
      hearings: {
        orderBy: { hearingDate: 'desc' },
      },
    },
  });

  if (!blotter) {
    throw new AppError('Blotter record not found', 404);
  }

  return blotter;
}

export async function updateBlotter(
  id: string,
  data: any,
  barangayId: string
) {
  const existing = await prisma.blotterRecord.findFirst({
    where: { id, barangayId },
  });

  if (!existing) {
    throw new AppError('Blotter record not found', 404);
  }

  const updateData = { ...data };
  if (updateData.incidentDate) {
    updateData.incidentDate = new Date(updateData.incidentDate);
  }

  const blotter = await prisma.blotterRecord.update({
    where: { id },
    data: updateData,
    include: {
      complainant: {
        select: { id: true, firstName: true, lastName: true },
      },
      respondent: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return blotter;
}

export async function addHearing(
  blotterId: string,
  data: { hearingDate: string; notes: string; attendees: string[] },
  barangayId: string
) {
  const blotter = await prisma.blotterRecord.findFirst({
    where: { id: blotterId, barangayId },
  });

  if (!blotter) {
    throw new AppError('Blotter record not found', 404);
  }

  if (['SETTLED', 'ESCALATED'].includes(blotter.status)) {
    throw new AppError(
      `Cannot add hearing to a ${blotter.status} case`,
      400
    );
  }

  const hearing = await prisma.blotterHearing.create({
    data: {
      blotterId,
      hearingDate: new Date(data.hearingDate),
      notes: data.notes,
      attendees: data.attendees,
    },
  });

  // Update blotter status to ONGOING if currently FILED
  if (blotter.status === 'FILED') {
    await prisma.blotterRecord.update({
      where: { id: blotterId },
      data: { status: 'ONGOING', hearingDate: new Date(data.hearingDate) },
    });
  }

  return hearing;
}

export async function updateBlotterStatus(
  id: string,
  status: BlotterStatus,
  resolution: string | undefined,
  barangayId: string
) {
  const blotter = await prisma.blotterRecord.findFirst({
    where: { id, barangayId },
  });

  if (!blotter) {
    throw new AppError('Blotter record not found', 404);
  }

  const validTransitions: Record<BlotterStatus, BlotterStatus[]> = {
    FILED: ['ONGOING', 'ESCALATED'],
    ONGOING: ['MEDIATED', 'SETTLED', 'ESCALATED'],
    MEDIATED: ['SETTLED', 'ONGOING', 'ESCALATED'],
    SETTLED: [],
    ESCALATED: [],
  };

  if (!validTransitions[blotter.status]?.includes(status)) {
    throw new AppError(
      `Cannot transition from ${blotter.status} to ${status}`,
      400
    );
  }

  if (['SETTLED', 'MEDIATED'].includes(status) && !resolution) {
    throw new AppError('Resolution is required for settled or mediated cases', 400);
  }

  const updated = await prisma.blotterRecord.update({
    where: { id },
    data: {
      status,
      resolution: resolution || blotter.resolution,
    },
  });

  return updated;
}

export async function generateReport(barangayId: string) {
  const [blotters, statusStats, typeStats] = await Promise.all([
    prisma.blotterRecord.findMany({
      where: { barangayId },
      orderBy: { createdAt: 'desc' },
      include: {
        complainant: {
          select: { firstName: true, lastName: true },
        },
        respondent: {
          select: { firstName: true, lastName: true },
        },
        hearings: true,
      },
    }),
    prisma.blotterRecord.groupBy({
      by: ['status'],
      where: { barangayId },
      _count: { status: true },
    }),
    prisma.blotterRecord.groupBy({
      by: ['incidentType'],
      where: { barangayId },
      _count: { incidentType: true },
    }),
  ]);

  return {
    records: blotters,
    summary: {
      byStatus: statusStats.reduce(
        (acc, s) => ({ ...acc, [s.status]: s._count.status }),
        {}
      ),
      byType: typeStats.reduce(
        (acc, t) => ({ ...acc, [t.incidentType]: t._count.incidentType }),
        {}
      ),
      total: blotters.length,
    },
  };
}

export async function getBlotterStats(barangayId: string) {
  const currentYear = new Date().getFullYear();
  const startOfYear = new Date(currentYear, 0, 1);

  const [total, statusStats, typeStats, monthlyStats] = await Promise.all([
    prisma.blotterRecord.count({ where: { barangayId } }),
    prisma.blotterRecord.groupBy({
      by: ['status'],
      where: { barangayId },
      _count: { status: true },
    }),
    prisma.blotterRecord.groupBy({
      by: ['incidentType'],
      where: { barangayId },
      _count: { incidentType: true },
    }),
    prisma.blotterRecord.findMany({
      where: {
        barangayId,
        createdAt: { gte: startOfYear },
      },
      select: { createdAt: true },
    }),
  ]);

  // Group by month
  const monthly: Record<number, number> = {};
  for (const record of monthlyStats) {
    const month = record.createdAt.getMonth() + 1;
    monthly[month] = (monthly[month] || 0) + 1;
  }

  return {
    total,
    byStatus: statusStats.reduce(
      (acc, s) => ({ ...acc, [s.status]: s._count.status }),
      {}
    ),
    byType: typeStats.reduce(
      (acc, t) => ({ ...acc, [t.incidentType]: t._count.incidentType }),
      {}
    ),
    monthly,
  };
}
