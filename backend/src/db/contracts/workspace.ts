

export type CompanyOperatingMode =
  | "independent"
  | "network_main"
  | "local_partner";

export type CompanyBillingStatus = "trial" | "paid" | "unpaid" | "suspended";

export type PlatformPaymentMethod =
  | "bank_transfer"
  | "knet"
  | "instapay"
  | "payment_link"
  | "cash";

export interface PlatformCompanyPaymentRecord {
  id: string;
  companyId: string;
  companyName?: string;
  amount: number;
  currency: string;
  paymentMethod: PlatformPaymentMethod;
  referenceNo: string | null;
  periodMonths: number;
  paidAt: Date;
  notes: string | null;
  recordedByUserId: string | null;
  createdAt: Date;
}

export type PlatformInvoiceStatus = "pending" | "paid" | "overdue" | "void";

export interface PlatformInvoiceRecord {
  id: string;
  invoiceNumber: string;
  companyId: string;
  companyName?: string;
  amount: number;
  currency: string;
  periodMonths: number;
  status: PlatformInvoiceStatus;
  dueDate: string;
  paidAt: Date | null;
  paymentId: string | null;
  notes: string | null;
  createdByUserId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CompanyResourceLimitsRecord {
  companyId: string;
  maxBranches: number | null;
  maxVehicles: number | null;
  maxUsers: number | null;
  maxStorageMb: number | null;
  maxApiRequestsMonthly: number | null;
  notes: string | null;
  updatedAt: Date;
}

export interface CompanyRealResourceMetrics {
  branchesTotal: number;
  branchesActive: number;
  vehiclesTotal: number;
  vehiclesAvailable: number;
  vehiclesOnRent: number;
  vehiclesMaintenance: number;
  contractsTotal: number;
  contractsActive: number;
  contractsCompleted: number;
  reservationsTotal: number;
  customersTotal: number;
  driversTotal: number;
  membersActive: number;
  membersInvited: number;
  partnerKeysTotal: number;
  partnerKeysActive: number;
  partnerApiRequestsTotal: number;
  partnerApiLastUsedAt: Date | null;
  storageDiskBytes: number;
  storageInlineBytes: number;
  storageTotalBytes: number;
  dbRecordCount: number;
}

export interface PlatformServerTelemetry {
  cpuCores: number;
  loadAvg1m: number;
  ramTotalBytes: number;
  ramUsedBytes: number;
  processRssBytes: number;
  dbSizeBytes: number;
  uploadsDiskBytes: number;
  uptimeSeconds: number;
}

export interface PlatformUserCompanyMembershipSummary {
  companyId: string;
  companyName: string;
  operatingMode: CompanyOperatingMode;
  billingStatus: CompanyBillingStatus;
  roleName: string;
  isOwner: boolean;
  membershipStatus: string;
  branchCount: number;
  vehicleCount: number;
}

export interface PlatformUserPaymentMethodSummary {
  paymentMethod: PlatformPaymentMethod;
  paymentsCount: number;
  totalByCurrency: Record<string, number>;
  lastPaidAt: Date | null;
  lastReferenceNo: string | null;
}

export interface PlatformUserOverviewRow {
  id: string;
  fullName: string;
  email: string;
  status: string;
  emailVerifiedAt: Date | null;
  isPlatformAdmin: boolean;
  createdAt: Date;
  companies: PlatformUserCompanyMembershipSummary[];
  paymentMethodsUsed: PlatformPaymentMethod[];
  totalPaidByCurrency: Record<string, number>;
  paymentsCount: number;
  invoicesCount: number;
}

export interface PlatformUserDetail {
  user: {
    id: string;
    fullName: string;
    email: string;
    status: string;
    emailVerifiedAt: Date | null;
    isPlatformAdmin: boolean;
    hasSignature: boolean;
    createdAt: Date;
    updatedAt: Date;
  };
  activeSessionsCount: number;
  companies: PlatformUserCompanyMembershipSummary[];
  paymentMethodsSummary: PlatformUserPaymentMethodSummary[];
  payments: PlatformCompanyPaymentRecord[];
  invoices: PlatformInvoiceRecord[];
}

export interface PlatformCompanyOverviewRow {
  company: CompanyRecord;
  ownerName: string;
  ownerEmail: string;
  branchCount: number;
  vehicleCount: number;
  contractCount: number;
  memberCount: number;
  localPartnerCount: number;
  totalPaidAmount: number;
  storageTotalBytes: number;
  partnerApiRequestsTotal: number;
  limits: CompanyResourceLimitsRecord | null;
}

export interface RecordPlatformPaymentInput {
  id: string;
  companyId: string;
  amount: number;
  currency: string;
  paymentMethod: PlatformPaymentMethod;
  referenceNo?: string | null;
  periodMonths: number;
  paidAt: Date;
  notes?: string | null;
  recordedByUserId?: string | null;
}

export interface CompanyRecord {
  id: string;
  ownerUserId: string;
  name: string;
  legalName: string;
  logoUrl: string | null;
  brandColor: string;
  phone: string;
  email: string;
  countryCode: string;
  city: string;
  address: string;
  postalCode: string;
  baseCurrency: string;
  timezone: string;
  businessRegNumber: string;
  taxRegNumber: string;
  operatingMode: CompanyOperatingMode;
  parentCompanyId: string | null;
  partnerSlug?: string | null;
  contractTermsAr?: string | null;
  contractTermsEn?: string | null;
  billingStatus?: CompanyBillingStatus;
  trialEndsAt?: Date | null;
  paidUntil?: Date | null;
  lastPaidAmount?: number | null;
  lastPaidCurrency?: string | null;
  lastPaidAt?: Date | null;
  billingNotes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type PartnerApiKeyStatus = "active" | "suspended" | "revoked";

export interface PartnerApiKeyRecord {
  id: string;
  companyId: string;
  partnerName: string;
  partnerWebsiteUrl: string;
  partnerEmail?: string | null;
  environment: "production";
  keyPrefix: string;
  keyHash: string;
  scopes: string[];
  status: PartnerApiKeyStatus;
  lastUsedAt: Date | null;
  requestCount: number;
  createdByUserId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateCompanyInput {
  id: string;
  ownerUserId: string;
  name: string;
  legalName: string;
  logoUrl?: string | null;
  brandColor: string;
  phone: string;
  email: string;
  countryCode: string;
  city: string;
  address: string;
  postalCode: string;
  baseCurrency: string;
  timezone: string;
  businessRegNumber: string;
  taxRegNumber: string;
  operatingMode: CompanyOperatingMode;
  parentCompanyId?: string | null;
}

export interface UpdateCompanyInput {
  name: string;
  legalName: string;
  logoUrl?: string | null;
  brandColor: string;
  phone: string;
  email: string;
  countryCode: string;
  city: string;
  address: string;
  postalCode: string;
  baseCurrency: string;
  timezone: string;
  businessRegNumber: string;
  taxRegNumber: string;
  operatingMode: CompanyOperatingMode;
  contractTermsAr?: string | null;
  contractTermsEn?: string | null;
}

export interface BranchRecord {
  id: string;
  companyId: string;
  name: string;
  code: string;
  countryCode: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  currencyCode: string;
  timezone: string;
  workingDays: string;
  workingHours: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateBranchInput {
  id: string;
  companyId: string;
  name: string;
  code: string;
  countryCode: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  currencyCode: string;
  timezone: string;
  workingDays: string;
  workingHours: string;
}

export interface UpdateBranchInput {
  name: string;
  code: string;
  countryCode: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  currencyCode: string;
  timezone: string;
  workingDays: string;
  workingHours: string;
  isActive: boolean;
}

export interface InsuranceCompanyRecord {
  id: string;
  companyId: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  createdAt: Date;
}
