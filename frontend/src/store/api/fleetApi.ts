import { baseApi } from "./baseApi";

export type VehicleCategory =
  | "mini"
  | "economy"
  | "compact"
  | "intermediate"
  | "standard"
  | "fullsize"
  | "sedan"
  | "suv"
  | "crossover"
  | "luxury"
  | "premium"
  | "convertible"
  | "coupe"
  | "van"
  | "pickup"
  | "commercial"
  | (string & {});
export type VehicleTransmission = "automatic" | "manual";
export type VehicleFuelType = "petrol" | "diesel" | "hybrid" | "electric";
export type VehicleVariantStatus = "active" | "archived";

export interface VehicleColorDto {
  id: string;
  companyId: string;
  colorType: string;
  nameEn: string;
  nameAr: string;
  createdAt: string;
}

export interface VehicleBodyStyleDto {
  id: string;
  companyId: string;
  code: string;
  nameEn: string;
  nameAr: string;
  createdAt: string;
}

export interface FleetPriceListDto {
  id: string;
  companyId: string;
  name: string;
  priceListType: string;
  currencyCode: string;
  effectiveFrom: string | null;
  effectiveTo: string | null;
  priceType: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleVariantDto {
  id: string;
  variantCode?: string;
  companyId: string;
  make: string;
  model: string;
  modelYear: number;
  trim: string;
  category: VehicleCategory;
  transmission: VehicleTransmission;
  fuelType: VehicleFuelType;
  seatingCapacity: number;
  sippCode: string;
  status: VehicleVariantStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVehicleVariantInput {
  make: string;
  model: string;
  modelYear: number;
  trim?: string;
  category: VehicleCategory;
  transmission?: VehicleTransmission;
  fuelType?: VehicleFuelType;
  seatingCapacity?: number;
  sippCode?: string;
}

export type VendorCategory =
  | "dealership"
  | "leasing"
  | "auction"
  | "maintenance_parts";
export type VendorStatus = "active" | "inactive";
export type PaymentTermsType =
  | "cash"
  | "net_terms"
  | "installments"
  | "milestones";

export interface VendorDto {
  id: string;
  companyId: string;
  name: string;
  legalName: string | null;
  category: VendorCategory;
  contactPerson: string;
  phone: string;
  email: string | null;
  countryCode: string;
  city: string;
  address: string | null;
  taxNumber: string | null;
  commercialRegister: string | null;
  bankName: string | null;
  iban: string | null;
  paymentTermsDays: number;
  paymentTermsType?: PaymentTermsType;
  paymentTermsConfig?: string | null;
  status: VendorStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVendorInput {
  name: string;
  legalName?: string | null;
  category?: VendorCategory;
  contactPerson: string;
  phone: string;
  email?: string | null;
  countryCode: string;
  city: string;
  address?: string | null;
  taxNumber?: string | null;
  commercialRegister?: string | null;
  bankName?: string | null;
  iban?: string | null;
  paymentTermsDays?: number;
  paymentTermsType?: PaymentTermsType;
  paymentTermsConfig?: string | null;
}

export type PurchaseOrderStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "partially_received"
  | "completed"
  | "cancelled";

export interface PurchaseOrderItemDto {
  variantName?: string;
  sippCode?: string;
  receivedVehicles?: { id: string; vin: string; plateNumber: string; color: string }[];
  id: string;
  purchaseOrderId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  receivedCount: number;
  vin?: string | null;
  color?: string | null;
  notes: string | null;
  source?: string;
  partnerName?: string | null;
  createdAt: string;
}

export interface PurchaseOrderDto {
  id: string;
  companyId: string;
  branchId: string | null;
  vendorId: string;
  poNumber: string;
  status: PurchaseOrderStatus;
  orderDate: string;
  expectedDeliveryDate: string | null;
  currency: string;
  totalAmount: number;
  upfrontPaid: number;
  remainingAmount: number;
  installmentsCount: number;
  notes: string | null;
  createdByUserId: string | null;
  approvedByUserId: string | null;
  approvedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items?: PurchaseOrderItemDto[];
  vendorName?: string;
  branchName?: string;
  companyName?: string;
  companyLogoUrl?: string | null;
  companyTimezone?: string | null;
  companyCountryCode?: string | null;
  parentCompanyName?: string | null;
  parentCompanyLogoUrl?: string | null;
  signatureDataUrl?: string | null;
  signedByName?: string | null;
  signedAt?: string | null;
  createdByUserName?: string | null;
  approvedByUserName?: string | null;
}

export interface CreatePurchaseOrderItemInput {
  variantId: string;
  quantity: number;
  unitPrice: number;
  vin?: string | null;
  color?: string | null;
  notes?: string | null;
}

export interface CreatePurchaseOrderInput {
  branchId?: string | null;
  vendorId: string;
  poNumber?: string;
  orderDate?: string;
  expectedDeliveryDate?: string | null;
  currency?: string;
  totalAmount?: number;
  upfrontPaid?: number;
  installmentsCount?: number;
  notes?: string | null;
  items: CreatePurchaseOrderItemInput[];
}

export interface ReceiveVehicleInput {
  purchaseOrderId: string;
  itemId: string;
  branchId?: string | null;
  vin: string;
  licensePlate: string;
  keyNumber?: string | null;
  color: string;
  mileageOdometer?: number;
  isBookable?: boolean;
  insuranceExpiry?: string | null;
  inServiceDate?: string | null;
  insuranceCompanyId?: string | null;
  insuranceProviderName?: string | null;
  insurancePolicyNumber?: string | null;
  insuranceCoverageType?: string | null;
  insuranceStartDate?: string | null;
  insurancePremiumAmount?: number;
  notes?: string | null;
  photoUrl?: string | null;
  locationType?: string;
  fuelPolicy?: string;
  instantConfirmation?: boolean;
  description?: string | null;
  deliveryPolicy?: string | null;
  dailyRate1to2?: number;
  dailyRate3to7?: number;
  dailyRate8Plus?: number;
  damageExcess?: number;
  securityDeposit?: number;
  mileagePolicy?: "unlimited" | "limited";
  dailyKmLimit?: number | null;
  extraKmRate?: number | null;
  inclusions?: string[];
  seats?: number;
  doors?: number;
  airConditioning?: boolean;
  fuelType?: string;
  luggageCapacity?: string;
  transmission?: string;
}

export type FleetVehicleStatus =
  | "available"
  | "on_rent"
  | "maintenance"
  | "reserved"
  | "out_of_service";

export interface FleetVehicleDto {
  id: string;
  assetCode?: string;
  companyId: string;
  branchId: string;
  variantId: string;
  purchaseOrderId: string | null;
  vin: string;
  licensePlate: string;
  keyNumber: string | null;
  color: string;
  mileageOdometer: number;
  status: FleetVehicleStatus;
  notes: string | null;
  photoUrl?: string | null;
  locationType?: string;
  fuelPolicy?: string;
  instantConfirmation?: boolean;
  description?: string | null;
  deliveryPolicy?: string | null;
  dailyRate1to2?: number;
  dailyRate3to7?: number;
  dailyRate8Plus?: number;
  damageExcess?: number;
  securityDeposit?: number;
  mileagePolicy?: "unlimited" | "limited";
  dailyKmLimit?: number | null;
  extraKmRate?: number | null;
  inclusions?: string[];
  seats?: number;
  doors?: number;
  airConditioning?: boolean;
  fuelType?: string;
  luggageCapacity?: string;
  transmission?: string;
  createdByUserId?: string | null;
  createdByUserName?: string | null;
  createdAt: string;
  updatedAt: string;
  variant?: VehicleVariantDto;
  branchName?: string;
  companyName?: string;
  companyLogoUrl?: string | null;
  companyTimezone?: string | null;
  companyCountryCode?: string | null;
  parentCompanyName?: string | null;
  parentCompanyLogoUrl?: string | null;
  isPartnerVehicle?: boolean;
  vendorName?: string | null;
  poNumber?: string | null;
  purchasePrice?: number | null;
  purchaseOrderDate?: string | null;
  insuranceCompany?: string | null;
  insurancePolicyNumber?: string | null;
  isBookable?: boolean;
  publishedToFleetAt?: string | null;
  inServiceDate?: string | null;
}

export interface CustomerDto {
  id: string;
  customerCode?: string;
  companyId: string;
  fullName: string;
  phone: string;
  secondaryPhone: string | null;
  email: string | null;
  nationalId: string | null;
  nationalIdExpiry?: string | null;
  driverLicenseNo: string | null;
  licenseExpiry: string | null;
  nationality: string | null;
  address: string | null;
  workAddress: string | null;
  notes: string | null;
  source?: string;
  partnerName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export type RentalContractStatus = "draft" | "active" | "completed" | "cancelled";

export interface RentalContractDto {
  id: string;
  companyId: string;
  branchId: string;
  contractNumber: string;
  vehicleId: string;
  customerId: string;
  status: RentalContractStatus;
  startDate: string;
  endDate: string;
  returnTime?: string | null;
  pickupOdometer: number;
  returnOdometer: number | null;
  dailyRate: number;
  totalDays: number;
  subtotal: number;
  discount: number;
  insuranceFee: number;
  extraCharges: number;
  totalAmount: number;
  paidAmount: number;
  depositAmount: number;
  notes: string | null;
  returnCondition?: string | null;
  secondDriverName?: string | null;
  secondDriverLicenseNo?: string | null;
  secondDriverLicenseExpiry?: string | null;
  secondDriverNationalId?: string | null;
  secondDriverNationalIdExpiry?: string | null;
  sponsorName?: string | null;
  sponsorNationalId?: string | null;
  sponsorPhone?: string | null;
  returnedAt?: string | null;
  customerSignatureDataUrl?: string | null;
  signedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  vehicleAssetCode?: string;
  vehiclePlate?: string;
  vehicleName?: string;
  customerName?: string;
  customerCode?: string;
  customerPhone?: string;
  branchName?: string;
  createdByUserId?: string | null;
  createdByUserName?: string | null;
  createdByUserSignatureDataUrl?: string | null;
  cancelledByUserId?: string | null;
  cancelledByUserName?: string | null;
  cancelledAt?: string | null;
  receivedByUserId?: string | null;
  receivedByUserName?: string | null;
  receivedByUserSignatureDataUrl?: string | null;
  actualDays?: number | null;
  returnContractImageUrl?: string | null;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleModelYear?: number;
  vehicleCategory?: string;
  vehicleSippCode?: string | null;
  vehicleColor?: string;
  vehicleInsuranceCompany?: string | null;
  vehicleInsuranceExpiry?: string | null;
  vehicleDailyKmLimit?: number | null;
  vehicleExtraKmRate?: number | null;
  customerSecondaryPhone?: string | null;
  customerNationality?: string | null;
  customerNationalId?: string | null;
  customerNationalIdExpiry?: string | null;
  customerDriverLicenseNo?: string | null;
  customerLicenseExpiry?: string | null;
  customerAddress?: string | null;
  customerWorkAddress?: string | null;
  currencyCode?: string;
}

export interface ContractExtensionDto {
  id: string;
  companyId: string;
  contractId: string;
  extensionNumber: number;
  startDate: string;
  addedDays: number;
  endDate: string;
  dailyRate: number;
  extensionCost: number;
  notes: string | null;
  createdByUserId: string | null;
  createdByUserName?: string | null;
  createdAt: string;
}

export type ContractVoucherType = "receipt" | "payment" | "refund";
export type VoucherPaymentMethod = "cash" | "knet" | "link" | "bank_transfer" | "cheque";

export interface ContractVoucherDto {
  id: string;
  companyId: string;
  branchId: string | null;
  contractId: string;
  contractNumber?: string;
  customerName?: string;
  voucherNumber: string;
  voucherType: ContractVoucherType;
  amount: number;
  currencyCode: string;
  paymentMethod: VoucherPaymentMethod;
  paymentDate: string;
  referenceNo: string | null;
  bankName: string | null;
  description: string | null;
  createdByUserId: string | null;
  createdByUserName?: string | null;
  createdByUserSignatureDataUrl?: string | null;
  createdAt: string;
}

export interface ContractAuditLogDto {
  id: string;
  actorUserId: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, unknown> | null;
  createdAt: string;
}

export interface RentalContractDetailsDto {
  contract: RentalContractDto;
  vouchers: ContractVoucherDto[];
  auditLogs: ContractAuditLogDto[];
}

export interface InsuranceCompanyDto {
  id: string;
  companyId: string;
  name: string;
  contactPerson: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  createdAt: string;
}

export interface InsuranceCompanyPolicyDto {
  id: string;
  vehicleId: string;
  vehicleTitle: string;
  licensePlate: string;
  vin: string;
  branchName: string | null;
  providerName: string;
  policyNumber: string;
  coverageType: string;
  premiumAmount: number;
  deductibleAmount: number;
  startDate: string;
  expiryDate: string;
  status: string;
}

export interface VehicleInsurancePolicyDto {
  id: string;
  companyId: string;
  vehicleId: string;
  insuranceCompanyId: string | null;
  providerName: string;
  policyNumber: string;
  coverageType: string;
  premiumAmount: number;
  deductibleAmount: number;
  startDate: string;
  expiryDate: string;
  status: string;
  notes: string | null;
  source?: string;
  partnerName?: string | null;
  createdAt: string;
}

export interface VehicleOdometerLogDto {
  id: string;
  companyId: string;
  vehicleId: string;
  source: string;
  referenceLabel: string | null;
  odometerKm: number;
  deltaKm: number;
  recordedBy: string | null;
  recordedAt: string;
}

export interface VehicleMaintenanceLogDto {
  id: string;
  companyId: string;
  vehicleId: string;
  serviceType: string;
  workshopName: string | null;
  odometerAtService: number;
  nextServiceKm: number | null;
  nextServiceDate: string | null;
  cost: number;
  status: string;
  notes: string | null;
  serviceDate: string;
  createdByUserId?: string | null;
  createdByUserName?: string | null;
  createdAt: string;
}

export interface AuditLogEntryDto {
  id: string;
  companyId: string | null;
  branchId: string | null;
  actorUserId: string | null;
  actorName?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface VehicleDamagePointDto {
  id: string;
  inspectionId: string;
  vehicleId: string;
  zoneKey: string;
  severity: string;
  description: string | null;
  repairCost: number;
  isResolved: boolean;
  createdAt: string;
}

export interface VehicleInspectionDto {
  id: string;
  companyId: string;
  vehicleId: string;
  inspectionType: string;
  bookingRef: string | null;
  customerName: string | null;
  odometerKm: number;
  hasAccident: boolean;
  accidentNotes: string | null;
  inspectedBy: string | null;
  inspectedAt: string;
  damagePoints: VehicleDamagePointDto[];
}

export interface DriverDto {
  id: string;
  companyId: string;
  fullName: string;
  phonePrimary: string;
  phoneSecondary: string | null;
  email: string | null;
  licenseNumber: string;
  licenseIssueDate: string;
  licenseExpiryDate: string;
  passportNumber: string | null;
  nationalIdNumber?: string | null;
  idCardPhotoUrl?: string | null;
  passportPhotoUrl?: string | null;
  licensePhotoUrl?: string | null;
  address: string | null;
  status: "active" | "inactive";
  createdByUserId: string | null;
  createdByUserName?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VehicleMovementDto {
  id: string;
  companyId: string;
  movementNumber: string;
  vehicleId: string;
  fromBranchId: string;
  toBranchId: string;
  driverId: string;
  status: "in_transit" | "received" | "cancelled";
  dispatchOdometerKm: number;
  arrivalOdometerKm: number | null;
  dispatchedByUserId: string | null;
  receivedByUserId: string | null;
  dispatchedAt: string;
  receivedAt: string | null;
  notes: string | null;
  source?: string;
  partnerName?: string | null;
  createdAt: string;
  updatedAt: string;
  vehicleName?: string | null;
  vehicleAssetCode?: string | null;
  vehiclePlate?: string | null;
  fromBranchName?: string | null;
  toBranchName?: string | null;
  driverName?: string | null;
  driverPhone?: string | null;
  dispatchedByUserName?: string | null;
  receivedByUserName?: string | null;
}

export interface VehicleLifecycleProfileDto {
  insurancePolicies: VehicleInsurancePolicyDto[];
  odometerLogs: VehicleOdometerLogDto[];
  maintenanceLogs: VehicleMaintenanceLogDto[];
  inspections: VehicleInspectionDto[];
  damagePoints: VehicleDamagePointDto[];
  movements?: VehicleMovementDto[];
}

export interface CreateFleetVehicleInput {
  branchId: string;
  variantId: string;
  purchaseOrderId?: string | null;
  vin: string;
  licensePlate: string;
  keyNumber?: string | null;
  color: string;
  mileageOdometer?: number;
  isBookable?: boolean;
  status?: FleetVehicleStatus;
  inServiceDate?: string | null;
  insuranceCompanyId?: string | null;
  insuranceProviderName?: string | null;
  insurancePolicyNumber?: string | null;
  insuranceCoverageType?: string | null;
  insuranceStartDate?: string | null;
  insurancePremiumAmount?: number;
  notes?: string | null;
  photoUrl?: string | null;
  locationType?: string;
  fuelPolicy?: string;
  instantConfirmation?: boolean;
  description?: string | null;
  deliveryPolicy?: string | null;
  dailyRate1to2?: number;
  dailyRate3to7?: number;
  dailyRate8Plus?: number;
  damageExcess?: number;
  securityDeposit?: number;
  mileagePolicy?: "unlimited" | "limited";
  dailyKmLimit?: number | null;
  extraKmRate?: number | null;
  inclusions?: string[];
  seats?: number;
  doors?: number;
  airConditioning?: boolean;
  fuelType?: string;
  luggageCapacity?: string;
  transmission?: string;
}

export interface UpdateFleetVehicleInput {
  branchId?: string;
  keyNumber?: string | null;
  color?: string;
  mileageOdometer?: number;
  status?: FleetVehicleStatus;
  inServiceDate?: string | null;
  insuranceCompanyId?: string | null;
  insuranceProviderName?: string | null;
  insurancePolicyNumber?: string | null;
  insuranceCoverageType?: string | null;
  insuranceStartDate?: string | null;
  insurancePremiumAmount?: number;
  notes?: string | null;
  photoUrl?: string | null;
  locationType?: string;
  fuelPolicy?: string;
  instantConfirmation?: boolean;
  description?: string | null;
  deliveryPolicy?: string | null;
  dailyRate1to2?: number;
  dailyRate3to7?: number;
  dailyRate8Plus?: number;
  damageExcess?: number;
  securityDeposit?: number;
  mileagePolicy?: "unlimited" | "limited";
  dailyKmLimit?: number | null;
  extraKmRate?: number | null;
  inclusions?: string[];
  seats?: number;
  doors?: number;
  airConditioning?: boolean;
  fuelType?: string;
  luggageCapacity?: string;
  transmission?: string;
}

export interface VehiclePhotoDto {
  id: string;
  companyId: string;
  vehicleName: string;
  photoUrl: string;
  category: string;
  createdAt: string;
}

export interface CreateVehiclePhotoInput {
  vehicleName: string;
  photoUrl: string;
  category?: string;
}

export interface RentalInclusionDto {
  id: string;
  companyId: string;
  name: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRentalInclusionInput {
  name: string;
  description?: string;
  isActive?: boolean;
}

export interface UpdateRentalInclusionInput {
  name?: string;
  description?: string;
  isActive?: boolean;
}

export interface FleetMetricsDto {
  totalVehicles: number;
  availableCount: number;
  onRentCount: number;
  maintenanceCount: number;
  reservedCount: number;
  outOfServiceCount: number;
  variantsCount: number;
  activePosCount: number;
  vendorsCount: number;
}

export interface PaginationMeta {
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  ok: true;
  data: T;
  pagination?: PaginationMeta;
}

export const fleetApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getFleetMetrics: builder.query<ApiResponse<FleetMetricsDto>, { branchId?: string } | void>({
      query: (params) => ({
        url: "/fleet/metrics",
        params: params || {},
      }),
      providesTags: ["Fleet", "PurchaseOrder"],
    }),

    listAuditLogs: builder.query<
      ApiResponse<AuditLogEntryDto[]>,
      { entityType?: string; entityId?: string; actorUserId?: string; limit?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/audit-logs",
        params: params || {},
      }),
      providesTags: ["Fleet", "PurchaseOrder", "RentalContract"],
    }),

    // --- Variants ---
    signPurchaseOrder: builder.mutation<
      { ok: boolean; data: PurchaseOrderDto },
      { id: string; signatureDataUrl: string }
    >({
      query: ({ id, signatureDataUrl }) => ({
        url: `/fleet/purchase-orders/${id}/sign`,
        method: "POST",
        body: { signatureDataUrl },
      }),
      invalidatesTags: ["PurchaseOrder"],
    }),

    listInsuranceCompanies: builder.query<
      { ok: boolean; data: InsuranceCompanyDto[] },
      void
    >({
      query: () => "/fleet/insurance-companies",
      providesTags: ["Fleet"],
    }),

    listInsuranceCompanyPolicies: builder.query<
      { ok: boolean; data: InsuranceCompanyPolicyDto[] },
      string
    >({
      query: (id) => `/fleet/insurance-companies/${encodeURIComponent(id)}/policies`,
      providesTags: ["Fleet"],
    }),

    createInsuranceCompany: builder.mutation<
      { ok: boolean; data: InsuranceCompanyDto },
      {
        name: string;
        contactPerson?: string | null;
        phone?: string | null;
        email?: string | null;
        address?: string | null;
      }
    >({
      query: (body) => ({
        url: "/fleet/insurance-companies",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteInsuranceCompany: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/insurance-companies/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    getVehicleLifecycle: builder.query<
      { ok: boolean; data: VehicleLifecycleProfileDto },
      string
    >({
      query: (vehicleId) => `/fleet/vehicles/${vehicleId}/lifecycle`,
      providesTags: ["Fleet"],
    }),

    saveVehicleInsurance: builder.mutation<
      { ok: boolean; data: VehicleInsurancePolicyDto },
      {
        vehicleId: string;
        insuranceCompanyId?: string | null;
        providerName: string;
        policyNumber: string;
        coverageType: string;
        premiumAmount: number;
        deductibleAmount: number;
        startDate: string;
        expiryDate: string;
        notes?: string | null;
      }
    >({
      query: ({ vehicleId, ...body }) => ({
        url: `/fleet/vehicles/${vehicleId}/insurance`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateVehiclePricing: builder.mutation<
      { ok: boolean; data: FleetVehicleDto },
      {
        vehicleId: string;
        dailyRate1to2: number;
        dailyRate3to7: number;
        dailyRate8Plus: number;
        damageExcess: number;
        securityDeposit?: number;
        mileagePolicy: "unlimited" | "limited";
        dailyKmLimit: number;
        extraKmRate: number;
      }
    >({
      query: ({ vehicleId, ...body }) => ({
        url: `/fleet/vehicles/${vehicleId}/pricing`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateVariantPricing: builder.mutation<
      { ok: boolean; data: { updatedCount: number } },
      {
        variantId: string;
        dailyRate1to2: number;
        dailyRate3to7: number;
        dailyRate8Plus: number;
        damageExcess: number;
        securityDeposit?: number;
        mileagePolicy?: "unlimited" | "limited";
        dailyKmLimit?: number;
        extraKmRate?: number;
        branchId?: string;
      }
    >({
      query: ({ variantId, ...body }) => ({
        url: `/fleet/variants/${variantId}/pricing`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    applyVariantListingSetup: builder.mutation<
      { ok: boolean; data: { updatedCount: number } },
      {
        variantId: string;
        photoUrl?: string | null;
        locationType?: string;
        fuelPolicy?: string;
        instantConfirmation?: boolean;
        description?: string | null;
        deliveryPolicy?: string | null;
        dailyRate1to2?: number;
        dailyRate3to7?: number;
        dailyRate8Plus?: number;
        damageExcess?: number;
        mileagePolicy?: "unlimited" | "limited";
        dailyKmLimit?: number | null;
        extraKmRate?: number | null;
        inclusions?: string[];
        seats?: number;
        doors?: number;
        airConditioning?: boolean;
        fuelType?: string;
        luggageCapacity?: string;
        transmission?: string;
        publishToFleet?: boolean;
      }
    >({
      query: ({ variantId, ...body }) => ({
        url: `/fleet/variants/${variantId}/listing-setup`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    addVehicleMaintenance: builder.mutation<
      { ok: boolean; data: VehicleMaintenanceLogDto },
      {
        vehicleId: string;
        serviceType: string;
        workshopName?: string | null;
        odometerAtService: number;
        nextServiceKm?: number | null;
        nextServiceDate?: string | null;
        cost: number;
        status: string;
        notes?: string | null;
        serviceDate: string;
      }
    >({
      query: ({ vehicleId, ...body }) => ({
        url: `/fleet/vehicles/${vehicleId}/maintenance`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    addVehicleInspection: builder.mutation<
      { ok: boolean; data: VehicleInspectionDto },
      {
        vehicleId: string;
        inspectionType: string;
        bookingRef?: string | null;
        customerName?: string | null;
        odometerKm: number;
        hasAccident: boolean;
        accidentNotes?: string | null;
        damagePoints: Array<{
          zoneKey: string;
          severity: string;
          description?: string | null;
          repairCost?: number;
        }>;
      }
    >({
      query: ({ vehicleId, ...body }) => ({
        url: `/fleet/vehicles/${vehicleId}/inspections`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    listVehicleMakes: builder.query<
      {
        ok: boolean;
        data: Array<{
          id: string;
          companyId: string;
          name: string;
          models: Array<{ id: string; makeId: string; name: string }>;
        }>;
      },
      void
    >({
      query: () => "/fleet/makes",
      providesTags: ["Fleet", "VehicleVariant"],
    }),

    createVehicleMake: builder.mutation<
      {
        ok: boolean;
        data: {
          id: string;
          companyId: string;
          name: string;
          models: Array<{ id: string; makeId: string; name: string }>;
        };
      },
      { name: string }
    >({
      query: (body) => ({
        url: "/fleet/makes",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    createVehicleModel: builder.mutation<
      { ok: boolean; data: { id: string; makeId: string; name: string } },
      { makeId: string; name: string }
    >({
      query: ({ makeId, name }) => ({
        url: `/fleet/makes/${makeId}/models`,
        method: "POST",
        body: { name },
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    listVariants: builder.query<
      ApiResponse<VehicleVariantDto[]>,
      { category?: VehicleCategory; search?: string; page?: number; pageSize?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/variants",
        params: params || {},
      }),
      providesTags: ["VehicleVariant"],
    }),

    createVariant: builder.mutation<ApiResponse<VehicleVariantDto>, CreateVehicleVariantInput>({
      query: (body) => ({
        url: "/fleet/variants",
        method: "POST",
        body,
      }),
      invalidatesTags: ["VehicleVariant", "Fleet"],
    }),

    updateVariant: builder.mutation<
      ApiResponse<VehicleVariantDto>,
      { id: string; data: Partial<CreateVehicleVariantInput> & { status?: VehicleVariantStatus } }
    >({
      query: ({ id, data }) => ({
        url: `/fleet/variants/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["VehicleVariant", "Fleet"],
    }),

    deleteVariant: builder.mutation<ApiResponse<{ archived: boolean }>, string>({
      query: (id) => ({
        url: `/fleet/variants/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["VehicleVariant", "Fleet"],
    }),

    // --- Vendors ---
    listVendors: builder.query<
      ApiResponse<VendorDto[]>,
      { category?: VendorCategory; search?: string; page?: number; pageSize?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/vendors",
        params: params || {},
      }),
      providesTags: ["Vendor"],
    }),

    createVendor: builder.mutation<ApiResponse<VendorDto>, CreateVendorInput>({
      query: (body) => ({
        url: "/fleet/vendors",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Vendor", "Fleet"],
    }),

    updateVendor: builder.mutation<
      ApiResponse<VendorDto>,
      { id: string; data: Partial<CreateVendorInput> & { status?: VendorStatus } }
    >({
      query: ({ id, data }) => ({
        url: `/fleet/vendors/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Vendor", "Fleet"],
    }),

    // --- Purchase Orders ---
    listPurchaseOrders: builder.query<
      ApiResponse<PurchaseOrderDto[]>,
      { branchId?: string; vendorId?: string; status?: PurchaseOrderStatus; page?: number; pageSize?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/purchase-orders",
        params: params || {},
      }),
      providesTags: ["PurchaseOrder"],
    }),

    createPurchaseOrder: builder.mutation<
      ApiResponse<PurchaseOrderDto>,
      CreatePurchaseOrderInput
    >({
      query: (body) => ({
        url: "/fleet/purchase-orders",
        method: "POST",
        body,
      }),
      invalidatesTags: ["PurchaseOrder", "Fleet"],
    }),

    updatePurchaseOrderStatus: builder.mutation<
      ApiResponse<PurchaseOrderDto>,
      { id: string; status: PurchaseOrderStatus }
    >({
      query: ({ id, status }) => ({
        url: `/fleet/purchase-orders/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["PurchaseOrder", "Fleet"],
    }),

    receiveVehicle: builder.mutation<
      ApiResponse<{ vehicle: FleetVehicleDto; po: PurchaseOrderDto }>,
      ReceiveVehicleInput
    >({
      query: ({ purchaseOrderId, ...body }) => ({
        url: `/fleet/purchase-orders/${purchaseOrderId}/receive`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["PurchaseOrder", "Fleet"],
    }),

    getVehicle: builder.query<ApiResponse<FleetVehicleDto>, string>({
      query: (id) => "/fleet/vehicles/" + encodeURIComponent(id),
      providesTags: ["Fleet"],
    }),
    getPurchaseOrder: builder.query<ApiResponse<PurchaseOrderDto>, string>({
      query: (id) => "/fleet/purchase-orders/" + encodeURIComponent(id),
      providesTags: ["PurchaseOrder"],
    }),

    // --- Vehicles ---
    listVehicles: builder.query<
      ApiResponse<FleetVehicleDto[]>,
      {
        branchId?: string;
        status?: FleetVehicleStatus;
        variantId?: string;
        search?: string;
        includeNetwork?: boolean;
        page?: number;
        pageSize?: number;
      } | void
    >({
      query: (params) => ({
        url: "/fleet/vehicles",
        params: params || {},
      }),
      providesTags: ["Fleet"],
    }),

    createVehicle: builder.mutation<ApiResponse<FleetVehicleDto>, CreateFleetVehicleInput>({
      query: (body) => ({
        url: "/fleet/vehicles",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateVehicle: builder.mutation<
      ApiResponse<FleetVehicleDto>,
      { id: string; data: UpdateFleetVehicleInput }
    >({
      query: ({ id, data }) => ({
        url: `/fleet/vehicles/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateVehicleStatus: builder.mutation<
      ApiResponse<FleetVehicleDto>,
      { id: string; status: FleetVehicleStatus }
    >({
      query: ({ id, status }) => ({
        url: `/fleet/vehicles/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Fleet"],
    }),

    // --- Vehicle Photos ---
    listVehiclePhotos: builder.query<
      ApiResponse<VehiclePhotoDto[]>,
      { search?: string; page?: number; pageSize?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/photos",
        params: params || {},
      }),
      providesTags: ["VehiclePhoto"],
    }),

    createVehiclePhoto: builder.mutation<
      ApiResponse<VehiclePhotoDto>,
      CreateVehiclePhotoInput
    >({
      query: (body) => ({
        url: "/fleet/photos",
        method: "POST",
        body,
      }),
      invalidatesTags: ["VehiclePhoto"],
    }),

    uploadVehiclePhoto: builder.mutation<
      ApiResponse<VehiclePhotoDto>,
      { vehicleName: string; file: File }
    >({
      query: ({ vehicleName, file }) => ({
        url: `/fleet/photos/upload?vehicleName=${encodeURIComponent(vehicleName)}`,
        method: "POST",
        body: file,
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
      }),
      invalidatesTags: ["VehiclePhoto"],
    }),

    updateVehiclePhoto: builder.mutation<
      ApiResponse<VehiclePhotoDto>,
      { id: string; vehicleName: string; category?: string }
    >({
      query: ({ id, vehicleName, category }) => ({
        url: `/fleet/photos/${id}`,
        method: "PATCH",
        body: { vehicleName, category },
      }),
      invalidatesTags: ["VehiclePhoto"],
    }),

    replaceVehiclePhoto: builder.mutation<
      ApiResponse<VehiclePhotoDto>,
      { id: string; vehicleName: string; file: File }
    >({
      query: ({ id, vehicleName, file }) => ({
        url: `/fleet/photos/${id}/upload?vehicleName=${encodeURIComponent(vehicleName)}`,
        method: "POST",
        body: file,
        headers: {
          "Content-Type": file.type || "application/octet-stream",
        },
      }),
      invalidatesTags: ["VehiclePhoto"],
    }),

    deleteVehiclePhoto: builder.mutation<
      ApiResponse<{ deleted: boolean }>,
      string
    >({
      query: (id) => ({
        url: `/fleet/photos/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["VehiclePhoto"],
    }),

    // --- Rental Inclusions (What is Included) ---
    listRentalInclusions: builder.query<
      ApiResponse<RentalInclusionDto[]>,
      { search?: string; activeOnly?: boolean; page?: number; pageSize?: number } | void
    >({
      query: (params) => ({
        url: "/fleet/inclusions",
        params: params
          ? {
              search: params.search,
              activeOnly: params.activeOnly ? "true" : undefined,
              page: params.page,
              pageSize: params.pageSize,
            }
          : undefined,
      }),
      providesTags: ["RentalInclusion"],
    }),

    createRentalInclusion: builder.mutation<
      ApiResponse<RentalInclusionDto>,
      CreateRentalInclusionInput
    >({
      query: (body) => ({
        url: "/fleet/inclusions",
        method: "POST",
        body,
      }),
      invalidatesTags: ["RentalInclusion"],
    }),

    updateRentalInclusion: builder.mutation<
      ApiResponse<RentalInclusionDto>,
      { id: string; data: UpdateRentalInclusionInput }
    >({
      query: ({ id, data }) => ({
        url: `/fleet/inclusions/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["RentalInclusion"],
    }),

    deleteRentalInclusion: builder.mutation<
      ApiResponse<{ deleted: boolean }>,
      string
    >({
      query: (id) => ({
        url: `/fleet/inclusions/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["RentalInclusion"],
    }),

    // Phase 2: Bookable Fleet, Customers & Rental Contracts
    toggleVehicleBookable: builder.mutation<
      { ok: boolean; data: FleetVehicleDto },
      { id: string; isBookable: boolean }
    >({
      query: ({ id, isBookable }) => ({
        url: `/fleet/vehicles/${id}/bookable`,
        method: "PATCH",
        body: { isBookable },
      }),
      invalidatesTags: ["Fleet"],
    }),

    listCustomers: builder.query<{ ok: boolean; data: CustomerDto[] }, void>({
      query: () => "/fleet/customers",
      providesTags: ["Customer"],
    }),

    createCustomer: builder.mutation<
      { ok: boolean; data: CustomerDto },
      {
        fullName: string;
        phone: string;
        secondaryPhone?: string | null;
        email?: string | null;
        nationalId?: string | null;
        nationalIdExpiry?: string | null;
        driverLicenseNo?: string | null;
        licenseExpiry?: string | null;
        nationality?: string | null;
        address?: string | null;
        workAddress?: string | null;
        notes?: string | null;
      }
    >({
      query: (body) => ({
        url: "/fleet/customers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Customer"],
    }),

    updateCustomer: builder.mutation<
      { ok: boolean; data: CustomerDto },
      {
        id: string;
        fullName: string;
        phone: string;
        secondaryPhone?: string | null;
        email?: string | null;
        nationalId?: string | null;
        nationalIdExpiry?: string | null;
        driverLicenseNo?: string | null;
        licenseExpiry?: string | null;
        nationality?: string | null;
        address?: string | null;
        workAddress?: string | null;
        notes?: string | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/customers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Customer"],
    }),

    deleteCustomer: builder.mutation<{ ok: boolean; data: { deleted: boolean } }, string>({
      query: (id) => ({
        url: `/fleet/customers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Customer"],
    }),

    listRentalContracts: builder.query<{ ok: boolean; data: RentalContractDto[] }, void>({
      query: () => "/fleet/contracts",
      providesTags: ["RentalContract"],
    }),

    getRentalContractDetails: builder.query<
      { ok: boolean; data: RentalContractDetailsDto },
      string
    >({
      query: (id) => `/fleet/contracts/${id}/details`,
      providesTags: ["RentalContract"],
    }),

    createRentalContract: builder.mutation<
      { ok: boolean; data: RentalContractDto },
      {
        vehicleId: string;
        customerId: string;
        startDate: string;
        endDate: string;
        returnTime?: string | null;
        pickupOdometer?: number;
        dailyRate?: number;
        discount?: number;
        insuranceFee?: number;
        extraCharges?: number;
        paidAmount?: number;
        depositAmount?: number;
        notes?: string | null;
        secondDriverName?: string | null;
        secondDriverLicenseNo?: string | null;
        secondDriverLicenseExpiry?: string | null;
        secondDriverNationalId?: string | null;
        secondDriverNationalIdExpiry?: string | null;
        sponsorName?: string | null;
        sponsorNationalId?: string | null;
        sponsorPhone?: string | null;
        customerSignatureDataUrl?: string | null;
        reservationId?: string | null;
      }
    >({
      query: (body) => ({
        url: "/fleet/contracts",
        method: "POST",
        body,
      }),
      invalidatesTags: ["RentalContract", "Fleet"],
    }),

    signRentalContract: builder.mutation<
      { ok: boolean; data: RentalContractDto },
      { id: string; signatureDataUrl: string }
    >({
      query: ({ id, signatureDataUrl }) => ({
        url: `/fleet/contracts/${id}/sign`,
        method: "POST",
        body: { signatureDataUrl },
      }),
      invalidatesTags: ["RentalContract"],
    }),

    completeRentalContract: builder.mutation<
      { ok: boolean; data: RentalContractDto },
      {
        id: string;
        returnOdometer: number;
        returnedAt?: string | null;
        actualDays?: number;
        extraCharges?: number;
        paidAmount?: number;
        returnCondition?: string | null;
        notes?: string | null;
        returnContractImageUrl?: string | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/contracts/${id}/complete`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["RentalContract", "Fleet"],
    }),

    cancelRentalContract: builder.mutation<{ ok: boolean; data: RentalContractDto }, string>({
      query: (id) => ({
        url: `/fleet/contracts/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: ["RentalContract", "Fleet"],
    }),

    extendRentalContract: builder.mutation<
      { ok: boolean; data: RentalContractDto },
      { id: string; newEndDate: string; notes?: string | null }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/contracts/${id}/extend`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["RentalContract", "Fleet"],
    }),

    listContractVouchers: builder.query<ApiResponse<ContractVoucherDto[]>, string>({
      query: (contractId) => `/fleet/contracts/${contractId}/vouchers`,
      providesTags: ["RentalContract"],
    }),

    listContractExtensions: builder.query<ApiResponse<ContractExtensionDto[]>, string>({
      query: (contractId) => `/fleet/contracts/${contractId}/extensions`,
      providesTags: ["RentalContract"],
    }),

    createContractVoucher: builder.mutation<
      { ok: boolean; data: ContractVoucherDto },
      {
        contractId: string;
        voucherType: ContractVoucherType;
        amount: number;
        paymentMethod: VoucherPaymentMethod;
        paymentDate: string;
        referenceNo?: string | null;
        bankName?: string | null;
        description?: string | null;
      }
    >({
      query: ({ contractId, ...body }) => ({
        url: `/fleet/contracts/${contractId}/vouchers`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["RentalContract"],
    }),

    // --- Drivers Directory ---
    listDrivers: builder.query<ApiResponse<DriverDto[]>, void>({
      query: () => "/fleet/drivers",
      providesTags: ["Fleet"],
    }),

    createDriver: builder.mutation<
      ApiResponse<DriverDto>,
      {
        fullName: string;
        phonePrimary: string;
        phoneSecondary?: string | null;
        email?: string | null;
        licenseNumber: string;
        licenseIssueDate: string;
        licenseExpiryDate: string;
        passportNumber?: string | null;
        nationalIdNumber?: string | null;
        idCardPhotoUrl?: string | null;
        passportPhotoUrl?: string | null;
        licensePhotoUrl?: string | null;
        address?: string | null;
        status?: "active" | "inactive";
      }
    >({
      query: (body) => ({
        url: "/fleet/drivers",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateDriver: builder.mutation<
      ApiResponse<DriverDto>,
      {
        id: string;
        fullName: string;
        phonePrimary: string;
        phoneSecondary?: string | null;
        email?: string | null;
        licenseNumber: string;
        licenseIssueDate: string;
        licenseExpiryDate: string;
        passportNumber?: string | null;
        nationalIdNumber?: string | null;
        idCardPhotoUrl?: string | null;
        passportPhotoUrl?: string | null;
        licensePhotoUrl?: string | null;
        address?: string | null;
        status?: "active" | "inactive";
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/drivers/${id}`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteDriver: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/drivers/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    // --- Vehicle Movements & Branch Transfers ---
    listMovements: builder.query<
      ApiResponse<VehicleMovementDto[]>,
      { vehicleId?: string; status?: string; toBranchId?: string } | void
    >({
      query: (params) => ({
        url: "/fleet/movements",
        params: params || {},
      }),
      providesTags: ["Fleet"],
    }),

    dispatchMovement: builder.mutation<
      ApiResponse<VehicleMovementDto>,
      {
        vehicleId: string;
        toBranchId: string;
        driverId: string;
        dispatchOdometerKm: number;
        notes?: string | null;
      }
    >({
      query: (body) => ({
        url: "/fleet/movements",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    receiveMovement: builder.mutation<
      ApiResponse<VehicleMovementDto>,
      { id: string; arrivalOdometerKm: number; notes?: string | null }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/movements/${id}/receive`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    cancelMovement: builder.mutation<ApiResponse<VehicleMovementDto>, string>({
      query: (id) => ({
        url: `/fleet/movements/${id}/cancel`,
        method: "POST",
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteVehicleMake: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/makes/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteVehicleModel: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/models/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    // --- Master: Vehicle Colors ---
    listVehicleColors: builder.query<ApiResponse<VehicleColorDto[]>, void>({
      query: () => "/fleet/colors",
      providesTags: ["Fleet"],
    }),

    createVehicleColor: builder.mutation<
      ApiResponse<VehicleColorDto>,
      { colorType?: string; nameEn: string; nameAr: string }
    >({
      query: (body) => ({
        url: "/fleet/colors",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteVehicleColor: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/colors/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    // --- Master: Vehicle Body Styles ---
    listVehicleBodyStyles: builder.query<ApiResponse<VehicleBodyStyleDto[]>, void>({
      query: () => "/fleet/body-styles",
      providesTags: ["Fleet", "VehicleVariant"],
    }),

    createVehicleBodyStyle: builder.mutation<
      ApiResponse<VehicleBodyStyleDto>,
      { code?: string; nameEn: string; nameAr: string }
    >({
      query: (body) => ({
        url: "/fleet/body-styles",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    deleteVehicleBodyStyle: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/body-styles/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet", "VehicleVariant"],
    }),

    // --- Master: Fleet Price Lists ---
    listFleetPriceLists: builder.query<ApiResponse<FleetPriceListDto[]>, void>({
      query: () => "/fleet/price-lists",
      providesTags: ["Fleet"],
    }),

    createFleetPriceList: builder.mutation<
      ApiResponse<FleetPriceListDto>,
      {
        name: string;
        priceListType?: string;
        currencyCode: string;
        effectiveFrom?: string | null;
        effectiveTo?: string | null;
        priceType?: string;
      }
    >({
      query: (body) => ({
        url: "/fleet/price-lists",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateFleetPriceList: builder.mutation<
      ApiResponse<FleetPriceListDto>,
      {
        id: string;
        name?: string;
        priceListType?: string;
        currencyCode?: string;
        effectiveFrom?: string | null;
        effectiveTo?: string | null;
        priceType?: string;
        isActive?: boolean;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/price-lists/${id}`,
        method: "PUT",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    deleteFleetPriceList: builder.mutation<{ ok: boolean }, string>({
      query: (id) => ({
        url: `/fleet/price-lists/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Fleet"],
    }),

    listReservations: builder.query<ApiResponse<ReservationDto[]>, void>({
      query: () => "/fleet/reservations",
      providesTags: ["Fleet"],
    }),

    createReservation: builder.mutation<
      ApiResponse<ReservationDto>,
      {
        branchId: string;
        returnBranchId?: string | null;
        customerId: string;
        variantId: string;
        allowSimilar?: boolean;
        source?: ReservationSource;
        externalBookingRef?: string | null;
        status?: "pending" | "confirmed";
        pickupDate: string;
        pickupTime?: string | null;
        returnDate: string;
        returnTime?: string | null;
        dailyRate?: number;
        notes?: string | null;
      }
    >({
      query: (body) => ({
        url: "/fleet/reservations",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),

    updateReservationStatus: builder.mutation<
      ApiResponse<ReservationDto>,
      { id: string; status: ReservationStatus }
    >({
      query: ({ id, status }) => ({
        url: `/fleet/reservations/${id}/status`,
        method: "PATCH",
        body: { status },
      }),
      invalidatesTags: ["Fleet"],
    }),

    getReservationAvailableVehicles: builder.query<
      ApiResponse<{
        reservation: ReservationDto;
        exactMatches: FleetVehicleDto[];
        similarMatches: FleetVehicleDto[];
      }>,
      string
    >({
      query: (id) => `/fleet/reservations/${id}/available-vehicles`,
      providesTags: ["Fleet"],
    }),

    convertReservationToContract: builder.mutation<
      ApiResponse<{ reservation: ReservationDto; contract: RentalContractDto }>,
      {
        id: string;
        vehicleId: string;
        pickupOdometer?: number;
        dailyRate?: number;
        discount?: number;
        insuranceFee?: number;
        notes?: string | null;
      }
    >({
      query: ({ id, ...body }) => ({
        url: `/fleet/reservations/${id}/convert`,
        method: "POST",
        body,
      }),
      invalidatesTags: ["Fleet"],
    }),
  }),
});

export type ReservationStatus =
  | "pending"
  | "confirmed"
  | "converted"
  | "cancelled"
  | "no_show";

export type ReservationSource = "phone" | "walk_in" | "website" | "ota_partner";

export interface ReservationDto {
  id: string;
  companyId: string;
  branchId: string;
  returnBranchId: string | null;
  reservationNumber: string;
  customerId: string;
  variantId: string;
  allowSimilar: boolean;
  source: ReservationSource;
  partnerName?: string | null;
  externalBookingRef: string | null;
  status: ReservationStatus;
  pickupDate: string;
  pickupTime: string | null;
  returnDate: string;
  returnTime: string | null;
  dailyRate: number;
  totalDays: number;
  estimatedTotal: number;
  convertedContractId: string | null;
  convertedContractNumber?: string | null;
  assignedVehicleId: string | null;
  assignedVehiclePlate?: string | null;
  notes: string | null;
  createdByUserName?: string | null;
  cancelledByUserName?: string | null;
  customerName?: string;
  customerCode?: string;
  customerPhone?: string;
  variantTitle?: string;
  variantCategory?: string | null;
  variantSippCode?: string | null;
  branchName?: string;
  returnBranchName?: string | null;
  currencyCode?: string;
  companyName?: string;
  isPartnerReservation?: boolean;
  createdAt: string;
  updatedAt: string;
}

export const {
  useGetFleetMetricsQuery,
  useListAuditLogsQuery,
  useListInsuranceCompaniesQuery,
  useListInsuranceCompanyPoliciesQuery,
  useCreateInsuranceCompanyMutation,
  useDeleteInsuranceCompanyMutation,
  useGetVehicleLifecycleQuery,
  useSaveVehicleInsuranceMutation,
  useUpdateVehiclePricingMutation,
  useUpdateVariantPricingMutation,
  useApplyVariantListingSetupMutation,
  useAddVehicleMaintenanceMutation,
  useAddVehicleInspectionMutation,
  useToggleVehicleBookableMutation,
  useListCustomersQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useListRentalContractsQuery,
  useGetRentalContractDetailsQuery,
  useCreateRentalContractMutation,
  useSignRentalContractMutation,
  useCompleteRentalContractMutation,
  useCancelRentalContractMutation,
  useExtendRentalContractMutation,
  useListContractVouchersQuery,
  useListContractExtensionsQuery,
  useCreateContractVoucherMutation,
  useSignPurchaseOrderMutation,
  useListVehicleMakesQuery,
  useCreateVehicleMakeMutation,
  useCreateVehicleModelMutation,
  useDeleteVehicleMakeMutation,
  useDeleteVehicleModelMutation,
  useListVehicleColorsQuery,
  useCreateVehicleColorMutation,
  useDeleteVehicleColorMutation,
  useListVehicleBodyStylesQuery,
  useCreateVehicleBodyStyleMutation,
  useDeleteVehicleBodyStyleMutation,
  useListFleetPriceListsQuery,
  useCreateFleetPriceListMutation,
  useUpdateFleetPriceListMutation,
  useDeleteFleetPriceListMutation,
  useListVariantsQuery,
  useCreateVariantMutation,
  useUpdateVariantMutation,
  useDeleteVariantMutation,
  useListVendorsQuery,
  useLazyListVendorsQuery,
  useCreateVendorMutation,
  useUpdateVendorMutation,
  useListPurchaseOrdersQuery,
  useLazyListPurchaseOrdersQuery,
  useCreatePurchaseOrderMutation,
  useUpdatePurchaseOrderStatusMutation,
  useReceiveVehicleMutation,
  useListVehiclesQuery,
  useGetVehicleQuery,
  useGetPurchaseOrderQuery,
  useCreateVehicleMutation,
  useUpdateVehicleMutation,
  useUpdateVehicleStatusMutation,
  useListVehiclePhotosQuery,
  useCreateVehiclePhotoMutation,
  useUploadVehiclePhotoMutation,
  useUpdateVehiclePhotoMutation,
  useReplaceVehiclePhotoMutation,
  useDeleteVehiclePhotoMutation,
  useListRentalInclusionsQuery,
  useCreateRentalInclusionMutation,
  useUpdateRentalInclusionMutation,
  useDeleteRentalInclusionMutation,
  useListDriversQuery,
  useCreateDriverMutation,
  useUpdateDriverMutation,
  useDeleteDriverMutation,
  useListMovementsQuery,
  useDispatchMovementMutation,
  useReceiveMovementMutation,
  useCancelMovementMutation,
  useListReservationsQuery,
  useCreateReservationMutation,
  useUpdateReservationStatusMutation,
  useGetReservationAvailableVehiclesQuery,
  useConvertReservationToContractMutation,
} = fleetApi;
