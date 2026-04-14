import { PrismaClient, DocumentType } from '@prisma/client';

const DOCUMENT_TYPE_PREFIX: Record<DocumentType, string> = {
  CLEARANCE: 'CLR',
  RESIDENCY: 'RES',
  INDIGENCY: 'IND',
  GOOD_MORAL: 'GMC',
  BUSINESS_PERMIT_ENDORSEMENT: 'BPE',
  COHABITATION: 'COH',
  GUARDIANSHIP: 'GRD',
};

export async function generateControlNumber(
  documentType: DocumentType,
  barangayId: string,
  prisma: PrismaClient
): Promise<string> {
  const year = new Date().getFullYear();
  const typePrefix = DOCUMENT_TYPE_PREFIX[documentType];
  const prefix = `${typePrefix}-${year}-`;

  const lastRequest = await prisma.documentRequest.findFirst({
    where: {
      barangayId,
      controlNumber: {
        startsWith: prefix,
      },
    },
    orderBy: {
      controlNumber: 'desc',
    },
    select: {
      controlNumber: true,
    },
  });

  let nextNumber = 1;

  if (lastRequest) {
    const lastSequence = lastRequest.controlNumber.replace(prefix, '');
    nextNumber = parseInt(lastSequence, 10) + 1;
  }

  const paddedNumber = nextNumber.toString().padStart(4, '0');
  return `${prefix}${paddedNumber}`;
}
