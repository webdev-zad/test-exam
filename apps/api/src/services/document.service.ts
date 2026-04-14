import { Prisma, DocumentType, DocumentStatus } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { generateControlNumber } from '../utils/control-number.utils';
import { PaginationMeta } from '../utils/response.utils';

interface DocumentFilters {
  search?: string;
  status?: string;
  documentType?: string;
  dateFrom?: string;
  dateTo?: string;
}

export async function createRequest(data: any, barangayId: string) {
  // Verify resident belongs to barangay
  const resident = await prisma.resident.findFirst({
    where: { id: data.residentId, barangayId, isArchived: false },
  });

  if (!resident) {
    throw new AppError('Resident not found in this barangay', 404);
  }

  const controlNumber = await generateControlNumber(
    data.documentType as DocumentType,
    barangayId,
    prisma
  );

  const request = await prisma.documentRequest.create({
    data: {
      controlNumber,
      residentId: data.residentId,
      documentType: data.documentType,
      purpose: data.purpose,
      remarks: data.remarks,
      barangayId,
    },
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          middleName: true,
        },
      },
    },
  });

  return request;
}

export async function getRequests(
  barangayId: string,
  filters: DocumentFilters,
  page: number,
  limit: number
): Promise<{ requests: any[]; meta: PaginationMeta }> {
  const skip = (page - 1) * limit;

  const where: Prisma.DocumentRequestWhereInput = { barangayId };

  if (filters.status) {
    where.status = filters.status as DocumentStatus;
  }

  if (filters.documentType) {
    where.documentType = filters.documentType as DocumentType;
  }

  if (filters.search) {
    where.OR = [
      { controlNumber: { contains: filters.search, mode: 'insensitive' } },
      {
        resident: {
          OR: [
            { firstName: { contains: filters.search, mode: 'insensitive' } },
            { lastName: { contains: filters.search, mode: 'insensitive' } },
          ],
        },
      },
    ];
  }

  if (filters.dateFrom || filters.dateTo) {
    where.requestDate = {};
    if (filters.dateFrom) {
      where.requestDate.gte = new Date(filters.dateFrom);
    }
    if (filters.dateTo) {
      where.requestDate.lte = new Date(filters.dateTo);
    }
  }

  const [requests, total] = await Promise.all([
    prisma.documentRequest.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        resident: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            middleName: true,
          },
        },
        processedBy: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    }),
    prisma.documentRequest.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    requests,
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

export async function getRequestById(id: string, barangayId: string) {
  const request = await prisma.documentRequest.findFirst({
    where: { id, barangayId },
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          middleName: true,
          suffix: true,
          birthDate: true,
          birthPlace: true,
          gender: true,
          civilStatus: true,
          citizenship: true,
          contactNumber: true,
          household: {
            select: {
              houseNumber: true,
              street: true,
              purok: true,
            },
          },
        },
      },
      processedBy: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
        },
      },
      barangay: {
        select: {
          id: true,
          name: true,
          municipality: true,
          province: true,
          region: true,
        },
      },
    },
  });

  if (!request) {
    throw new AppError('Document request not found', 404);
  }

  return request;
}

export async function updateStatus(
  id: string,
  status: DocumentStatus,
  userId: string,
  barangayId: string
) {
  const request = await prisma.documentRequest.findFirst({
    where: { id, barangayId },
  });

  if (!request) {
    throw new AppError('Document request not found', 404);
  }

  // Validate status transitions
  const validTransitions: Record<DocumentStatus, DocumentStatus[]> = {
    PENDING: ['PROCESSING', 'CANCELLED'],
    PROCESSING: ['READY', 'CANCELLED'],
    READY: ['RELEASED', 'CANCELLED'],
    RELEASED: [],
    CANCELLED: [],
  };

  if (!validTransitions[request.status]?.includes(status)) {
    throw new AppError(
      `Cannot transition from ${request.status} to ${status}`,
      400
    );
  }

  const updated = await prisma.documentRequest.update({
    where: { id },
    data: {
      status,
      processedById: userId,
    },
    include: {
      resident: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return updated;
}

export async function releaseDocument(
  id: string,
  orNumber: string,
  amountPaid: number,
  paymentMethod: string,
  barangayId: string
) {
  const request = await prisma.documentRequest.findFirst({
    where: { id, barangayId },
  });

  if (!request) {
    throw new AppError('Document request not found', 404);
  }

  if (request.status !== 'READY') {
    throw new AppError('Document must be in READY status to release', 400);
  }

  const updated = await prisma.documentRequest.update({
    where: { id },
    data: {
      status: 'RELEASED',
      orNumber,
      amountPaid,
      releaseDate: new Date(),
    },
    include: {
      resident: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return updated;
}

export async function getDocumentStats(barangayId: string) {
  const [
    totalRequests,
    statusStats,
    typeStats,
    monthlyStats,
  ] = await Promise.all([
    prisma.documentRequest.count({ where: { barangayId } }),
    prisma.documentRequest.groupBy({
      by: ['status'],
      where: { barangayId },
      _count: { status: true },
    }),
    prisma.documentRequest.groupBy({
      by: ['documentType'],
      where: { barangayId },
      _count: { documentType: true },
    }),
    prisma.documentRequest.groupBy({
      by: ['status'],
      where: {
        barangayId,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
      _count: { status: true },
    }),
  ]);

  return {
    totalRequests,
    byStatus: statusStats.reduce(
      (acc, s) => ({ ...acc, [s.status]: s._count.status }),
      {}
    ),
    byType: typeStats.reduce(
      (acc, t) => ({ ...acc, [t.documentType]: t._count.documentType }),
      {}
    ),
    thisMonth: monthlyStats.reduce(
      (acc, m) => ({ ...acc, [m.status]: m._count.status }),
      {}
    ),
  };
}

export async function cancelRequest(
  id: string,
  reason: string,
  barangayId: string
) {
  const request = await prisma.documentRequest.findFirst({
    where: { id, barangayId },
  });

  if (!request) {
    throw new AppError('Document request not found', 404);
  }

  if (request.status === 'RELEASED' || request.status === 'CANCELLED') {
    throw new AppError(`Cannot cancel a ${request.status} request`, 400);
  }

  const updated = await prisma.documentRequest.update({
    where: { id },
    data: {
      status: 'CANCELLED',
      remarks: reason,
    },
    include: {
      resident: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return updated;
}
