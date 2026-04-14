import prisma from '../config/prisma';

export async function populationReport(barangayId: string) {
  const [
    residents,
    genderBreakdown,
    civilStatusBreakdown,
    voterBreakdown,
    households,
  ] = await Promise.all([
    prisma.resident.findMany({
      where: { barangayId, isArchived: false },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        middleName: true,
        birthDate: true,
        gender: true,
        civilStatus: true,
        voterStatus: true,
        citizenship: true,
        occupation: true,
        household: {
          select: {
            houseNumber: true,
            street: true,
            purok: true,
          },
        },
      },
      orderBy: { lastName: 'asc' },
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
    prisma.household.count({ where: { barangayId } }),
  ]);

  const now = new Date();
  const ageGroups: Record<string, number> = {
    '0-5': 0, '6-12': 0, '13-17': 0, '18-25': 0,
    '26-35': 0, '36-45': 0, '46-59': 0, '60+': 0,
  };

  for (const r of residents) {
    const age = Math.floor(
      (now.getTime() - r.birthDate.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
    );
    if (age <= 5) ageGroups['0-5']++;
    else if (age <= 12) ageGroups['6-12']++;
    else if (age <= 17) ageGroups['13-17']++;
    else if (age <= 25) ageGroups['18-25']++;
    else if (age <= 35) ageGroups['26-35']++;
    else if (age <= 45) ageGroups['36-45']++;
    else if (age <= 59) ageGroups['46-59']++;
    else ageGroups['60+']++;
  }

  return {
    generatedAt: new Date().toISOString(),
    totalPopulation: residents.length,
    totalHouseholds: households,
    residents,
    summary: {
      gender: genderBreakdown.reduce(
        (acc, g) => ({ ...acc, [g.gender]: g._count.gender }), {}
      ),
      civilStatus: civilStatusBreakdown.reduce(
        (acc, c) => ({ ...acc, [c.civilStatus]: c._count.civilStatus }), {}
      ),
      voterStatus: voterBreakdown.reduce(
        (acc, v) => ({ ...acc, [v.voterStatus]: v._count.voterStatus }), {}
      ),
      ageGroups,
    },
  };
}

export async function documentReport(
  barangayId: string,
  dateFrom?: string,
  dateTo?: string
) {
  const where: any = { barangayId };

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  const [requests, byType, byStatus, totalRevenue] = await Promise.all([
    prisma.documentRequest.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        resident: {
          select: { firstName: true, lastName: true },
        },
      },
    }),
    prisma.documentRequest.groupBy({
      by: ['documentType'],
      where,
      _count: { documentType: true },
    }),
    prisma.documentRequest.groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    }),
    prisma.documentRequest.aggregate({
      where: { ...where, status: 'RELEASED' },
      _sum: { amountPaid: true },
    }),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    period: { from: dateFrom || 'all', to: dateTo || 'all' },
    totalRequests: requests.length,
    totalRevenue: Number(totalRevenue._sum.amountPaid || 0),
    requests,
    summary: {
      byType: byType.reduce(
        (acc, t) => ({ ...acc, [t.documentType]: t._count.documentType }), {}
      ),
      byStatus: byStatus.reduce(
        (acc, s) => ({ ...acc, [s.status]: s._count.status }), {}
      ),
    },
  };
}

export async function blotterReport(
  barangayId: string,
  dateFrom?: string,
  dateTo?: string
) {
  const where: any = { barangayId };

  if (dateFrom || dateTo) {
    where.createdAt = {};
    if (dateFrom) where.createdAt.gte = new Date(dateFrom);
    if (dateTo) where.createdAt.lte = new Date(dateTo);
  }

  const [records, byType, byStatus] = await Promise.all([
    prisma.blotterRecord.findMany({
      where,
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
      by: ['incidentType'],
      where,
      _count: { incidentType: true },
    }),
    prisma.blotterRecord.groupBy({
      by: ['status'],
      where,
      _count: { status: true },
    }),
  ]);

  return {
    generatedAt: new Date().toISOString(),
    period: { from: dateFrom || 'all', to: dateTo || 'all' },
    totalCases: records.length,
    records,
    summary: {
      byType: byType.reduce(
        (acc, t) => ({ ...acc, [t.incidentType]: t._count.incidentType }), {}
      ),
      byStatus: byStatus.reduce(
        (acc, s) => ({ ...acc, [s.status]: s._count.status }), {}
      ),
    },
  };
}

