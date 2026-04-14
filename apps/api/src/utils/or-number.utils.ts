import { PrismaClient } from '@prisma/client';

export async function generateORNumber(
  barangayId: string,
  prisma: PrismaClient
): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `BRGY-${year}-`;

  const lastReceipt = await prisma.officialReceipt.findFirst({
    where: {
      barangayId,
      orNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      orNumber: 'desc',
    },
    select: {
      orNumber: true,
    },
  });

  let nextNumber = 1;

  if (lastReceipt) {
    const lastSequence = lastReceipt.orNumber.replace(prefix, '');
    nextNumber = parseInt(lastSequence, 10) + 1;
  }

  const paddedNumber = nextNumber.toString().padStart(6, '0');
  return `${prefix}${paddedNumber}`;
}
