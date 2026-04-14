import prisma from '../config/prisma';

export async function getDashboardStats(barangayId: string) {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const [
    totalResidents,
    totalHouseholds,
    pendingDocuments,
    activeBlotters,
    monthlyRevenue,
    yearlyRevenue,
    recentRegistrations,
    documentsByStatus,
    blottersByStatus,
  ] = await Promise.all([
    prisma.resident.count({
      where: { barangayId, isArchived: false },
    }),
    prisma.household.count({
      where: { barangayId },
    }),
    prisma.documentRequest.count({
      where: {
        barangayId,
        status: { in: ['PENDING', 'PROCESSING'] },
      },
    }),
    prisma.blotterRecord.count({
      where: {
        barangayId,
        status: { in: ['FILED', 'ONGOING'] },
      },
    }),
    prisma.officialReceipt.aggregate({
      where: {
        barangayId,
        createdAt: { gte: startOfMonth },
        voidedAt: null,
      },
      _sum: { amount: true },
    }),
    prisma.officialReceipt.aggregate({
      where: {
        barangayId,
        createdAt: { gte: startOfYear },
        voidedAt: null,
      },
      _sum: { amount: true },
    }),
    prisma.resident.count({
      where: {
        barangayId,
        isArchived: false,
        createdAt: { gte: startOfMonth },
      },
    }),
    prisma.documentRequest.groupBy({
      by: ['status'],
      where: { barangayId },
      _count: { status: true },
    }),
    prisma.blotterRecord.groupBy({
      by: ['status'],
      where: { barangayId },
      _count: { status: true },
    }),
  ]);

  return {
    population: {
      total: totalResidents,
      households: totalHouseholds,
      newThisMonth: recentRegistrations,
    },
    documents: {
      pending: pendingDocuments,
      byStatus: documentsByStatus.reduce(
        (acc, s) => ({ ...acc, [s.status]: s._count.status }),
        {}
      ),
    },
    blotter: {
      active: activeBlotters,
      byStatus: blottersByStatus.reduce(
        (acc, s) => ({ ...acc, [s.status]: s._count.status }),
        {}
      ),
    },
    revenue: {
      monthly: Number(monthlyRevenue._sum.amount || 0),
      yearly: Number(yearlyRevenue._sum.amount || 0),
    },
  };
}

export async function getRecentActivity(barangayId: string) {
  const [recentDocuments, recentBlotters, recentReceipts, recentResidents] =
    await Promise.all([
      prisma.documentRequest.findMany({
        where: { barangayId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          controlNumber: true,
          documentType: true,
          status: true,
          createdAt: true,
          resident: {
            select: { firstName: true, lastName: true },
          },
        },
      }),
      prisma.blotterRecord.findMany({
        where: { barangayId },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          caseNumber: true,
          incidentType: true,
          status: true,
          createdAt: true,
          complainantName: true,
        },
      }),
      prisma.officialReceipt.findMany({
        where: { barangayId, voidedAt: null },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          orNumber: true,
          payerName: true,
          amount: true,
          createdAt: true,
        },
      }),
      prisma.resident.findMany({
        where: { barangayId, isArchived: false },
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: {
          id: true,
          firstName: true,
          lastName: true,
          createdAt: true,
        },
      }),
    ]);

  // Combine and sort all activities by date
  const activities: Array<{
    type: string;
    id: string;
    description: string;
    createdAt: Date;
  }> = [];

  for (const doc of recentDocuments) {
    activities.push({
      type: 'DOCUMENT',
      id: doc.id,
      description: `${doc.documentType} request (${doc.controlNumber}) - ${doc.resident.firstName} ${doc.resident.lastName} [${doc.status}]`,
      createdAt: doc.createdAt,
    });
  }

  for (const blotter of recentBlotters) {
    activities.push({
      type: 'BLOTTER',
      id: blotter.id,
      description: `${blotter.incidentType} case (${blotter.caseNumber}) filed by ${blotter.complainantName} [${blotter.status}]`,
      createdAt: blotter.createdAt,
    });
  }

  for (const receipt of recentReceipts) {
    activities.push({
      type: 'RECEIPT',
      id: receipt.id,
      description: `OR ${receipt.orNumber} - ${receipt.payerName} - PHP ${Number(receipt.amount).toFixed(2)}`,
      createdAt: receipt.createdAt,
    });
  }

  for (const resident of recentResidents) {
    activities.push({
      type: 'RESIDENT',
      id: resident.id,
      description: `New resident registered: ${resident.firstName} ${resident.lastName}`,
      createdAt: resident.createdAt,
    });
  }

  activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());

  return activities.slice(0, 20);
}
