import { PrismaClient } from '@prisma/client';

export async function generateCaseNumber(
  barangayId: string,
  prisma: PrismaClient
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `BLT-${year}-`;

  const lastRecord = await prisma.blotterRecord.findFirst({
    where: {
      barangayId,
      caseNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      caseNumber: 'desc',
    },
    select: {
      caseNumber: true,
    },
  });

  let nextNumber = 1;

  if (lastRecord) {
    const lastSequence = lastRecord.caseNumber.replace(prefix, '');
    nextNumber = parseInt(lastSequence, 10) + 1;
  }

  const paddedNumber = nextNumber.toString().padStart(6, '0');
  return `${prefix}${paddedNumber}`;
}