export async function collectionReport(
  barangayId: string,
  dateFrom: string,
  dateTo: string
) {
  const start = new Date(dateFrom);
  start.setHours(0, 0, 0, 0);
  const end = new Date(dateTo);
  end.setHours(23, 59, 59, 999);

  const [receipts, totalAmount, byPaymentMethod, voidedCount] =
    await Promise.all([
      prisma.officialReceipt.findMany({
        where: {
          barangayId,
          createdAt: { gte: start, lte: end },
          voidedAt: null,
        },
        orderBy: { createdAt: 'asc' },
        include: {
          issuedBy: {
            select: { firstName: true, lastName: true },
          },
        },
      }),
      prisma.officialReceipt.aggregate({
        where: {
          barangayId,
          createdAt: { gte: start, lte: end },
          voidedAt: null,
        },
        _sum: { amount: true },
      }),
      prisma.officialReceipt.groupBy({
        by: ['paymentMethod'],
        where: {
          barangayId,
          createdAt: { gte: start, lte: end },
          voidedAt: null,
        },
        _sum: { amount: true },
        _count: { paymentMethod: true },
      }),
      prisma.officialReceipt.count({
        where: {
          barangayId,
          createdAt: { gte: start, lte: end },
          voidedAt: { not: null },
        },
      }),
    ]);

  return {
    generatedAt: new Date().toISOString(),
    period: { from: dateFrom, to: dateTo },
    totalCollection: Number(totalAmount._sum.amount || 0),
    totalReceipts: receipts.length,
    voidedReceipts: voidedCount,
    receipts,
    summary: {
      byPaymentMethod: byPaymentMethod.map((p) => ({
        method: p.paymentMethod,
        count: p._count.paymentMethod,
        total: Number(p._sum.amount || 0),
      })),
    },
  };
}

export async function annualReport(barangayId: string, year?: number) {
  const targetYear = year || new Date().getFullYear();
  const startOfYear = new Date(targetYear, 0, 1);
  const endOfYear = new Date(targetYear, 11, 31, 23, 59, 59, 999);

  const [
    populationData,
    documentData,
    blotterData,
    revenueData,
    officials,
  ] = await Promise.all([
    prisma.resident.count({
      where: { barangayId, isArchived: false },
    }),
    prisma.documentRequest.groupBy({
      by: ['documentType'],
      where: {
        barangayId,
        createdAt: { gte: startOfYear, lte: endOfYear },
      },
      _count: { documentType: true },
    }),
    prisma.blotterRecord.groupBy({
      by: ['incidentType'],
      where: {
        barangayId,
        createdAt: { gte: startOfYear, lte: endOfYear },
      },
      _count: { incidentType: true },
    }),
    prisma.officialReceipt.aggregate({
      where: {
        barangayId,
        createdAt: { gte: startOfYear, lte: endOfYear },
        voidedAt: null,
      },
      _sum: { amount: true },
      _count: true,
    }),
    prisma.barangayOfficial.findMany({
      where: { barangayId, isActive: true },
      select: { fullName: true, position: true },
    }),
  ]);

  // Monthly revenue breakdown
  const monthlyReceipts = await prisma.officialReceipt.findMany({
    where: {
      barangayId,
      createdAt: { gte: startOfYear, lte: endOfYear },
      voidedAt: null,
    },
    select: { amount: true, createdAt: true },
  });

  const monthlyRevenue: Record<number, number> = {};
  for (let i = 1; i <= 12; i++) monthlyRevenue[i] = 0;
  for (const r of monthlyReceipts) {
    const month = r.createdAt.getMonth() + 1;
    monthlyRevenue[month] += Number(r.amount);
  }

  return {
    generatedAt: new Date().toISOString(),
    year: targetYear,
    population: populationData,
    documents: {
      byType: documentData.reduce(
        (acc, d) => ({ ...acc, [d.documentType]: d._count.documentType }), {}
      ),
      total: documentData.reduce((sum, d) => sum + d._count.documentType, 0),
    },
    blotter: {
      byType: blotterData.reduce(
        (acc, b) => ({ ...acc, [b.incidentType]: b._count.incidentType }), {}
      ),
      total: blotterData.reduce((sum, b) => sum + b._count.incidentType, 0),
    },
    revenue: {
      total: Number(revenueData._sum.amount || 0),
      totalReceipts: revenueData._count,
      monthly: monthlyRevenue,
    },
    officials,
  };
}
