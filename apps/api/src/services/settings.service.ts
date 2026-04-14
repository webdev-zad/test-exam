import { UserRole } from '@prisma/client';
import prisma from '../config/prisma';
import { AppError } from '../middleware/error.middleware';
import { hashPassword } from '../utils/password.utils';

export async function getBarangaySettings(barangayId: string) {
  const barangay = await prisma.barangay.findUnique({
    where: { id: barangayId },
    select: {
      id: true,
      name: true,
      municipality: true,
      province: true,
      region: true,
      address: true,
      contactNumber: true,
      email: true,
      logoUrl: true,
      barangayCode: true,
      subscriptionPlan: true,
      subscriptionStatus: true,
      subscriptionStartDate: true,
      subscriptionEndDate: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!barangay) {
    throw new AppError('Barangay not found', 404);
  }

  return barangay;
}

export async function updateBarangaySettings(
  barangayId: string,
  data: Partial<{
    name: string;
    municipality: string;
    province: string;
    region: string;
    address: string;
    contactNumber: string;
    email: string;
    logoUrl: string;
  }>
) {
  const existing = await prisma.barangay.findUnique({
    where: { id: barangayId },
  });

  if (!existing) {
    throw new AppError('Barangay not found', 404);
  }

  const updated = await prisma.barangay.update({
    where: { id: barangayId },
    data,
    select: {
      id: true,
      name: true,
      municipality: true,
      province: true,
      region: true,
      address: true,
      contactNumber: true,
      email: true,
      logoUrl: true,
      barangayCode: true,
      updatedAt: true,
    },
  });

  return updated;
}

export async function getUsers(barangayId: string) {
  const users = await prisma.user.findMany({
    where: { barangayId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return users;
}

export async function inviteUser(
  barangayId: string,
  data: {
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    password: string;
  }
) {
  // Check if email is already used in this barangay
  const existingUser = await prisma.user.findFirst({
    where: {
      email: data.email,
      barangayId,
    },
  });

  if (existingUser) {
    throw new AppError('A user with this email already exists in this barangay', 409);
  }

  const passwordHash = await hashPassword(data.password);

  const user = await prisma.user.create({
    data: {
      email: data.email,
      passwordHash,
      firstName: data.firstName,
      lastName: data.lastName,
      role: data.role as UserRole,
      barangayId,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      createdAt: true,
    },
  });

  return user;
}

export async function updateUser(
  userId: string,
  barangayId: string,
  data: Partial<{
    firstName: string;
    lastName: string;
    role: string;
    isActive: boolean;
  }>
) {
  const existingUser = await prisma.user.findFirst({
    where: { id: userId, barangayId },
  });

  if (!existingUser) {
    throw new AppError('User not found', 404);
  }

  const updateData: any = { ...data };
  if (updateData.role) {
    updateData.role = updateData.role as UserRole;
  }

  const user = await prisma.user.update({
    where: { id: userId },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
    },
  });

  return user;
}
