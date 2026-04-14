import { Prisma, SubscriptionPlan, SubscriptionStatus } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { hashPassword } from '../utils/password.utils';

export async function getTenants(page: number = 1, limit: number = 20) {
  const skip = (page - 1) * limit;

  const [tenants, total] = await Promise.all([
    prisma.barangay.findMany({
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        _count: {
          select: {
            users: true,
            residents: true,
            documentRequests: true,
            blotterRecords: true,
          },
        },
      },
    }),
    prisma.barangay.count(),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    tenants,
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

export async function getTenant(id: string) {
  const tenant = await prisma.barangay.findUnique({
    where: { id },
    include: {
      users: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          isActive: true,
          lastLoginAt: true,
          createdAt: true,
        },
      },
      officials: {
        where: { isActive: true },
        select: {
          id: true,
          fullName: true,
          position: true,
        },
      },
      _count: {
        select: {
          residents: true,
          documentRequests: true,
          blotterRecords: true,
          officialReceipts: true,
          households: true,
        },
      },
    },
  });

  if (!tenant) {
    throw new AppError('Tenant not found', 404);
  }

  return tenant;
}

export async function createTenant(data: {
  name: string;
  municipality: string;
  province: string;
  region: string;
  address: string;
  contactNumber: string;
  email: string;
  adminEmail: string;
  adminPassword: string;
  adminFirstName: string;
  adminLastName: string;
  subscriptionPlan?: string;
}) {
  // Generate unique barangay code
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let barangayCode = '';
  for (let i = 0; i < 8; i++) {
    barangayCode += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  const existingUser = await prisma.user.findFirst({
    where: { email: data.adminEmail },
  });

  if (existingUser) {
    throw new AppError('Admin email is already in use', 409);
  }

  const passwordHash = await hashPassword(data.adminPassword);

  const result = await prisma.$transaction(async (tx) => {
    const barangay = await tx.barangay.create({
      data: {
        name: data.name,
        municipality: data.municipality,
        province: data.province,
        region: data.region,
        address: data.address,
        contactNumber: data.contactNumber,
        email: data.email,
        barangayCode,
        subscriptionPlan: (data.subscriptionPlan as SubscriptionPlan) || 'BASIC',
        subscriptionStartDate: new Date(),
      },
    });

    const admin = await tx.user.create({
      data: {
        email: data.adminEmail,
        passwordHash,
        firstName: data.adminFirstName,
        lastName: data.adminLastName,
        role: 'ADMIN',
        barangayId: barangay.id,
      },
    });

    return { barangay, admin };
  });

  return {
    barangay: result.barangay,
    admin: {
      id: result.admin.id,
      email: result.admin.email,
      firstName: result.admin.firstName,
      lastName: result.admin.lastName,
      role: result.admin.role,
    },
  };
}

export async function updateTenant(
  id: string,
  data: Partial<{
    name: string;
    municipality: string;
    province: string;
    region: string;
    address: string;
    contactNumber: string;
    email: string;
    subscriptionPlan: string;
    subscriptionStatus: string;
  }>
) {
  const existing = await prisma.barangay.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Tenant not found', 404);
  }

  const tenant = await prisma.barangay.update({
    where: { id },
    data: data as any,
  });

  return tenant;
}

export async function suspendTenant(id: string) {
  const existing = await prisma.barangay.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Tenant not found', 404);
  }

  if (existing.subscriptionStatus === 'SUSPENDED') {
    throw new AppError('Tenant is already suspended', 400);
  }

  const tenant = await prisma.barangay.update({
    where: { id },
    data: { subscriptionStatus: 'SUSPENDED' },
  });

  return tenant;
}

export async function activateTenant(id: string) {
  const existing = await prisma.barangay.findUnique({ where: { id } });

  if (!existing) {
    throw new AppError('Tenant not found', 404);
  }

  if (existing.subscriptionStatus === 'ACTIVE') {
    throw new AppError('Tenant is already active', 400);
  }

  const tenant = await prisma.barangay.update({
    where: { id },
    data: { subscriptionStatus: 'ACTIVE' },
  });

  return tenant;
}

export async function getPlatformStats() {
  const [
    totalTenants,
    activeTenants,
    suspendedTenants,
    totalUsers,
    totalResidents,
    totalDocuments,
    totalBlotters,
    totalRevenue,
    subscriptionBreakdown,
  ] = await Promise.all([
    prisma.barangay.count(),
    prisma.barangay.count({
      where: { subscriptionStatus: 'ACTIVE' },
    }),
    prisma.barangay.count({
      where: { subscriptionStatus: 'SUSPENDED' },
    }),
    prisma.user.count(),
    prisma.resident.count({ where: { isArchived: false } }),
    prisma.documentRequest.count(),
    prisma.blotterRecord.count(),
    prisma.officialReceipt.aggregate({
      where: { voidedAt: null },
      _sum: { amount: true },
    }),
    prisma.barangay.groupBy({
      by: ['subscriptionPlan'],
      _count: { subscriptionPlan: true },
    }),
  ]);

  return {
    tenants: {
      total: totalTenants,
      active: activeTenants,
      suspended: suspendedTenants,
    },
    users: totalUsers,
    residents: totalResidents,
    documents: totalDocuments,
    blotters: totalBlotters,
    totalRevenue: Number(totalRevenue._sum.amount || 0),
    subscriptionBreakdown: subscriptionBreakdown.reduce(
      (acc, s) => ({
        ...acc,
        [s.subscriptionPlan]: s._count.subscriptionPlan,
      }),
      {}
    ),
  };
}
