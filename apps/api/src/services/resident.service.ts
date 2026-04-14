import { Prisma } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { PaginationMeta } from '../utils/response.utils';

interface ResidentFilters {
  search?: string;
  purok?: string;
  gender?: string;
  civilStatus?: string;
  voterStatus?: string;
  isArchived?: boolean;
}

export async function getResidents(
  barangayId: string,
  filters: ResidentFilters,
  page: number,
  limit: number
): Promise<{ residents: any[]; meta: PaginationMeta }> {
  const skip = (page - 1) * limit;

  const where: Prisma.ResidentWhereInput = {
    barangayId,
    isArchived: filters.isArchived ?? false,
  };

  if (filters.search) {
    where.OR = [
      { firstName: { contains: filters.search, mode: 'insensitive' } },
      { lastName: { contains: filters.search, mode: 'insensitive' } },
      { middleName: { contains: filters.search, mode: 'insensitive' } },
    ];
  }

  if (filters.purok) {
    where.household = {
      purok: filters.purok,
    };
  }

  if (filters.gender) {
    where.gender = filters.gender as any;
  }

  if (filters.civilStatus) {
    where.civilStatus = filters.civilStatus as any;
  }

  if (filters.voterStatus) {
    where.voterStatus = filters.voterStatus as any;
  }

  const [residents, total] = await Promise.all([
    prisma.resident.findMany({
      where,
      skip,
      take: limit,
      orderBy: { lastName: 'asc' },
      include: {
        household: {
          select: {
            id: true,
            houseNumber: true,
            street: true,
            purok: true,
          },
        },
      },
    }),
    prisma.resident.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    residents,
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

export async function getResidentById(id: string, barangayId: string) {
  const resident = await prisma.resident.findFirst({
    where: { id, barangayId },
    include: {
      household: {
        select: {
          id: true,
          houseNumber: true,
          street: true,
          purok: true,
          headResident: {
            select: { id: true, firstName: true, lastName: true },
          },
        },
      },
      documentRequests: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          controlNumber: true,
          documentType: true,
          status: true,
          requestDate: true,
        },
      },
    },
  });

  if (!resident) {
    throw new AppError('Resident not found', 404);
  }

  return resident;
}

export async function createResident(data: any, barangayId: string) {
  const resident = await prisma.resident.create({
    data: {
      ...data,
      birthDate: new Date(data.birthDate),
      barangayId,
    },
    include: {
      household: {
        select: {
          id: true,
          houseNumber: true,
          street: true,
          purok: true,
        },
      },
    },
  });

  return resident;
}

export async function updateResident(
  id: string,
  data: any,
  barangayId: string
) {
  const existing = await prisma.resident.findFirst({
    where: { id, barangayId },
  });

  if (!existing) {
    throw new AppError('Resident not found', 404);
  }

  const updateData = { ...data };
  if (updateData.birthDate) {
    updateData.birthDate = new Date(updateData.birthDate);
  }

  const resident = await prisma.resident.update({
    where: { id },
    data: updateData,
    include: {
      household: {
        select: {
          id: true,
          houseNumber: true,
          street: true,
          purok: true,
        },
      },
    },
  });

  return resident;
}

export async function archiveResident(id: string, barangayId: string) {
  const resident = await prisma.resident.findFirst({
    where: { id, barangayId },
  });

  if (!resident) {
    throw new AppError('Resident not found', 404);
  }

  // Check for active document requests
  const activeRequests = await prisma.documentRequest.count({
    where: {
      residentId: id,
      barangayId,
      status: { in: ['PENDING', 'PROCESSING', 'READY'] },
    },
  });

  if (activeRequests > 0) {
    throw new AppError(
      'Cannot archive resident with active document requests',
      400
    );
  }

  const updated = await prisma.resident.update({
    where: { id },
    data: { isArchived: true },
  });

  return updated;
}

export async function getResidentStats(barangayId: string) {
  const [
    totalPopulation,
    genderStats,
    civilStatusStats,
    voterStats,
    residents,
  ] = await Promise.all([
    prisma.resident.count({
      where: { barangayId, isArchived: false },
    }),
    prisma.resident.groupBy({
      by: ['gender'],
      where: { barangayId, isArchived: false },
      _count: { gender: true },
    }),
    prisma.resident.groupBy({
      by: ['civilStatus'],
      where: { barangayId, isArchived: false },
      _count: { civilStatus: true },
    }),
    prisma.resident.groupBy({
      by: ['voterStatus'],
      where: { barangayId, isArchived: false },
      _count: { voterStatus: true },
    }),
    prisma.resident.findMany({
      where: { barangayId, isArchived: false },
      select: { birthDate: true },
    }),
  ]);

  // Calculate age groups
  const now = new Date();
  const ageGroups = {
    '0-17': 0,
    '18-30': 0,
    '31-45': 0,
    '46-60': 0,
    '60+': 0,
  };

  for (const resident of residents) {
    const age = Math.floor(
      (now.getTime() - resident.birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );
    if (age <= 17) ageGroups['0-17']++;
    else if (age <= 30) ageGroups['18-30']++;
    else if (age <= 45) ageGroups['31-45']++;
    else if (age <= 60) ageGroups['46-60']++;
    else ageGroups['60+']++;
  }

  // Purok population
  const purokStats = await prisma.household.groupBy({
    by: ['purok'],
    where: { barangayId },
    _count: { purok: true },
  });

  return {
    totalPopulation,
    gender: genderStats.reduce(
      (acc, g) => ({ ...acc, [g.gender]: g._count.gender }),
      {}
    ),
    civilStatus: civilStatusStats.reduce(
      (acc, c) => ({ ...acc, [c.civilStatus]: c._count.civilStatus }),
      {}
    ),
    voterStatus: voterStats.reduce(
      (acc, v) => ({ ...acc, [v.voterStatus]: v._count.voterStatus }),
      {}
    ),
    ageGroups,
    purokPopulation: purokStats.map((p) => ({
      purok: p.purok,
      count: p._count.purok,
    })),
  };
}
