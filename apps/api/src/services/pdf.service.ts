import puppeteer from 'puppeteer';
import QRCode from 'qrcode';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';

export async function generateDocument(
  html: string,
  data: Record<string, string>
): Promise<Buffer> {
  // Replace all placeholders in the HTML template
  let processedHtml = html;
  for (const [key, value] of Object.entries(data)) {
    const placeholder = `{{${key}}}`;
    processedHtml = processedHtml.replace(new RegExp(placeholder.replace(/[{}]/g, '\\$&'), 'g'), value || '');
  }

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  });

  try {
    const page = await browser.newPage();
    await page.setContent(processedHtml, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      margin: {
        top: '20mm',
        right: '15mm',
        bottom: '20mm',
        left: '15mm',
      },
      printBackground: true,
    });

    return Buffer.from(pdfBuffer);
  } finally {
    await browser.close();
  }
}

export async function getDocumentData(
  requestId: string,
  db = prisma
): Promise<Record<string, string>> {
  const request = await db.documentRequest.findUnique({
    where: { id: requestId },
    include: {
      resident: {
        include: {
          household: true,
        },
      },
      barangay: true,
    },
  });

  if (!request) {
    throw new AppError('Document request not found', 404);
  }

  // Find the captain
  const captain = await db.barangayOfficial.findFirst({
    where: {
      barangayId: request.barangayId,
      position: 'CAPTAIN',
      isActive: true,
    },
  });

  const resident = request.resident;
  const barangay = request.barangay;

  const fullName = [
    resident.firstName,
    resident.middleName,
    resident.lastName,
    resident.suffix,
  ]
    .filter(Boolean)
    .join(' ');

  const address = resident.household
    ? `${resident.household.houseNumber} ${resident.household.street}, Purok ${resident.household.purok}`
    : 'N/A';

  const now = new Date();
  const dateIssued = now.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return {
    RESIDENT_NAME: fullName,
    FIRST_NAME: resident.firstName,
    LAST_NAME: resident.lastName,
    MIDDLE_NAME: resident.middleName || '',
    SUFFIX: resident.suffix || '',
    ADDRESS: address,
    BIRTH_DATE: resident.birthDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }),
    BIRTH_PLACE: resident.birthPlace,
    GENDER: resident.gender,
    CIVIL_STATUS: resident.civilStatus.replace('_', ' '),
    CITIZENSHIP: resident.citizenship,
    PURPOSE: request.purpose,
    CONTROL_NUMBER: request.controlNumber,
    OR_NUMBER: request.orNumber || 'N/A',
    DATE_ISSUED: dateIssued,
    BARANGAY_NAME: barangay.name,
    MUNICIPALITY: barangay.municipality,
    PROVINCE: barangay.province,
    REGION: barangay.region,
    CAPTAIN_NAME: captain?.fullName || '____________________',
    DOCUMENT_TYPE: request.documentType.replace(/_/g, ' '),
  };
}

export async function generateQRCode(data: string): Promise<string> {
  try {
    const qrDataUrl = await QRCode.toDataURL(data, {
      width: 120,
      margin: 1,
      color: {
        dark: '#000000',
        light: '#ffffff',
      },
    });
    return qrDataUrl;
  } catch {
    throw new AppError('Failed to generate QR code', 500);
  }
}
