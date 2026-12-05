import { baseApi } from "./baseApi";

export type CompanyBillingStatus = "trial" | "paid" | "unpaid" | "suspended";
export type PlatformInvoiceStatus = "pending" | "paid" | "overdue" | "void";

export type PlatformPaymentMethod =
  | "bank_transfer"
  | "knet"
  | "instapay"
  | "payment_link"
  | "cash";

export interface CompanyResourceLimitsDto {
  companyId: string;
  maxBranches: number | null;
  maxVehicles: number | null;
  maxUsers: number | null;
  maxStorageMb: number | null;
  maxApiRequestsMonthly: number | null;
  notes: string | null;
  updatedAt: string;
}

export interface CompanyRealResourceMetricsDto {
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
  partnerApiLastUsedAt: string | null;
  storageDiskBytes: number;
  storageInlineBytes: number;
  storageTotalBytes: number;
  dbRecordCount: number;
}

export interface PlatformTelemetryHistoryPointDto {
  ts: string;
  cpuPercent: number;
  rssBytes: number;
  heapUsedBytes: number;
  eventLoopP99Ms: number;
}

export interface PlatformServerTelemetryDto {
  allocationMode?: "container" | "process_heap";
  cpuCores: number;
  hostCpuCores?: number;
  cpuModel?: string;
  processCpuPercent?: number;
  loadAvg1m: number;
  eventLoopMeanMs?: number;
  eventLoopP99Ms?: number;
  ramTotalBytes: number;
  ramUsedBytes: number;
  processRssBytes: number;
  heapUsedBytes?: number;
  heapTotalBytes?: number;
  heapLimitBytes?: number;
  externalBytes?: number;
  hostRamTotalBytes?: number;
  hostRamUsedBytes?: number;
  dbSizeBytes: number;
  dbActiveConnections?: number;
  dbMaxConnections?: number;
  uploadsDiskBytes: number;
  totalTenantStorageBytes?: number;
  totalDbRecords?: number;
  uptimeSeconds: number;
  history?: PlatformTelemetryHistoryPointDto[];
}

export interface PlatformUserCompanyMembershipDto {
  companyId: string;
  companyName: string;
  operatingMode: "independent" | "network_main" | "local_partner";
  billingStatus: CompanyBillingStatus;
  roleName: string;
  isOwner: boolean;
  membershipStatus: string;
  branchCount: number;
  vehicleCount: number;
}

export interface PlatformUserPaymentMethodSummaryDto {
  paymentMethod: PlatformPaymentMethod;
  paymentsCount: number;
  totalByCurrency: Record<string, number>;
  lastPaidAt: string | null;
  lastReferenceNo: string | null;
}

export interface PlatformUserOverviewDto {
  id: string;
  fullName: string;
  email: string;
  status: string;
  emailVerifiedAt: string | null;
  isPlatformAdmin: boolean;
  createdAt: string;
  companies: PlatformUserCompanyMembershipDto[];
  paymentMethodsUsed: PlatformPaymentMethod[];
  totalPaidByCurrency: Record<string, number>;
  paymentsCount: number;
  invoicesCount: number;
}

export interface PlatformUserDetailDto {
  user: {
    id: string;
    fullName: string;
    email: string;
    status: string;
    emailVerifiedAt: string | null;
    isPlatformAdmin: boolean;
    hasSignature: boolean;
    createdAt: string;
    updatedAt: string;
  };
  activeSessionsCount: number;
  companies: PlatformUserCompanyMembershipDto[];
  paymentMethodsSummary: PlatformUserPaymentMethodSummaryDto[];
  payments: PlatformCompanyPaymentDto[];
  invoices: PlatformInvoiceDto[];
}

export interface PlatformOverviewDto {
  totalCompanies: number;
  topLevelCompanies: number;
  localPartnerCompanies: number;
  paidCompanies: number;
  trialCompanies: number;
  unpaidCompanies: number;
  suspendedCompanies: number;
  totalBranches: number;
  totalVehicles: number;
  totalContracts: number;
  totalApiRequests: number;
  totalPaymentsCount: number;
  revenueByCurrency: Record<string, number>;
  serverTelemetry?: PlatformServerTelemetryDto;
}

export interface PlatformCompanyDto {
  id: string;
  ownerUserId?: string;
  parentCompanyId?: string | null;
  name: string;
  legalName: string;
  logoUrl: string | null;
  phone: string;
  email: string;
  countryCode: string;
  city: string;
  baseCurrency: string;
  operatingMode: "independent" | "network_main" | "local_partner";
  ownerName: string;
  ownerEmail: string;
  branchCount: number;
  vehicleCount: number;
  contractCount: number;
  memberCount: number;
  localPartnerCount: number;
  storageTotalBytes?: number;
  dbRecordCount?: number;
  partnerApiRequestsTotal: number;
  limits: CompanyResourceLimitsDto | null;
  billingStatus: CompanyBillingStatus;
  trialEndsAt: string | null;
  paidUntil: string | null;
  lastPaidAmount: number | null;
  lastPaidCurrency: string | null;
  lastPaidAt: string | null;
  billingNotes: string | null;
  totalPaidAmount: number;
  createdAt: string;
}

export interface PlatformCompanyPaymentDto {
  id: string;
  companyId: string;
  companyName?: string;
  amount: number;
  currency: string;
  paymentMethod: PlatformPaymentMethod;
  referenceNo: string | null;
  periodMonths: number;
  paidAt: string;
  notes: string | null;
  recordedByUserId: string | null;
  createdAt: string;
}

