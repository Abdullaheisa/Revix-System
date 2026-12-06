import { z } from "zod";

export const createVariantSchema = z.object({
  make: z.string().trim().min(1).max(60),
  model: z.string().trim().min(1).max(60),
  modelYear: z.number().int().min(1990).max(2040),
  trim: z.string().trim().max(60).optional(),
  category: z.string().trim().min(1).max(30),
  transmission: z.enum(["automatic", "manual"]).optional(),
  fuelType: z.enum(["petrol", "diesel", "hybrid", "electric"]).optional(),
  seatingCapacity: z.number().int().min(1).max(30).optional(),
  sippCode: z.string().trim().max(8).optional(),
});

export const updateVariantSchema = createVariantSchema.partial().extend({
  status: z.enum(["active", "archived"]).optional(),
});

export const createVendorSchema = z.object({
  name: z.string().trim().min(1).max(120),
  legalName: z.string().trim().max(150).nullable().optional(),
  category: z.enum(["dealership", "leasing", "auction", "maintenance_parts"]).optional(),
  contactPerson: z.string().trim().min(1).max(100),
  phone: z
    .string()
    .trim()
    .min(6)
    .max(30)
    .regex(/^[+\d\s().-]{6,30}$/, "Invalid phone number")
    .refine((v) => v.replace(/\D/g, "").length >= 6, "Phone must contain at least 6 digits"),
  email: z.string().trim().email().max(254).nullable().optional(),
  countryCode: z.string().trim().min(2).max(3),
  city: z.string().trim().min(1).max(80),
  address: z.string().trim().max(300).nullable().optional(),
  taxNumber: z.string().trim().max(60).nullable().optional(),
  commercialRegister: z.string().trim().max(60).nullable().optional(),
  bankName: z.string().trim().max(100).nullable().optional(),
  iban: z.string().trim().max(60).nullable().optional(),
  paymentTermsDays: z.number().int().min(0).max(1080).optional(),
  paymentTermsType: z.enum(["cash", "net_terms", "installments", "milestones"]).optional(),
  paymentTermsConfig: z.string().trim().max(100).nullable().optional(),
});

export const updateVendorSchema = createVendorSchema.partial().extend({
  status: z.enum(["active", "inactive"]).optional(),
});

export const createPoItemSchema = z.object({
  variantId: z.string().uuid(),
  quantity: z.number().int().min(1).max(500),
  unitPrice: z.number().positive(),
  vin: z.string().trim().min(1, "VIN / Chassis number is required").max(40),
  color: z.string().trim().min(1, "Color is required").max(40),
  notes: z.string().trim().max(300).nullable().optional(),
});

export const createPurchaseOrderSchema = z.object({
  branchId: z.string().uuid().nullable().optional(),
  vendorId: z.string().uuid(),
  poNumber: z.string().trim().max(40).optional(),
  orderDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  expectedDeliveryDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  currency: z.string().trim().max(10).optional(),
  totalAmount: z.number().min(0).optional(),
  upfrontPaid: z.number().min(0).optional(),
  installmentsCount: z.number().int().min(1).max(60).optional(),
  vendorInvoiceRef: z.string().trim().max(120).nullable().optional(),
  invoiceDueDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  paymentTermsSummary: z.string().trim().max(500).nullable().optional(),
  notes: z.string().trim().max(2000).nullable().optional(),
  items: z.array(createPoItemSchema).min(1),
});

export const recordPurchaseInvoicePaymentSchema = z.object({
  amount: z.number().positive(),
  paymentMethod: z
    .enum(["cash", "knet", "link", "bank_transfer", "cheque", "check", "card", "instapay"])
    .default("bank_transfer"),
  bankAccountCode: z.string().trim().max(64).nullable().optional(),
  referenceNo: z.string().trim().max(120).nullable().optional(),
  paidAt: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().trim().max(500).nullable().optional(),
});

export const convertPoToInvoiceSchema = z.object({
  vendorInvoiceRef: z.string().trim().max(120).nullable().optional(),
  subject: z.string().trim().max(255).nullable().optional(),
  issueDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  dueDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  discountType: z.enum(["percent", "fixed"]).optional(),
  discountValue: z.number().min(0).optional(),
  taxRate: z.number().min(0).max(100).optional(),
  adjustmentAmount: z.number().optional(),
  adjustmentLabel: z.string().trim().max(120).nullable().optional(),
  upfrontPaid: z.number().min(0).optional(),
  installmentsCount: z.number().int().min(1).max(60).optional(),
  paymentTermsSummary: z.string().trim().max(500).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  termsAndConditions: z.string().trim().max(2000).nullable().optional(),
  attachmentName: z.string().trim().max(255).nullable().optional(),
  attachmentDataUrl: z.string().max(8_000_000).nullable().optional(),
  payableAccountCode: z.string().trim().max(64).nullable().optional(),
  expenseAccountCode: z.string().trim().max(64).nullable().optional(),
  adjustmentAccountCode: z.string().trim().max(64).nullable().optional(),
  saveAsDraft: z.boolean().optional(),
  markAsPaid: z.boolean().optional(),
  paymentMethod: z
    .enum(["cash", "knet", "link", "bank_transfer", "cheque", "check", "card", "instapay"])
    .optional(),
  bankAccountCode: z.string().trim().max(64).nullable().optional(),
  paymentReferenceNo: z.string().trim().max(120).nullable().optional(),
});

