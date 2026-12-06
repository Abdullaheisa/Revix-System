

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

export interface VendorRecord {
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
  paymentTermsType: PaymentTermsType;
  paymentTermsConfig: string | null;
  status: VendorStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateVendorInput {
  id?: string;
  companyId: string;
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

export interface UpdateVendorInput {
  name?: string;
  legalName?: string | null;
  category?: VendorCategory;
  contactPerson?: string;
  phone?: string;
  email?: string | null;
  countryCode?: string;
  city?: string;
  address?: string | null;
  taxNumber?: string | null;
  commercialRegister?: string | null;
  bankName?: string | null;
  iban?: string | null;
  paymentTermsDays?: number;
  paymentTermsType?: PaymentTermsType;
  paymentTermsConfig?: string | null;
  status?: VendorStatus;
}

export type PurchaseOrderStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "partially_received"
  | "completed"
  | "cancelled";

export interface PurchaseOrderItemRecord {
  id: string;
  assetCode?: string | null;
  purchaseOrderId: string;
  variantId: string;
  quantity: number;
  unitPrice: number;
  receivedCount: number;
  vin?: string | null;
  color?: string | null;
  notes: string | null;
  createdAt: Date;
}

export interface PurchaseOrderRecord {
  id: string;
  companyId: string;
  branchId: string | null;
  vendorId: string;
  poNumber: string;
  status: PurchaseOrderStatus;
  orderDate: string; // YYYY-MM-DD
  expectedDeliveryDate: string | null;
  currency: string;
  totalAmount: number;
  upfrontPaid: number;
  remainingAmount: number;
  installmentsCount: number;
  notes: string | null;
  createdByUserId: string | null;
  createdByUserName?: string | null;
  approvedByUserId: string | null;
  approvedByUserName?: string | null;
  approvedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  items?: PurchaseOrderItemRecord[];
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
  signedAt?: Date | null;
  invoice?: PurchaseInvoiceRecord | null;
}

export type PurchaseInvoiceStatus =
  | "draft"
  | "pending_approval"
  | "unpaid"
  | "partially_paid"
  | "paid"
  | "cancelled";

export type InvoiceDiscountType = "percent" | "fixed";

export interface PurchaseInvoicePaymentRecord {
  id: string;
  purchaseInvoiceId: string;
  companyId: string;
  amount: number;
  currency: string;
  paymentMethod: string;
  bankAccountCode?: string | null;
  referenceNo: string | null;
  paidAt: string;
  notes: string | null;
  recordedByUserId: string | null;
  createdAt: Date;
}

export interface PurchaseInvoiceRecord {
  id: string;
  companyId: string;
  branchId: string | null;
  purchaseOrderId: string | null;
  poNumber?: string;
  poStatus?: PurchaseOrderStatus;
  vendorId: string;
  vendorName?: string;
  branchName?: string | null;
  invoiceNumber: string;
  vendorInvoiceRef: string | null;
  subject?: string | null;
  issueDate: string;
  dueDate: string | null;
  currency: string;
  subtotalAmount?: number;
  discountType?: InvoiceDiscountType;
  discountValue?: number;
  discountAmount?: number;
  taxRate?: number;
  taxAmount?: number;
  adjustmentAmount?: number;
  adjustmentLabel?: string | null;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentTermsSummary: string | null;
  status: PurchaseInvoiceStatus;
  notes: string | null;
  termsAndConditions?: string | null;
  attachmentName?: string | null;
  attachmentDataUrl?: string | null;
  payableAccountCode?: string | null;
  expenseAccountCode?: string | null;
  adjustmentAccountCode?: string | null;
  createdByUserId: string | null;
  createdByUserName?: string | null;
  payments?: PurchaseInvoicePaymentRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface RecordPurchaseInvoicePaymentInput {
  invoiceId: string;
  companyId: string;
  amount: number;
  paymentMethod?: string;
  bankAccountCode?: string | null;
  referenceNo?: string | null;
  paidAt?: string;
  notes?: string | null;
  recordedByUserId?: string | null;
}

export interface CreateStandalonePurchaseInvoiceInput {
  companyId: string;
  branchId?: string | null;
  vendorId: string;
  currency?: string;
  subtotalAmount: number;
  vendorInvoiceRef?: string | null;
  subject?: string | null;
  issueDate?: string;
  dueDate?: string | null;
  discountType?: InvoiceDiscountType;
  discountValue?: number;
  taxRate?: number;
  adjustmentAmount?: number;
  adjustmentLabel?: string | null;
  upfrontPaid?: number;
  installmentsCount?: number;
  paymentTermsSummary?: string | null;
  notes?: string | null;
  termsAndConditions?: string | null;
  attachmentName?: string | null;
  attachmentDataUrl?: string | null;
  payableAccountCode?: string | null;
  expenseAccountCode?: string | null;
  adjustmentAccountCode?: string | null;
  saveAsDraft?: boolean;
  markAsPaid?: boolean;
  paymentMethod?: string;
  bankAccountCode?: string | null;
  paymentReferenceNo?: string | null;
  createdByUserId?: string | null;
}

export interface ConvertPoToInvoiceInput {
  purchaseOrderId: string;
  companyId: string;
  vendorInvoiceRef?: string | null;
  subject?: string | null;
  issueDate?: string;
  dueDate?: string | null;
  discountType?: InvoiceDiscountType;
  discountValue?: number;
  taxRate?: number;
  adjustmentAmount?: number;
  adjustmentLabel?: string | null;
  upfrontPaid?: number;
  installmentsCount?: number;
  paymentTermsSummary?: string | null;
  notes?: string | null;
  termsAndConditions?: string | null;
  attachmentName?: string | null;
  attachmentDataUrl?: string | null;
  payableAccountCode?: string | null;
  expenseAccountCode?: string | null;
  adjustmentAccountCode?: string | null;
  saveAsDraft?: boolean;
  markAsPaid?: boolean;
  paymentMethod?: string;
  bankAccountCode?: string | null;
  paymentReferenceNo?: string | null;
  createdByUserId?: string | null;
}

export interface CreatePurchaseOrderItemInput {
  assetCode?: string | null;
  variantId: string;
  quantity: number;
  unitPrice: number;
  vin?: string | null;
  color?: string | null;
  notes?: string | null;
}

export interface CreatePurchaseOrderInput {
  id?: string;
  companyId: string;
  branchId?: string | null;
  vendorId: string;
  poNumber?: string;
  orderDate?: string;
  expectedDeliveryDate?: string | null;
  currency?: string;
  totalAmount?: number;
  upfrontPaid?: number;
  installmentsCount?: number;
  vendorInvoiceRef?: string | null;
  invoiceDueDate?: string | null;
  paymentTermsSummary?: string | null;
  notes?: string | null;
  createdByUserId?: string | null;
  items: CreatePurchaseOrderItemInput[];
}

export interface ReceiveVehicleFromPoInput {
  purchaseOrderId: string;
  itemId: string;
  branchId?: string | null;
  createdByUserId?: string | null;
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