export interface PlatformInvoiceDto {
  id: string;
  invoiceNumber: string;
  companyId: string;
  companyName?: string;
  amount: number;
  currency: string;
  periodMonths: number;
  status: PlatformInvoiceStatus;
  dueDate: string;
  paidAt: string | null;
  paymentId: string | null;
  notes: string | null;
  createdByUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformCompanyDetailDto {
  company: PlatformCompanyDto;
  metrics: CompanyRealResourceMetricsDto;
  treeMetrics: CompanyRealResourceMetricsDto | null;
  parentCompany: { id: string; name: string } | null;
  localCompanies: Array<
    PlatformCompanyDto & {
      storageTotalBytes?: number;
      metrics?: CompanyRealResourceMetricsDto;
    }
  >;
  payments: PlatformCompanyPaymentDto[];
  invoices: PlatformInvoiceDto[];
  limits: CompanyResourceLimitsDto;
}

export const platformAdminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPlatformOverview: builder.query<{ ok: true; data: PlatformOverviewDto }, void>({
      query: () => "/platform-admin/overview",
      providesTags: ["PlatformAdmin"],
    }),
    listPlatformCompanies: builder.query<{ ok: true; data: PlatformCompanyDto[] }, void>({
      query: () => "/platform-admin/companies",
      providesTags: ["PlatformAdmin"],
    }),
    getPlatformCompanyDetail: builder.query<
      { ok: true; data: PlatformCompanyDetailDto },
      string
    >({
      query: (companyId) => `/platform-admin/companies/${companyId}`,
      providesTags: ["PlatformAdmin"],
    }),
    listPlatformPayments: builder.query<{ ok: true; data: PlatformCompanyPaymentDto[] }, void>({
      query: () => "/platform-admin/payments",
      providesTags: ["PlatformAdmin"],
    }),
    listPlatformInvoices: builder.query<{ ok: true; data: PlatformInvoiceDto[] }, void>({
      query: () => "/platform-admin/invoices",
      providesTags: ["PlatformAdmin"],
    }),
    updateCompanyBillingStatus: builder.mutation<
      { ok: true; data: unknown },
      {
        companyId: string;
        billingStatus?: CompanyBillingStatus;
        trialEndsAt?: string | null;
        paidUntil?: string | null;
        billingNotes?: string | null;
      }
    >({
      query: ({ companyId, ...body }) => ({
        url: `/platform-admin/companies/${companyId}/status`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    recordCompanyPayment: builder.mutation<
      { ok: true; data: { payment: PlatformCompanyPaymentDto } },
      {
        companyId: string;
        amount: number;
        currency: string;
        paymentMethod: PlatformPaymentMethod;
        referenceNo?: string | null;
        periodMonths: number;
        notes?: string | null;
      }
    >({
      query: ({ companyId, ...body }) => ({
        url: `/platform-admin/companies/${companyId}/payments`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    createPlatformInvoice: builder.mutation<
      { ok: true; data: PlatformInvoiceDto },
      {
        companyId: string;
        amount: number;
        currency: string;
        periodMonths: number;
        dueDate: string;
        notes?: string | null;
      }
    >({
      query: ({ companyId, ...body }) => ({
        url: `/platform-admin/companies/${companyId}/invoices`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    markPlatformInvoicePaid: builder.mutation<
      { ok: true; data: { invoice: PlatformInvoiceDto; payment: PlatformCompanyPaymentDto } },
      {
        invoiceId: string;
        paymentMethod: PlatformPaymentMethod;
        referenceNo?: string | null;
        notes?: string | null;
      }
    >({
      query: ({ invoiceId, ...body }) => ({
        url: `/platform-admin/invoices/${invoiceId}/pay`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    updatePlatformInvoiceStatus: builder.mutation<
      { ok: true; data: PlatformInvoiceDto },
      { invoiceId: string; status: PlatformInvoiceStatus }
    >({
      query: ({ invoiceId, status }) => ({
        url: `/platform-admin/invoices/${invoiceId}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    upsertCompanyResourceLimits: builder.mutation<
      { ok: true; data: CompanyResourceLimitsDto },
      {
        companyId: string;
        maxBranches?: number | null;
        maxVehicles?: number | null;
        maxUsers?: number | null;
        maxStorageMb?: number | null;
        maxApiRequestsMonthly?: number | null;
        notes?: string | null;
      }
    >({
      query: ({ companyId, ...body }) => ({
        url: `/platform-admin/companies/${companyId}/limits`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["PlatformAdmin"],
    }),
    listPlatformUsers: builder.query<
      { ok: true; data: PlatformUserOverviewDto[] },
      void
    >({
      query: () => "/platform-admin/users",
      providesTags: ["PlatformAdmin"],
    }),
    getPlatformUserDetail: builder.query<
      { ok: true; data: PlatformUserDetailDto },
      string
    >({
      query: (userId) => `/platform-admin/users/${userId}`,
      providesTags: ["PlatformAdmin"],
    }),
  }),
});

export const {
  useGetPlatformOverviewQuery,
  useListPlatformCompaniesQuery,
  useGetPlatformCompanyDetailQuery,
  useListPlatformPaymentsQuery,
  useListPlatformInvoicesQuery,
  useListPlatformUsersQuery,
  useGetPlatformUserDetailQuery,
  useUpdateCompanyBillingStatusMutation,
  useRecordCompanyPaymentMutation,
  useCreatePlatformInvoiceMutation,
  useMarkPlatformInvoicePaidMutation,
  useUpdatePlatformInvoiceStatusMutation,
  useUpsertCompanyResourceLimitsMutation,
} = platformAdminApi;