export const createStandalonePurchaseInvoiceSchema = convertPoToInvoiceSchema.extend({
  purchaseOrderId: z.string().uuid().nullable().optional(),
  vendorId: z.string().uuid().optional(),
  branchId: z.string().uuid().nullable().optional(),
  currency: z.string().trim().min(2).max(10).optional(),
  subtotalAmount: z.number().min(0).optional(),
});

export const sendPurchaseInvoiceEmailSchema = z.object({
  toEmail: z.string().trim().email().optional(),
  toEmails: z.array(z.string().trim().email()).min(1).max(10).optional(),
  customMessage: z.string().trim().max(1000).nullable().optional(),
  pdfBase64: z.string().min(10).max(10_000_000),
  pdfFilename: z.string().trim().max(120).optional(),
  invoiceUrl: z.string().trim().max(500).optional(),
  locale: z.enum(["en", "ar"]).optional(),
}).refine((d) => Boolean(d.toEmail) || (Array.isArray(d.toEmails) && d.toEmails.length > 0), {
  message: "At least one recipient email is required.",
});

export const updatePoStatusSchema = z.object({
  status: z.enum([
    "draft",
    "pending_approval",
    "approved",
    "partially_received",
    "completed",
    "cancelled",
  ]),
});

export const receiveVehicleSchema = z.object({
  itemId: z.string().uuid(),
  branchId: z.string().uuid().nullable().optional(),
  vin: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .regex(/^[A-Za-z0-9-]{4,40}$/, "VIN must contain only letters, numbers, and hyphens"),
  licensePlate: z.string().trim().min(1).max(30),
  keyNumber: z.string().trim().max(20).nullable().optional(),
  color: z.string().trim().min(1).max(40),
  mileageOdometer: z.number().int().min(0).optional(),
  isBookable: z.boolean().optional(),
  insuranceExpiry: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  inServiceDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insuranceCompanyId: z.string().uuid().nullable().optional(),
  insuranceProviderName: z.string().trim().max(150).nullable().optional(),
  insurancePolicyNumber: z.string().trim().max(100).nullable().optional(),
  insuranceCoverageType: z.string().trim().max(50).nullable().optional(),
  insuranceStartDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insurancePremiumAmount: z.number().min(0).optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  photoUrl: z.string().trim().nullable().optional(),
  locationType: z.string().trim().max(50).optional(),
  fuelPolicy: z.string().trim().max(50).optional(),
  instantConfirmation: z.boolean().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  deliveryPolicy: z.string().trim().max(1000).nullable().optional(),
  dailyRate1to2: z.number().min(0).optional(),
  dailyRate3to7: z.number().min(0).optional(),
  dailyRate8Plus: z.number().min(0).optional(),
  damageExcess: z.number().min(0).optional(),
  mileagePolicy: z.enum(["unlimited", "limited"]).optional(),
  dailyKmLimit: z.number().int().min(0).nullable().optional(),
  extraKmRate: z.number().min(0).nullable().optional(),
  inclusions: z.array(z.string().trim()).optional(),
  seats: z.number().int().min(1).max(60).optional(),
  doors: z.number().int().min(2).max(8).optional(),
  airConditioning: z.boolean().optional(),
  fuelType: z.string().trim().max(30).optional(),
  luggageCapacity: z.string().trim().max(50).optional(),
  transmission: z.string().trim().max(30).optional(),
});

export const createVehicleSchema = z.object({
  branchId: z.string().uuid(),
  variantId: z.string().uuid(),
  purchaseOrderId: z.string().uuid().nullable().optional(),
  vin: z
    .string()
    .trim()
    .min(4)
    .max(40)
    .regex(/^[A-Za-z0-9-]{4,40}$/, "VIN must contain only letters, numbers, and hyphens"),
  licensePlate: z.string().trim().min(1).max(30),
  keyNumber: z.string().trim().max(20).nullable().optional(),
  color: z.string().trim().min(1).max(40),
  mileageOdometer: z.number().int().min(0).optional(),
  isBookable: z.boolean().optional(),
  status: z.enum(["available", "on_rent", "maintenance", "reserved", "out_of_service"]).optional(),
  inServiceDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insuranceCompanyId: z.string().uuid().nullable().optional(),
  insuranceProviderName: z.string().trim().max(150).nullable().optional(),
  insurancePolicyNumber: z.string().trim().max(100).nullable().optional(),
  insuranceCoverageType: z.string().trim().max(50).nullable().optional(),
  insuranceStartDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insurancePremiumAmount: z.number().min(0).optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  photoUrl: z.string().trim().nullable().optional(),
  locationType: z.string().trim().max(50).optional(),
  fuelPolicy: z.string().trim().max(50).optional(),
  instantConfirmation: z.boolean().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  deliveryPolicy: z.string().trim().max(1000).nullable().optional(),
  dailyRate1to2: z.number().min(0).optional(),
  dailyRate3to7: z.number().min(0).optional(),
  dailyRate8Plus: z.number().min(0).optional(),
  damageExcess: z.number().min(0).optional(),
  mileagePolicy: z.enum(["unlimited", "limited"]).optional(),
  dailyKmLimit: z.number().int().min(0).nullable().optional(),
  extraKmRate: z.number().min(0).nullable().optional(),
  inclusions: z.array(z.string().trim()).optional(),
  seats: z.number().int().min(1).max(60).optional(),
  doors: z.number().int().min(2).max(8).optional(),
  airConditioning: z.boolean().optional(),
  fuelType: z.string().trim().max(30).optional(),
  luggageCapacity: z.string().trim().max(50).optional(),
  transmission: z.string().trim().max(30).optional(),
});

