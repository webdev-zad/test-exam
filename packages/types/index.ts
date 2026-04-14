// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  message: string;
}

export interface PaginatedResponse<T = any> extends ApiResponse<T[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// User types
export interface UserPayload {
  userId: string;
  barangayId: string | null;
  role: string;
  email: string;
}

export interface LoginRequest {
  email: string;
  password: string;
  barangayCode: string;
}

export interface RegisterRequest {
  barangayName: string;
  municipality: string;
  province: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    barangay: {
      id: string;
      name: string;
      barangayCode: string;
    } | null;
  };
}

// Resident types
export interface ResidentFilters {
  search?: string;
  purok?: string;
  gender?: string;
  civilStatus?: string;
  voterStatus?: string;
  ageMin?: number;
  ageMax?: number;
}

export interface ResidentStats {
  total: number;
  male: number;
  female: number;
  registeredVoters: number;
  byPurok: { purok: string; count: number }[];
  byAgeGroup: { group: string; count: number }[];
  byCivilStatus: { status: string; count: number }[];
}

// Document types
export interface DocumentRequestFilters {
  status?: string;
  documentType?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

export interface DocumentStats {
  total: number;
  pending: number;
  processing: number;
  ready: number;
  released: number;
  byType: { type: string; count: number }[];
  monthlyTrend: { month: string; count: number }[];
}

// Blotter types
export interface BlotterFilters {
  status?: string;
  incidentType?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

// Cashier types
export interface DailyCollection {
  date: string;
  totalAmount: number;
  totalReceipts: number;
  byCash: number;
  byGcash: number;
  byMaya: number;
}

// Dashboard types
export interface DashboardStats {
  totalResidents: number;
  residentGrowth: number;
  pendingDocuments: number;
  todayCollection: number;
  openBlotters: number;
  recentActivity: ActivityItem[];
  documentQueue: { pending: number; processing: number; ready: number };
}

export interface ActivityItem {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  description: string;
  userName: string;
  createdAt: string;
}

// Enum re-exports for frontend use
export const USER_ROLES = ['SUPER_ADMIN', 'ADMIN', 'CAPTAIN', 'SECRETARY', 'KAGAWAD', 'CASHIER', 'VIEWER'] as const;
export const DOCUMENT_TYPES = ['CLEARANCE', 'RESIDENCY', 'INDIGENCY', 'GOOD_MORAL', 'BUSINESS_PERMIT_ENDORSEMENT', 'COHABITATION', 'GUARDIANSHIP'] as const;
export const DOCUMENT_STATUSES = ['PENDING', 'PROCESSING', 'READY', 'RELEASED', 'CANCELLED'] as const;
export const BLOTTER_STATUSES = ['FILED', 'ONGOING', 'MEDIATED', 'SETTLED', 'ESCALATED'] as const;
export const INCIDENT_TYPES = ['PHYSICAL_INJURY', 'ORAL_DEFAMATION', 'THEFT', 'TRESPASSING', 'DISTURBANCE_OF_PEACE', 'DOMESTIC_VIOLENCE', 'PROPERTY_DAMAGE', 'OTHER'] as const;
export const PAYMENT_METHODS = ['CASH', 'GCASH', 'MAYA'] as const;
export const OFFICIAL_POSITIONS = ['CAPTAIN', 'KAGAWAD', 'SK_CHAIRMAN', 'SECRETARY', 'TREASURER', 'TANOD'] as const;
export const CIVIL_STATUSES = ['SINGLE', 'MARRIED', 'WIDOWED', 'SEPARATED', 'DIVORCED'] as const;
export const GENDERS = ['MALE', 'FEMALE'] as const;
export const SUBSCRIPTION_PLANS = ['BASIC', 'STANDARD', 'PREMIUM'] as const;

export type UserRole = typeof USER_ROLES[number];
export type DocumentType = typeof DOCUMENT_TYPES[number];
export type DocumentStatus = typeof DOCUMENT_STATUSES[number];
export type BlotterStatus = typeof BLOTTER_STATUSES[number];
export type IncidentType = typeof INCIDENT_TYPES[number];
export type PaymentMethod = typeof PAYMENT_METHODS[number];
export type OfficialPosition = typeof OFFICIAL_POSITIONS[number];
export type CivilStatus = typeof CIVIL_STATUSES[number];
export type Gender = typeof GENDERS[number];
export type SubscriptionPlan = typeof SUBSCRIPTION_PLANS[number];
