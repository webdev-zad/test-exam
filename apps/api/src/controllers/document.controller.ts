import { Request, Response, NextFunction } from 'express';
import * as documentService from '../services/document.service';
import * as pdfService from '../services/pdf.service';
import * as templateService from '../services/template.service';
import { successResponse, paginatedResponse } from '../utils/response.utils';
import { AppError } from '../middleware/error.middleware';

export async function createRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const request = await documentService.createRequest(
      req.body,
      req.user.barangayId
    );

    successResponse(res, request, 'Document request created', 201);
  } catch (error) {
    next(error);
  }
}

export async function getRequests(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { page, limit, search, status, documentType, dateFrom, dateTo } =
      req.query as any;

    const result = await documentService.getRequests(
      req.user.barangayId,
      { search, status, documentType, dateFrom, dateTo },
      page || 1,
      limit || 20
    );

    paginatedResponse(res, result.requests, result.meta, 'Document requests retrieved');
  } catch (error) {
    next(error);
  }
}

export async function getRequestById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const request = await documentService.getRequestById(
      req.params.id,
      req.user.barangayId
    );

    successResponse(res, request, 'Document request retrieved');
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const request = await documentService.updateStatus(
      req.params.id,
      req.body.status,
      req.user.userId,
      req.user.barangayId
    );

    successResponse(res, request, 'Document status updated');
  } catch (error) {
    next(error);
  }
}

export async function releaseDocument(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const { orNumber, amountPaid, paymentMethod } = req.body;
    const request = await documentService.releaseDocument(
      req.params.id,
      orNumber,
      amountPaid,
      paymentMethod,
      req.user.barangayId
    );

    successResponse(res, request, 'Document released');
  } catch (error) {
    next(error);
  }
}

export async function getDocumentStats(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const stats = await documentService.getDocumentStats(req.user.barangayId);
    successResponse(res, stats, 'Document statistics retrieved');
  } catch (error) {
    next(error);
  }
}

export async function cancelRequest(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const request = await documentService.cancelRequest(
      req.params.id,
      req.body.reason,
      req.user.barangayId
    );

    successResponse(res, request, 'Document request cancelled');
  } catch (error) {
    next(error);
  }
}

export async function generatePdf(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user?.barangayId) {
      throw new AppError('Barangay context required', 403);
    }

    const docRequest = await documentService.getRequestById(
      req.params.id,
      req.user.barangayId
    );

    const template = await templateService.getTemplate(
      req.user.barangayId,
      docRequest.documentType
    );

    const data = await pdfService.getDocumentData(req.params.id);

    // Generate QR code with verification data
    const qrData = JSON.stringify({
      controlNumber: docRequest.controlNumber,
      type: docRequest.documentType,
      issuedDate: new Date().toISOString(),
    });
    const qrCode = await pdfService.generateQRCode(qrData);
    data.QR_CODE = qrCode;

    const pdfBuffer = await pdfService.generateDocument(template, data);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `inline; filename="${docRequest.controlNumber}.pdf"`
    );
    res.send(pdfBuffer);
  } catch (error) {
    next(error);
  }
}
