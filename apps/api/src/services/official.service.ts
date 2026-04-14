import { OfficialPosition } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export async function getOfficials(barangayId: string) {
  const officials = await prisma.barangayOfficial.findMany({
    where: { barangayId },
    orderBy: [{ isActive: 'desc' }, { position: 'asc' }],
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          middleName: true,
          photoUrl: true,
          contactNumber: true,
        },
      },
    },
  });

  return officials;
}

export async function getOfficialById(id: string, barangayId: string) {
  const official = await prisma.barangayOfficial.findFirst({
    where: { id, barangayId },
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          middleName: true,
          suffix: true,
          photoUrl: true,
          contactNumber: true,
          email: true,
          gender: true,
        },
      },
    },
  });

  if (!official) {
    throw new AppError('Official not found', 404);
  }

  return official;
}

export async function createOfficial(data: any, barangayId: string) {
  // Check if position already has an active official (for CAPTAIN position)
  if (data.position === 'CAPTAIN') {
    const existingCaptain = await prisma.barangayOfficial.findFirst({
      where: {
        barangayId,
        position: 'CAPTAIN',
        isActive: true,
      },
    });

    if (existingCaptain) {
      throw new AppError(
        'An active Barangay Captain already exists. Please deactivate the current one first.',
        409
      );
    }
  }

  // If residentId is provided, verify resident belongs to barangay
  if (data.residentId) {
    const resident = await prisma.resident.findFirst({
      where: { id: data.residentId, barangayId },
    });

    if (!resident) {
      throw new AppError('Resident not found in this barangay', 404);
    }

    // Check if resident is already an active official
    const existingOfficial = await prisma.barangayOfficial.findFirst({
      where: { residentId: data.residentId, isActive: true },
    });

    if (existingOfficial) {
      throw new AppError('This resident is already an active official', 409);
    }
  }

  const official = await prisma.barangayOfficial.create({
    data: {
      residentId: data.residentId || null,
      fullName: data.fullName,
      position: data.position as OfficialPosition,
      termStart: new Date(data.termStart),
      termEnd: new Date(data.termEnd),
      committeeAssignment: data.committeeAssignment,
      barangayId,
    },
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
        },
      },
    },
  });

  return official;
}

export async function updateOfficial(
  id: string,
  data: any,
  barangayId: string
) {
  const existing = await prisma.barangayOfficial.findFirst({
    where: { id, barangayId },
  });

  if (!existing) {
    throw new AppError('Official not found', 404);
  }

  const updateData: any = { ...data };
  if (updateData.termStart) {
    updateData.termStart = new Date(updateData.termStart);
  }
  if (updateData.termEnd) {
    updateData.termEnd = new Date(updateData.termEnd);
  }

  const official = await prisma.barangayOfficial.update({
    where: { id },
    data: updateData,
    include: {
      resident: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
        },
      },
    },
  });

  return official;
}

export async function deleteOfficial(id: string, barangayId: string) {
  const existing = await prisma.barangayOfficial.findFirst({
    where: { id, barangayId },
  });

  if (!existing) {
    throw new AppError('Official not found', 404);
  }

  await prisma.barangayOfficial.delete({ where: { id } });

  return { message: 'Official deleted successfully' };
}
