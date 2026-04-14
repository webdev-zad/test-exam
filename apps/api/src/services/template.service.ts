import { DocumentType } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

const TEMPLATE_DIR = path.join(__dirname, '..', 'templates');

const DOCUMENT_TYPE_TO_FILE: Record<DocumentType, string> = {
  CLEARANCE: 'clearance.html',
  RESIDENCY: 'residency.html',
  INDIGENCY: 'indigency.html',
  GOOD_MORAL: 'good-moral.html',
  BUSINESS_PERMIT_ENDORSEMENT: 'business-endorsement.html',
  COHABITATION: 'clearance.html', // fallback
  GUARDIANSHIP: 'clearance.html', // fallback
};

export async function getTemplate(
  barangayId: string,
  docType: DocumentType
): Promise<string> {
  // Try to get custom template from database
  const customTemplate = await prisma.documentTemplate.findFirst({
    where: {
      barangayId,
      documentType: docType,
      isActive: true,
    },
  });

  if (customTemplate) {
    return customTemplate.htmlTemplate;
  }

  // Fall back to default template
  return getDefaultTemplate(docType);
}

export async function updateTemplate(
  barangayId: string,
  docType: DocumentType,
  htmlTemplate: string
): Promise<any> {
  const template = await prisma.documentTemplate.upsert({
    where: {
      barangayId_documentType: {
        barangayId,
        documentType: docType,
      },
    },
    create: {
      barangayId,
      documentType: docType,
      htmlTemplate,
    },
    update: {
      htmlTemplate,
      isActive: true,
    },
  });

  return template;
}

export function getDefaultTemplate(docType: DocumentType): string {
  const fileName = DOCUMENT_TYPE_TO_FILE[docType];
  const filePath = path.join(TEMPLATE_DIR, fileName);

  try {
    return fs.readFileSync(filePath, 'utf-8');
  } catch {
    throw new AppError(
      `Default template not found for document type: ${docType}`,
      404
    );
  }
}