export const updateVehicleSchema = z.object({
  branchId: z.string().uuid().optional(),
  keyNumber: z.string().trim().max(20).nullable().optional(),
  color: z.string().trim().min(1).max(40).optional(),
  mileageOdometer: z.number().int().min(0).optional(),
  status: z.enum(["available", "on_rent", "maintenance", "reserved", "out_of_service"]).optional(),
  inServiceDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insuranceCompanyId: z.string().uuid().nullable().optional(),
  insuranceProviderName: z.string().trim().max(150).nullable().optional(),
  insurancePolicyNumber: z.string().trim().max(100).nullable().optional(),
  insuranceCoverageType: z.string().trim().max(50).nullable().optional(),
  insuranceStartDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  insurancePremiumAmount: z.number().min(0).optional(),
  notes: z.string().trim().max(300).nullable().optional(),
  photoUrl: z.string().trim().nullable().optional(),
  locationType: z.string().trim().max(50).optional(),
  fuelPolicy: z.string().trim().max(50).optional(),
  instantConfirmation: z.boolean().optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  deliveryPolicy: z.string().trim().max(1000).nullable().optional(),
  dailyRate1to2: z.number().min(0).optional(),
  dailyRate3to7: z.number().min(0).optional(),
  dailyRate8Plus: z.number().min(0).optional(),
  damageExcess: z.number().min(0).optional(),
  mileagePolicy: z.enum(["unlimited", "limited"]).optional(),
  dailyKmLimit: z.number().int().min(0).nullable().optional(),
  extraKmRate: z.number().min(0).nullable().optional(),
  inclusions: z.array(z.string().trim()).optional(),
  seats: z.number().int().min(1).max(60).optional(),
  doors: z.number().int().min(2).max(8).optional(),
  airConditioning: z.boolean().optional(),
  fuelType: z.string().trim().max(30).optional(),
  luggageCapacity: z.string().trim().max(50).optional(),
  transmission: z.string().trim().max(30).optional(),
});

export const createVehiclePhotoSchema = z.object({
  vehicleName: z.string().trim().min(1).max(120),
  photoUrl: z
    .string()
    .trim()
    .min(1)
    .refine((val) => !val.toLowerCase().startsWith("data:"), {
      message: "Base64 data URIs are not allowed. Upload the image file directly.",
    }),
  category: z.string().trim().max(40).optional(),
});

export const createRentalInclusionSchema = z.object({
  name: z.string().trim().min(1).max(150),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export const updateRentalInclusionSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  description: z.string().trim().max(500).optional(),
  isActive: z.boolean().optional(),
});

export const updateVehicleStatusSchema = z.object({
  status: z.enum(["available", "on_rent", "maintenance", "reserved", "out_of_service"]),
});

export const createBankAccountSchema = z.object({
  accountType: z.enum(["bank", "credit_card"]),
  accountName: z.string().trim().min(1).max(160),
  accountCode: z.string().trim().max(40).nullable().optional(),
  currency: z.string().trim().min(2).max(10),
  accountNumber: z.string().trim().max(80).nullable().optional(),
  bankName: z.string().trim().max(160).nullable().optional(),
  bankIdentifierCode: z.string().trim().max(80).nullable().optional(),
  description: z.string().trim().max(500).nullable().optional(),
  isPrimary: z.boolean().optional(),
  branchId: z.string().uuid().nullable().optional(),
});

export const updateBankAccountSchema = createBankAccountSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const createChartAccountSchema = z.object({
  accountCategory: z.enum(["asset", "liability", "equity", "income", "expense"]),
  accountType: z.string().trim().min(1).max(64),
  accountName: z.string().trim().min(1).max(160),
  accountCode: z.string().trim().max(40).nullable().optional(),
  parentAccountId: z.string().uuid().nullable().optional(),
  description: z.string().trim().max(500).nullable().optional(),
  isSubAccount: z.boolean().optional(),
  isWatchlist: z.boolean().optional(),
});

export const updateChartAccountSchema = createChartAccountSchema.partial().extend({
  isActive: z.boolean().optional(),
});
