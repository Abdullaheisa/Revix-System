import type { ActionTokenRecord, ActionTokenType, AuditLogInput, AuditLogRecord, SessionRecord, UserRecord, UserStatus } from "./contracts/auth.ts";
import type { BranchRecord, CompanyBillingStatus, CompanyOperatingMode, CompanyRealResourceMetrics, CompanyRecord, CompanyResourceLimitsRecord, CreateBranchInput, CreateCompanyInput, InsuranceCompanyRecord, PartnerApiKeyRecord, PartnerApiKeyStatus, PlatformCompanyOverviewRow, PlatformCompanyPaymentRecord, PlatformInvoiceRecord, PlatformInvoiceStatus, PlatformServerTelemetry, PlatformUserDetail, PlatformUserOverviewRow, RecordPlatformPaymentInput, UpdateBranchInput, UpdateCompanyInput } from "./contracts/workspace.ts";
import type { CompanyMembershipRecord, CompanyRoleRecord, CreateCompanyMembershipInput, CreateCompanyRoleInput, CreateEmployeeInvitationInput, EmployeeInvitationRecord, UpdateCompanyMembershipInput, UpdateCompanyRoleInput } from "./contracts/team.ts";
import type { CompanyNetworkInvitationRecord, CompanyNetworkLinkRecord, CreateNetworkInvitationInput, CreateNetworkLinkInput, NetworkInvitationStatus, NetworkLinkStatus, NetworkPermittedBranchRecord } from "./contracts/network.ts";
import type { CreateFleetPriceListInput, CreateFleetVehicleInput, CreateRentalInclusionInput, CreateVehicleBodyStyleInput, CreateVehicleColorInput, CreateVehiclePhotoInput, CreateVehicleVariantInput, DriverRecord, FleetPriceListRecord, FleetVehicleFilterOptions, FleetVehicleRecord, FleetVehicleStatus, RentalInclusionRecord, UpdateFleetPriceListInput, UpdateFleetVehicleInput, UpdateRentalInclusionInput, UpdateVehicleVariantInput, VehicleBodyStyleRecord, VehicleCategory, VehicleColorRecord, VehicleInspectionRecord, VehicleInsurancePolicyRecord, VehicleLifecycleProfile, VehicleMaintenanceLogRecord, VehicleMovementRecord, VehiclePhotoRecord, VehicleVariantRecord } from "./contracts/fleet.ts";
import type { ConvertPoToInvoiceInput, CreatePurchaseOrderInput, CreateStandalonePurchaseInvoiceInput, CreateVendorInput, PurchaseInvoiceRecord, PurchaseOrderRecord, PurchaseOrderStatus, ReceiveVehicleFromPoInput, RecordPurchaseInvoicePaymentInput, UpdateVendorInput, VendorCategory, VendorRecord } from "./contracts/purchasing.ts";
import type { BankingOverviewResult, CreateFinanceBankAccountInput, FinanceBankAccountRecord, UpdateFinanceBankAccountInput } from "./contracts/banking.ts";
import type { ChartAccountCategory, ChartAccountDetailResult, CreateFinanceChartAccountInput, FinanceChartAccountRecord, UpdateFinanceChartAccountInput } from "./contracts/coa.ts";
import type {
  ContractVoucherRecord,
  ContractVoucherType,
  CustomerRecord,
  RentalContractRecord,
  ReservationRecord,
  ReservationSource,
  ReservationStatus,
  VoucherPaymentMethod,
} from "./contracts/rentals.ts";

