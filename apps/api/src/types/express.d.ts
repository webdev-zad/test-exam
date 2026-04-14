import { UserRole } from '@prisma/client';

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        barangayId: string | null;
        role: UserRole;
        email: string;
      };
      requestId?: string;
    }
  }
}

export {};
