import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';
import prisma from '../config/prisma';
import { hashPassword, comparePassword } from '../utils/password.utils';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  TokenPayload,
} from '../utils/jwt.utils';
import { AppError } from '../middleware/error.middleware';

function generateBarangayCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

function hashToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

async function generateTokens(
  payload: TokenPayload,
  userId: string,
  db: PrismaClient = prisma
) {
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);

  const tokenHash = hashToken(refreshToken);

  await db.refreshToken.create({
    data: {
      tokenHash,
      userId,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    },
  });

  return { accessToken, refreshToken };
}

export async function register(data: {
  barangayName: string;
  municipality: string;
  province: string;
  region?: string;
  address?: string;
  contactNumber?: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  const existingUser = await prisma.user.findFirst({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new AppError('Email is already registered', 409);
  }

  const passwordHash = await hashPassword(data.password);
  const barangayCode = generateBarangayCode();

  const result = await prisma.$transaction(async (tx) => {
    const barangay = await tx.barangay.create({
      data: {
        name: data.barangayName,
        municipality: data.municipality,
        province: data.province,
        region: data.region || '',
        address: data.address || '',
        contactNumber: data.contactNumber || '',
        email: data.email,
        barangayCode,
      },
    });

    const user = await tx.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: 'ADMIN',
        barangayId: barangay.id,
      },
    });

    return { barangay, user };
  });

  const payload: TokenPayload = {
    userId: result.user.id,
    barangayId: result.barangay.id,
    role: result.user.role,
    email: result.user.email,
  };

  const tokens = await generateTokens(payload, result.user.id);

  return {
    ...tokens,
    user: {
      id: result.user.id,
      email: result.user.email,
      firstName: result.user.firstName,
      lastName: result.user.lastName,
      role: result.user.role,
    },
    barangay: {
      id: result.barangay.id,
      name: result.barangay.name,
      barangayCode: result.barangay.barangayCode,
    },
  };
}

export async function login(
  email: string,
  password: string,
  barangayCode: string
) {
  const barangay = await prisma.barangay.findUnique({
    where: { barangayCode },
  });

  if (!barangay) {
    throw new AppError('Invalid barangay code', 401);
  }

  if (barangay.subscriptionStatus === 'SUSPENDED') {
    throw new AppError(
      'This barangay account has been suspended. Please contact support.',
      403
    );
  }

  const user = await prisma.user.findFirst({
    where: {
      email,
      barangayId: barangay.id,
    },
  });

  if (!user) {
    throw new AppError('Invalid email or password', 401);
  }

  if (!user.isActive) {
    throw new AppError('Your account has been deactivated', 403);
  }

  const isValid = await comparePassword(password, user.passwordHash);
  if (!isValid) {
    throw new AppError('Invalid email or password', 401);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  const payload: TokenPayload = {
    userId: user.id,
    barangayId: barangay.id,
    role: user.role,
    email: user.email,
  };

  const tokens = await generateTokens(payload, user.id);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      barangayId: barangay.id,
    },
  };
}

export async function refreshTokenService(refreshTokenStr: string) {
  let payload: TokenPayload;

  try {
    payload = verifyRefreshToken(refreshTokenStr);
  } catch {
    throw new AppError('Invalid or expired refresh token', 401);
  }

  const tokenHash = hashToken(refreshTokenStr);

  const storedToken = await prisma.refreshToken.findFirst({
    where: {
      tokenHash,
      userId: payload.userId,
      expiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!storedToken) {
    // Possible token reuse detected: revoke all tokens for user
    await prisma.refreshToken.deleteMany({
      where: { userId: payload.userId },
    });
    throw new AppError('Refresh token has been revoked', 401);
  }

  // Delete the used refresh token (rotation)
  await prisma.refreshToken.delete({
    where: { id: storedToken.id },
  });

  const user = await prisma.user.findUnique({
    where: { id: payload.userId },
    include: { barangay: true },
  });

  if (!user || !user.isActive) {
    throw new AppError('User not found or deactivated', 401);
  }

  const newPayload: TokenPayload = {
    userId: user.id,
    barangayId: user.barangayId,
    role: user.role,
    email: user.email,
  };

  const tokens = await generateTokens(newPayload, user.id);

  return {
    ...tokens,
    user: {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
      barangayId: user.barangayId,
    },
  };
}

export async function logout(refreshTokenStr: string) {
  const tokenHash = hashToken(refreshTokenStr);

  await prisma.refreshToken.deleteMany({
    where: { tokenHash },
  });

  return { message: 'Logged out successfully' };
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string
) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  const isValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isValid) {
    throw new AppError('Current password is incorrect', 400);
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });

  // Revoke all refresh tokens to force re-login
  await prisma.refreshToken.deleteMany({
    where: { userId },
  });

  return { message: 'Password changed successfully' };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      barangayId: true,
      createdAt: true,
      barangay: {
        select: {
          id: true,
          name: true,
          municipality: true,
          province: true,
          region: true,
          barangayCode: true,
          subscriptionPlan: true,
          subscriptionStatus: true,
          logoUrl: true,
        },
      },
    },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return user;
}