export interface AuthDataStore {
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserById(userId: string): Promise<UserRecord | null>;
  createUser(input: {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserRecord>;
  markUserEmailVerified(userId: string, verifiedAt: Date): Promise<void>;
  updateUserPassword(
    userId: string,
    newPasswordHash: string,
    updatedAt: Date,
  ): Promise<void>;
  updateUserStatus(userId: string, status: UserStatus): Promise<void>;
  updateUserSignature(
    userId: string,
    signatureDataUrl: string | null,
  ): Promise<UserRecord | null>;

  createSession(input: {
    id: string;
    userId: string;
    tokenHash: string;
    ipAddress: string | null;
    userAgent: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord>;
  findActiveSessionByTokenHash(
    tokenHash: string,
    now: Date,
  ): Promise<SessionRecord | null>;
  revokeSessionByTokenHash(tokenHash: string, revokedAt: Date): Promise<void>;
  revokeAllUserSessions(userId: string, revokedAt: Date): Promise<void>;

  createActionToken(input: {
    id: string;
    userId: string;
    tokenType: ActionTokenType;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<ActionTokenRecord>;
  invalidateUnusedActionTokens(
    userId: string,
    tokenType: ActionTokenType,
    consumedAt: Date,
  ): Promise<void>;
  consumeActionToken(
    tokenHash: string,
    tokenType: ActionTokenType,
    now: Date,
  ): Promise<
    | { status: "consumed"; token: ActionTokenRecord }
    | { status: "expired" }
    | { status: "invalid" }
  >;

  findCompanyByOwnerUserId(userId: string): Promise<CompanyRecord | null>;
  findCompanyById(companyId: string): Promise<CompanyRecord | null>;
  createCompany(input: CreateCompanyInput): Promise<CompanyRecord>;
  updateCompany(
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyRecord | null>;
  updateCompanyOperatingMode(
    companyId: string,
    operatingMode: CompanyOperatingMode,
    parentCompanyId?: string | null,
  ): Promise<CompanyRecord | null>;

  // Platform Owner (Super Admin) monitoring & billing status
  listPlatformCompanies(uploadsDir?: string): Promise<PlatformCompanyOverviewRow[]>;
  updateCompanyBillingStatus(
    companyId: string,
    patch: {
      billingStatus?: CompanyBillingStatus;
      trialEndsAt?: Date | null;
      paidUntil?: Date | null;
      billingNotes?: string | null;
    },
  ): Promise<CompanyRecord | null>;
  recordPlatformCompanyPayment(
    input: RecordPlatformPaymentInput,
  ): Promise<{ company: CompanyRecord; payment: PlatformCompanyPaymentRecord } | null>;
  listPlatformCompanyPayments(companyId?: string): Promise<PlatformCompanyPaymentRecord[]>;

  // Platform Owner Console v2: Real metrics, Local Partners, Invoices & Limits
  getPlatformCompanyDetail(
    companyId: string,
    uploadsDir: string,
  ): Promise<{
    overview: PlatformCompanyOverviewRow;
    metrics: CompanyRealResourceMetrics;
    treeMetrics: CompanyRealResourceMetrics | null;
    localCompanies: Array<PlatformCompanyOverviewRow & { metrics: CompanyRealResourceMetrics }>;
    parentCompany: { id: string; name: string } | null;
    limits: CompanyResourceLimitsRecord;
  } | null>;
  getPlatformServerTelemetry(uploadsDir: string): Promise<PlatformServerTelemetry>;
  listPlatformUsers(): Promise<PlatformUserOverviewRow[]>;
  getPlatformUserDetail(userId: string): Promise<PlatformUserDetail | null>;
  listPlatformInvoices(companyId?: string): Promise<PlatformInvoiceRecord[]>;
  createPlatformInvoice(input: {
    id: string;
    companyId: string;
    amount: number;
    currency: string;
    periodMonths: number;
    dueDate: string;
    notes?: string | null;
    createdByUserId?: string | null;
  }): Promise<PlatformInvoiceRecord | null>;
  markPlatformInvoicePaid(input: {
    invoiceId: string;
    paymentMethod: import("./contracts/workspace.ts").PlatformPaymentMethod;
    referenceNo?: string | null;
    notes?: string | null;
    recordedByUserId?: string | null;
  }): Promise<{ invoice: PlatformInvoiceRecord; payment: PlatformCompanyPaymentRecord } | null>;
  updatePlatformInvoiceStatus(
    invoiceId: string,
    status: PlatformInvoiceStatus,
  ): Promise<PlatformInvoiceRecord | null>;
  upsertCompanyResourceLimits(
    companyId: string,
    limits: {
      maxBranches?: number | null;
      maxVehicles?: number | null;
      maxUsers?: number | null;
      maxStorageMb?: number | null;
      maxApiRequestsMonthly?: number | null;
      notes?: string | null;
    },
  ): Promise<CompanyResourceLimitsRecord | null>;

  listBranchesByCompanyId(companyId: string): Promise<BranchRecord[]>;
  findBranchById(branchId: string): Promise<BranchRecord | null>;
  createBranch(input: CreateBranchInput): Promise<BranchRecord>;
  updateBranch(
    branchId: string,
    companyId: string,
    input: UpdateBranchInput,
  ): Promise<BranchRecord | null>;

  // Phase 3: Team Roles, Memberships, Branch Scopes & Invitations
  listCompanyRoles(companyId: string): Promise<CompanyRoleRecord[]>;
  findCompanyRoleById(roleId: string): Promise<CompanyRoleRecord | null>;
  findCompanyRoleByCode(
    companyId: string,
    code: string,
  ): Promise<CompanyRoleRecord | null>;
  createCompanyRole(input: CreateCompanyRoleInput): Promise<CompanyRoleRecord>;
  updateCompanyRole(
    roleId: string,
    companyId: string,
    input: UpdateCompanyRoleInput,
  ): Promise<CompanyRoleRecord | null>;
  deleteCompanyRole(roleId: string, companyId: string): Promise<boolean>;

  findMembershipByUserId(
    userId: string,
  ): Promise<CompanyMembershipRecord | null>;
  findMembershipById(
    membershipId: string,
  ): Promise<CompanyMembershipRecord | null>;
  listCompanyMemberships(companyId: string): Promise<CompanyMembershipRecord[]>;
  createCompanyMembership(
    input: CreateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord>;
  updateCompanyMembership(
    membershipId: string,
    companyId: string,
    input: UpdateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord | null>;

  createEmployeeInvitation(
    input: CreateEmployeeInvitationInput,
  ): Promise<EmployeeInvitationRecord>;
  findInvitationById(
    invitationId: string,
  ): Promise<EmployeeInvitationRecord | null>;
  findInvitationByTokenHash(
    tokenHash: string,
  ): Promise<EmployeeInvitationRecord | null>;
  listCompanyInvitations(companyId: string): Promise<EmployeeInvitationRecord[]>;
  revokePendingInvitationsForEmail(
    companyId: string,
    email: string,
    revokedAt: Date,
  ): Promise<void>;
  revokeInvitationById(
    invitationId: string,
    companyId: string,
    revokedAt: Date,
  ): Promise<EmployeeInvitationRecord | null>;
  markInvitationAccepted(
    invitationId: string,
    acceptedAt: Date,
  ): Promise<void>;

  // Phase 4: Company Network (Main Company <-> Local Partner Companies)
  createNetworkLink(
    input: CreateNetworkLinkInput,
  ): Promise<CompanyNetworkLinkRecord>;
  findNetworkLinkById(linkId: string): Promise<CompanyNetworkLinkRecord | null>;
  findNetworkLink(
    mainCompanyId: string,
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord | null>;
  listNetworkLinksForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]>;
  listNetworkLinksForLocal(
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]>;
  updateNetworkLinkStatus(
    linkId: string,
    status: NetworkLinkStatus,
  ): Promise<CompanyNetworkLinkRecord | null>;
  deleteNetworkLink(linkId: string): Promise<void>;

  setNetworkPermittedBranches(
    linkId: string,
    localCompanyId: string,
    branchIds: string[],
  ): Promise<NetworkPermittedBranchRecord[]>;
  listNetworkPermittedBranches(
    linkId: string,
  ): Promise<NetworkPermittedBranchRecord[]>;

  createNetworkInvitation(
    input: CreateNetworkInvitationInput,
  ): Promise<CompanyNetworkInvitationRecord>;
  findNetworkInvitationById(
    invitationId: string,
  ): Promise<CompanyNetworkInvitationRecord | null>;
  findNetworkInvitationByTokenHash(
    tokenHash: string,
  ): Promise<CompanyNetworkInvitationRecord | null>;
  listNetworkInvitationsForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkInvitationRecord[]>;
  updateNetworkInvitationStatus(
    invitationId: string,
    status: NetworkInvitationStatus,
    acceptedAt?: Date,
  ): Promise<CompanyNetworkInvitationRecord | null>;

  // Phase 5: Fleet & Purchasing Data Access
  createVehicleVariant(
    input: CreateVehicleVariantInput,
  ): Promise<VehicleVariantRecord>;
  findVehicleVariantById(
    variantId: string,
  ): Promise<VehicleVariantRecord | null>;
  listVehicleVariants(
    companyId: string,
    filter?: { category?: VehicleCategory; search?: string },
  ): Promise<VehicleVariantRecord[]>;
  updateVehicleVariant(
    variantId: string,
    input: UpdateVehicleVariantInput,
  ): Promise<VehicleVariantRecord | null>;
  deleteVehicleVariant(variantId: string): Promise<boolean>;

  createVendor(input: CreateVendorInput): Promise<VendorRecord>;
  findVendorById(vendorId: string): Promise<VendorRecord | null>;
  listVendors(
    companyId: string,
    filter?: { category?: VendorCategory; search?: string },
  ): Promise<VendorRecord[]>;
  updateVendor(
    vendorId: string,
    input: UpdateVendorInput,
  ): Promise<VendorRecord | null>;

  createPurchaseOrder(
    input: CreatePurchaseOrderInput,
  ): Promise<PurchaseOrderRecord>;
  findPurchaseOrderById(poId: string): Promise<PurchaseOrderRecord | null>;
  listPurchaseOrders(
    companyId: string,
    filter?: {
      branchId?: string;
      vendorId?: string;
      status?: PurchaseOrderStatus;
    },
  ): Promise<PurchaseOrderRecord[]>;
  updatePurchaseOrderStatus(
    poId: string,
    status: PurchaseOrderStatus,
    approvedByUserId?: string,
  ): Promise<PurchaseOrderRecord | null>;
  receiveVehicleFromPo(
    input: ReceiveVehicleFromPoInput,
  ): Promise<{ vehicle: FleetVehicleRecord; po: PurchaseOrderRecord }>;

  createFleetVehicle(
    input: CreateFleetVehicleInput,
  ): Promise<FleetVehicleRecord>;
  findFleetVehicleById(vehicleId: string): Promise<FleetVehicleRecord | null>;
  findFleetVehicleByVin(
    companyId: string,
    vin: string,
  ): Promise<FleetVehicleRecord | null>;
  findFleetVehicleByLicensePlate(
    companyId: string,
    licensePlate: string,
  ): Promise<FleetVehicleRecord | null>;
  listFleetVehicles(
    companyId: string,
    filter?: FleetVehicleFilterOptions,
    permittedBranchIds?: string[],
  ): Promise<FleetVehicleRecord[]>;
  updateFleetVehicle(
    vehicleId: string,
    input: UpdateFleetVehicleInput,
  ): Promise<FleetVehicleRecord | null>;
  updateFleetVehicleStatus(
    vehicleId: string,
    status: FleetVehicleStatus,
  ): Promise<FleetVehicleRecord | null>;

  // Vehicle Photos Library
  createVehiclePhoto(input: CreateVehiclePhotoInput): Promise<VehiclePhotoRecord>;
  getVehiclePhotoById(id: string): Promise<VehiclePhotoRecord | null>;
  listVehiclePhotos(companyId: string, search?: string): Promise<VehiclePhotoRecord[]>;
  updateVehiclePhoto(
    id: string,
    input: { vehicleName?: string; photoUrl?: string; category?: string },
  ): Promise<VehiclePhotoRecord | null>;
  deleteVehiclePhoto(id: string): Promise<boolean>;

  // Rental Inclusions (What is Included)
  createRentalInclusion(input: CreateRentalInclusionInput): Promise<RentalInclusionRecord>;
  getRentalInclusionById(id: string): Promise<RentalInclusionRecord | null>;
  listRentalInclusions(companyId: string, search?: string, activeOnly?: boolean): Promise<RentalInclusionRecord[]>;
  updateRentalInclusion(id: string, input: UpdateRentalInclusionInput): Promise<RentalInclusionRecord | null>;
  deleteRentalInclusion(id: string): Promise<boolean>;
  signPurchaseOrder(
    poId: string,
    signatureDataUrl: string,
    signedByName: string,
  ): Promise<PurchaseOrderRecord | null>;
  listPurchaseInvoices(
    companyId: string,
    filter?: { branchId?: string; vendorId?: string; status?: string },
  ): Promise<PurchaseInvoiceRecord[]>;
  findPurchaseInvoiceByPoId(poId: string): Promise<PurchaseInvoiceRecord | null>;
  recordPurchaseInvoicePayment(
    input: RecordPurchaseInvoicePaymentInput,
  ): Promise<PurchaseInvoiceRecord | null>;
  convertPurchaseOrderToInvoice(
    input: ConvertPoToInvoiceInput,
  ): Promise<PurchaseInvoiceRecord>;
  createPurchaseInvoice(
    input: CreateStandalonePurchaseInvoiceInput,
  ): Promise<PurchaseInvoiceRecord>;
  issuePurchaseInvoice(
    invoiceId: string,
    companyId: string,
  ): Promise<PurchaseInvoiceRecord | null>;

  // Finance Banking Accounts
  listBankAccounts(
    companyId: string,
    filter?: { accountType?: "bank" | "credit_card"; activeOnly?: boolean },
  ): Promise<FinanceBankAccountRecord[]>;
  createBankAccount(
    input: CreateFinanceBankAccountInput,
  ): Promise<FinanceBankAccountRecord>;
  updateBankAccount(
    companyId: string,
    accountId: string,
    input: UpdateFinanceBankAccountInput,
  ): Promise<FinanceBankAccountRecord | null>;
  deleteBankAccount(companyId: string, accountId: string): Promise<boolean>;
  getBankingOverview(
    companyId: string,
    options?: { days?: number; accountId?: string },
  ): Promise<BankingOverviewResult>;

  // Finance Chart of Accounts
  listChartAccounts(
    companyId: string,
    filter?: { category?: ChartAccountCategory; activeOnly?: boolean },
  ): Promise<FinanceChartAccountRecord[]>;
  createChartAccount(
    input: CreateFinanceChartAccountInput,
  ): Promise<FinanceChartAccountRecord>;
  updateChartAccount(
    companyId: string,
    accountId: string,
    input: UpdateFinanceChartAccountInput,
  ): Promise<FinanceChartAccountRecord | null>;
  deleteChartAccount(companyId: string, accountId: string): Promise<boolean>;
  getChartAccountDetail(
    companyId: string,
    accountId: string,
  ): Promise<ChartAccountDetailResult | null>;

  // Vehicle Makes & Models Catalog
  listVehicleMakes(companyId: string): Promise<
    Array<{
      id: string;
      companyId: string;
      name: string;
      models: Array<{ id: string; makeId: string; name: string }>;
    }>
  >;
  createVehicleMake(
    companyId: string,
    name: string,
  ): Promise<{
    id: string;
    companyId: string;
    name: string;
    models: Array<{ id: string; makeId: string; name: string }>;
  }>;
  createVehicleModel(
    companyId: string,
    makeId: string,
    name: string,
  ): Promise<{ id: string; makeId: string; name: string }>;
  deleteVehicleMake(companyId: string, makeId: string): Promise<boolean>;
  deleteVehicleModel(companyId: string, modelId: string): Promise<boolean>;

  // Fleet Master Catalogs (Colors, Body Styles, Spot Price Lists)
  listVehicleColors(companyId: string): Promise<VehicleColorRecord[]>;
  createVehicleColor(input: CreateVehicleColorInput): Promise<VehicleColorRecord>;
  deleteVehicleColor(companyId: string, colorId: string): Promise<boolean>;

  listVehicleBodyStyles(companyId: string): Promise<VehicleBodyStyleRecord[]>;
  createVehicleBodyStyle(input: CreateVehicleBodyStyleInput): Promise<VehicleBodyStyleRecord>;
  deleteVehicleBodyStyle(companyId: string, styleId: string): Promise<boolean>;

  listFleetPriceLists(companyId: string): Promise<FleetPriceListRecord[]>;
  createFleetPriceList(input: CreateFleetPriceListInput): Promise<FleetPriceListRecord>;
  updateFleetPriceList(
    companyId: string,
    priceListId: string,
    input: UpdateFleetPriceListInput,
  ): Promise<FleetPriceListRecord | null>;
  deleteFleetPriceList(companyId: string, priceListId: string): Promise<boolean>;

  // Insurance Companies & Vehicle Lifecycle
  listInsuranceCompanies(companyId: string): Promise<InsuranceCompanyRecord[]>;
  listInsurancePoliciesByInsuranceCompany(
    companyId: string,
    insuranceCompanyId: string,
  ): Promise<
    Array<{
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
    }>
  >;
  createInsuranceCompany(input: {
    companyId: string;
    name: string;
    contactPerson?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  }): Promise<InsuranceCompanyRecord>;
  deleteInsuranceCompany(companyId: string, id: string): Promise<boolean>;
  getVehicleLifecycleProfile(
    companyId: string,
    vehicleId: string,
  ): Promise<VehicleLifecycleProfile>;
  upsertVehicleInsurancePolicy(input: {
    companyId: string;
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
  }): Promise<VehicleInsurancePolicyRecord>;
  updateVehiclePricingTiers(
    companyId: string,
    vehicleId: string,
    input: {
      dailyRate1to2: number;
      dailyRate3to7: number;
      dailyRate8Plus: number;
      damageExcess: number;
      securityDeposit?: number;
      mileagePolicy: "unlimited" | "limited";
      dailyKmLimit: number;
      extraKmRate: number;
    },
  ): Promise<FleetVehicleRecord | null>;
  updateVariantPricingTiers(
    companyId: string,
    variantId: string,
    input: {
      dailyRate1to2: number;
      dailyRate3to7: number;
      dailyRate8Plus: number;
      damageExcess: number;
      securityDeposit?: number;
      mileagePolicy?: "unlimited" | "limited";
      dailyKmLimit?: number;
      extraKmRate?: number;
      branchIds?: string[];
      unassignedOnly?: boolean;
    },
  ): Promise<{ updatedCount: number }>;
  applyVariantListingSetup(
    companyId: string,
    variantId: string,
    input: {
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
      branchIds?: string[];
    },
  ): Promise<{ updatedCount: number }>;
  addVehicleMaintenanceLog(input: {
    companyId: string;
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
    createdByUserId?: string | null;
  }): Promise<VehicleMaintenanceLogRecord>;
  addVehicleInspection(input: {
    companyId: string;
    vehicleId: string;
    inspectionType: string;
    bookingRef?: string | null;
    customerName?: string | null;
    odometerKm: number;
    hasAccident: boolean;
    accidentNotes?: string | null;
    inspectedBy?: string | null;
    damagePoints: Array<{
      zoneKey: string;
      severity: string;
      description?: string | null;
      repairCost?: number;
    }>;
  }): Promise<VehicleInspectionRecord>;

  // Phase 2: Bookable Fleet, Customers & Rental Contracts
  toggleFleetVehicleBookable(
    companyId: string,
    vehicleId: string,
    isBookable: boolean,
  ): Promise<FleetVehicleRecord | null>;
  listCustomers(companyId: string): Promise<CustomerRecord[]>;
  createCustomer(input: {
    companyId: string;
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
    source?: string;
    partnerKeyId?: string | null;
    partnerName?: string | null;
  }): Promise<CustomerRecord>;
  updateCustomer(
    companyId: string,
    customerId: string,
    input: {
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
    },
  ): Promise<CustomerRecord | null>;
  deleteCustomer(companyId: string, customerId: string): Promise<boolean>;
  listRentalContracts(companyId: string): Promise<RentalContractRecord[]>;
  createRentalContract(input: {
    companyId: string;
    branchId: string;
    vehicleId: string;
    customerId: string;
    startDate: string;
    endDate: string;
    returnTime?: string | null;
    pickupOdometer: number;
    dailyRate: number;
    totalDays: number;
    subtotal: number;
    discount?: number;
    insuranceFee?: number;
    extraCharges?: number;
    totalAmount: number;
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
    createdByUserId?: string | null;
  }): Promise<RentalContractRecord>;
  signRentalContract(
    companyId: string,
    contractId: string,
    signatureDataUrl: string,
  ): Promise<RentalContractRecord | null>;
  completeRentalContract(
    companyId: string,
    contractId: string,
    input: {
      returnOdometer: number;
      returnedAt?: string | null;
      actualDays?: number;
      extraCharges?: number;
      paidAmount?: number;
      returnCondition?: string | null;
      notes?: string | null;
      receivedByUserId?: string | null;
      returnContractImageUrl?: string | null;
    },
  ): Promise<RentalContractRecord | null>;
  cancelRentalContract(
    companyId: string,
    contractId: string,
    cancelledByUserId?: string | null,
  ): Promise<RentalContractRecord | null>;
  extendRentalContract(
    companyId: string,
    contractId: string,
    input: {
      startDate?: string;
      addedDays?: number;
      endDate: string;
      dailyRate?: number;
      totalDays: number;
      subtotal: number;
      totalAmount: number;
      extensionCost?: number;
      notes?: string | null;
      createdByUserId?: string | null;
    },
  ): Promise<RentalContractRecord | null>;
  listContractExtensions(
    companyId: string,
    contractId: string,
  ): Promise<import("./contracts/rentals.ts").ContractExtensionRecord[]>;
  listContractVouchers(
    companyId: string,
    contractId: string,
  ): Promise<ContractVoucherRecord[]>;
  createContractVoucher(input: {
    companyId: string;
    branchId: string | null;
    contractId: string;
    voucherType: ContractVoucherType;
    amount: number;
    currencyCode: string;
    paymentMethod: VoucherPaymentMethod;
    paymentDate: string;
    referenceNo?: string | null;
    bankName?: string | null;
    description?: string | null;
    createdByUserId?: string | null;
  }): Promise<ContractVoucherRecord>;
  listReservations(
    companyId: string,
    options?: { includeNetwork?: boolean },
  ): Promise<ReservationRecord[]>;
  findReservationById(companyId: string, reservationId: string): Promise<ReservationRecord | null>;
  createReservation(input: {
    companyId: string;
    branchId: string;
    returnBranchId?: string | null;
    customerId: string;
    variantId: string;
    allowSimilar: boolean;
    source: ReservationSource;
    partnerKeyId?: string | null;
    partnerName?: string | null;
    externalBookingRef?: string | null;
    externalMetadata?: Record<string, unknown> | null;
    status: ReservationStatus;
    pickupDate: string;
    pickupTime?: string | null;
    returnDate: string;
    returnTime?: string | null;
    dailyRate: number;
    totalDays: number;
    estimatedTotal: number;
    notes?: string | null;
    createdByUserId?: string | null;
  }): Promise<ReservationRecord>;
  updateReservationStatus(
    companyId: string,
    reservationId: string,
    status: ReservationStatus,
    cancelledByUserId?: string | null,
  ): Promise<ReservationRecord | null>;
  markReservationConverted(
    companyId: string,
    reservationId: string,
    contractId: string,
    vehicleId: string,
  ): Promise<ReservationRecord | null>;

  recordAuditLog(input: AuditLogInput): Promise<void>;
  listAuditLogs(
    companyId: string,
    filter?: {
      entityType?: string;
      entityId?: string;
      actorUserId?: string;
      limit?: number;
    },
  ): Promise<AuditLogRecord[]>;

  // Drivers & Vehicle Movements
  listDrivers(companyId: string): Promise<DriverRecord[]>;
  createDriver(input: {
    companyId: string;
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
    createdByUserId?: string | null;
  }): Promise<DriverRecord>;
  updateDriver(
    companyId: string,
    driverId: string,
    input: {
      fullName: string;
      phonePrimary: string;
      phoneSecondary?: string | null;
      email?: string | null;
      licenseNumber: string;
      licenseIssueDate: string;
      licenseExpiryDate: string;
      passportNumber?: string | null;
      address?: string | null;
      status?: "active" | "inactive";
    },
  ): Promise<DriverRecord | null>;
  deleteDriver(companyId: string, driverId: string): Promise<boolean>;

  listVehicleMovements(
    companyId: string,
    filter?: { vehicleId?: string; status?: string; toBranchId?: string },
  ): Promise<VehicleMovementRecord[]>;
  dispatchVehicleMovement(input: {
    companyId: string;
    vehicleId: string;
    fromBranchId?: string | null;
    toBranchId: string;
    driverId: string;
    dispatchOdometerKm: number;
    dispatchedByUserId?: string | null;
    dispatchedByName?: string | null;
    notes?: string | null;
  }): Promise<VehicleMovementRecord>;
  receiveVehicleMovement(
    companyId: string,
    movementId: string,
    input: {
      arrivalOdometerKm: number;
      receivedByUserId?: string | null;
      receivedByName?: string | null;
      notes?: string | null;
    },
  ): Promise<VehicleMovementRecord | null>;
  cancelVehicleMovement(companyId: string, movementId: string): Promise<VehicleMovementRecord | null>;

  ensureCompanyPartnerSlug(companyId: string): Promise<string>;
  findCompanyByPartnerSlug(slug: string): Promise<CompanyRecord | null>;
  listPartnerApiKeys(companyId: string): Promise<PartnerApiKeyRecord[]>;
  createPartnerApiKey(input: {
    companyId: string;
    partnerName: string;
    partnerWebsiteUrl: string;
    partnerEmail?: string | null;
    keyPrefix: string;
    keyHash: string;
    scopes?: string[];
    createdByUserId?: string | null;
  }): Promise<PartnerApiKeyRecord>;
  findPartnerApiKeyByHash(keyHash: string): Promise<PartnerApiKeyRecord | null>;
  updatePartnerApiKeyStatus(
    companyId: string,
    keyId: string,
    status: PartnerApiKeyStatus,
  ): Promise<PartnerApiKeyRecord | null>;
  recordPartnerApiKeyUsage(keyId: string): Promise<void>;

  // Storeback (Company White-label Booking Websites)
  getCompanyWebsite(
    companyId: string,
  ): Promise<import("./contracts/storefront.ts").CompanyWebsiteRecord | null>;
  upsertCompanyWebsite(
    companyId: string,
    input: import("./contracts/storefront.ts").UpsertCompanyWebsiteInput,
  ): Promise<import("./contracts/storefront.ts").CompanyWebsiteRecord>;
  findEnabledWebsiteBySlug(
    slug: string,
  ): Promise<import("./contracts/storefront.ts").CompanyWebsiteRecord | null>;
  findEnabledWebsiteByDomain(
    domain: string,
  ): Promise<import("./contracts/storefront.ts").CompanyWebsiteRecord | null>;
  findStorefrontCustomerByEmail(
    websiteId: string,
    email: string,
  ): Promise<import("./contracts/storefront.ts").StorefrontCustomerRecord | null>;
  findStorefrontCustomerById(
    websiteId: string,
    customerId: string,
  ): Promise<import("./contracts/storefront.ts").StorefrontCustomerRecord | null>;
  createStorefrontCustomer(input: {
    websiteId: string;
    fullName: string;
    email: string;
    phone?: string | null;
    passwordHash: string;
  }): Promise<import("./contracts/storefront.ts").StorefrontCustomerRecord>;
  createStorefrontCustomerSession(input: {
    customerId: string;
    websiteId: string;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<import("./contracts/storefront.ts").StorefrontCustomerSessionRecord>;
  findActiveStorefrontCustomerSessionByTokenHash(
    tokenHash: string,
    now: Date,
  ): Promise<import("./contracts/storefront.ts").StorefrontCustomerSessionRecord | null>;
  revokeStorefrontCustomerSessionByTokenHash(
    tokenHash: string,
    revokedAt: Date,
  ): Promise<void>;
  listStorefrontExtras(
    websiteId: string,
    options?: { activeOnly?: boolean },
  ): Promise<import("./contracts/storefront.ts").StorefrontExtraRecord[]>;
  createStorefrontExtra(
    input: import("./contracts/storefront.ts").CreateStorefrontExtraInput,
  ): Promise<import("./contracts/storefront.ts").StorefrontExtraRecord>;
  updateStorefrontExtra(
    websiteId: string,
    extraId: string,
    input: import("./contracts/storefront.ts").UpdateStorefrontExtraInput,
  ): Promise<import("./contracts/storefront.ts").StorefrontExtraRecord | null>;
  deleteStorefrontExtra(websiteId: string, extraId: string): Promise<boolean>;
}

export type * from "./contracts/auth.ts";
export type * from "./contracts/workspace.ts";
export type * from "./contracts/team.ts";
export type * from "./contracts/network.ts";
export type * from "./contracts/fleet.ts";
export type * from "./contracts/purchasing.ts";
export type * from "./contracts/banking.ts";
export type * from "./contracts/coa.ts";
export type * from "./contracts/rentals.ts";
export type * from "./contracts/storefront.ts";
