import { Prisma, PaymentMethod, DocumentType } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { generateORNumber } from '../utils/or-number.utils';
import { PaginationMeta } from '../utils/response.utils';

interface ORFilters {
  search?: string;
  dateFrom?: string;
  dateTo?: string;
  paymentMethod?: string;
  includeVoided?: boolean;
}

export async function createOR(
  data: {
    payerId?: string;
    payerName: string;
    purpose: string;
    amount: number;
    paymentMethod: string;
  },
  userId: string,
  barangayId: string
) {
  const orNumber = await generateORNumber(barangayId, prisma);

  const receipt = await prisma.officialReceipt.create({
    data: {
      orNumber,
      payerId: data.payerId || null,
      payerName: data.payerName,
      purpose: data.purpose,
      amount: data.amount,
      paymentMethod: data.paymentMethod as PaymentMethod,
      issuedById: userId,
      barangayId,
    },
    include: {
      payer: {
        select: { id: true, firstName: true, lastName: true },
      },
      issuedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return receipt;
}

export async function getORs(
  barangayId: string,
  filters: ORFilters,
  page: number,
  limit: number
): Promise<{ receipts: any[]; meta: PaginationMeta }> {
  const skip = (page - 1) * limit;

  const where: Prisma.OfficialReceiptWhereInput = { barangayId };

  if (!filters.includeVoided) {
    where.voidedAt = null;
  }

  if (filters.search) {
    where.OR = [
      { orNumber: { contains: filters.search, mode: 'insensitive' } },
      { payerName: { contains: filters.search, mode: 'insensitive' } },
      { purpose: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.paymentMethod) {
    where.paymentMethod = filters.paymentMethod as PaymentMethod;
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

  const [receipts, total] = await Promise.all([
    prisma.officialReceipt.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        payer: {
          select: { id: true, firstName: true, lastName: true },
        },
        issuedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
        voidedBy: {
          select: { id: true, firstName: true, lastName: true },
        },
      },
    }),
    prisma.officialReceipt.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    receipts,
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

export async function voidOR(
  id: string,
  reason: string,
  userId: string,
  barangayId: string
) {
  const receipt = await prisma.officialReceipt.findFirst({
    where: { id, barangayId },
  });

  if (!receipt) {
    throw new AppError('Official receipt not found', 404);
  }

  if (receipt.voidedAt) {
    throw new AppError('This receipt has already been voided', 400);
  }

  const voided = await prisma.officialReceipt.update({
    where: { id },
    data: {
      voidedAt: new Date(),
      voidReason: reason,
      voidedById: userId,
    },
    include: {
      issuedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
      voidedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  return voided;
}

export async function getDailyCollection(
  barangayId: string,
  date?: string
) {
  const targetDate = date ? new Date(date) : new Date();
  const startOfDay = new Date(targetDate);
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  const receipts = await prisma.officialReceipt.findMany({
    where: {
      barangayId,
      createdAt: {
        gte: startOfDay,
        lte: endOfDay,
      },
      voidedAt: null,
    },
    orderBy: { createdAt: 'asc' },
    include: {
      payer: {
        select: { id: true, firstName: true, lastName: true },
      },
      issuedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  const totalCollection = receipts.reduce(
    (sum, r) => sum + Number(r.amount),
    0
  );

  const byPaymentMethod = receipts.reduce(
    (acc: Record<string, number>, r) => {
      acc[r.paymentMethod] = (acc[r.paymentMethod] || 0) + Number(r.amount);
      return acc;
    },
    {}
  );

  return {
    date: targetDate.toISOString().split('T')[0],
    receipts,
    totalCollection,
    totalReceipts: receipts.length,
    byPaymentMethod,
  };
}

export async function getCollectionReport(
  barangayId: string,
  dateFrom: string,
  dateTo: string
) {
  const start = new Date(dateFrom);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateTo);
  end.setHours(23, 59, 59, 999);

  const receipts = await prisma.officialReceipt.findMany({
    where: {
      barangayId,
      createdAt: { gte: start, lte: end },
      voidedAt: null,
    },
    orderBy: { createdAt: 'asc' },
    include: {
      payer: {
        select: { id: true, firstName: true, lastName: true },
      },
      issuedBy: {
        select: { id: true, firstName: true, lastName: true },
      },
    },
  });

  const voidedReceipts = await prisma.officialReceipt.count({
    where: {
      barangayId,
      createdAt: { gte: start, lte: end },
      voidedAt: { not: null },
    },
  });

  const totalCollection = receipts.reduce(
    (sum, r) => sum + Number(r.amount),
    0
  );

  const byPaymentMethod = receipts.reduce(
    (acc: Record<string, number>, r) => {
      acc[r.paymentMethod] = (acc[r.paymentMethod] || 0) + Number(r.amount);
      return acc;
    },
    {}
  );

  const byPurpose = receipts.reduce(
    (acc: Record<string, { count: number; total: number }>, r) => {
      if (!acc[r.purpose]) {
        acc[r.purpose] = { count: 0, total: 0 };
      }
      acc[r.purpose].count++;
      acc[r.purpose].total += Number(r.amount);
      return acc;
    },
    {}
  );

  return {
    period: { from: dateFrom, to: dateTo },
    receipts,
    totalCollection,
    totalReceipts: receipts.length,
    voidedReceipts,
    byPaymentMethod,
    byPurpose,
  };
}

export async function getFeeConfig(barangayId: string) {
  const configs = await prisma.feeConfiguration.findMany({
    where: { barangayId },
    orderBy: { documentType: 'asc' },
  });

  return configs;
}

export async function updateFeeConfig(
  barangayId: string,
  documentType: DocumentType,
  amount: number
) {
  const config = await prisma.feeConfiguration.upsert({
    where: {
      barangayId_documentType: {
        barangayId,
        documentType,
      },
    },
    create: {
      barangayId,
      documentType,
      amount,
    },
    update: {
      amount,
    },
  });

  return config;
}
