import type {
  AuthDataStore,
  CreateFleetVehicleInput,
  CreatePurchaseOrderInput,
  CreateVehicleVariantInput,
  CreateVendorInput,
  FleetVehicleFilterOptions,
  FleetVehicleRecord,
  FleetVehicleStatus,
  PurchaseOrderRecord,
  PurchaseOrderStatus,
  ReceiveVehicleFromPoInput,
  RentalInclusionRecord,
  ReservationRecord,
  ReservationSource,
  ReservationStatus,
  UpdateFleetVehicleInput,
  UpdateVehicleVariantInput,
  UpdateVendorInput,
  VehicleCategory,
  VehiclePhotoRecord,
  VehicleVariantRecord,
  VendorCategory,
  VendorRecord,
} from "../../db/store.ts";
import type { TenantActor } from "../team/teamService.ts";
import type { EmailDeliveryAdapter } from "../auth/emailDelivery.ts";

export class FleetServiceError extends Error {
  public readonly status: number;
  public readonly code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.name = "FleetServiceError";
    this.status = status;
    this.code = code;
  }
}

export interface FleetMetrics {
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

export class FleetService {
  private readonly store: AuthDataStore;
  private readonly emailAdapter?: EmailDeliveryAdapter;

  constructor(store: AuthDataStore, emailAdapter?: EmailDeliveryAdapter) {
    this.store = store;
    this.emailAdapter = emailAdapter;
  }

  // ============================================================================
  // 1. Vehicle Variants
  // ============================================================================

  async createVariant(
    actor: TenantActor,
    input: Omit<CreateVehicleVariantInput, "companyId">,
  ): Promise<VehicleVariantRecord> {
    const existingVariants = await this.store.listVehicleVariants(actor.company.id);
    const normMake = input.make.trim().toLowerCase();
    const normModel = input.model.trim().toLowerCase();
    const normTrim = (input.trim?.trim() || "Standard").toLowerCase();
    const normSipp = (input.sippCode?.trim() || "ICAR").toLowerCase();

    const duplicate = existingVariants.find(
      (v) =>
        v.make.trim().toLowerCase() === normMake &&
        v.model.trim().toLowerCase() === normModel &&
        v.modelYear === input.modelYear &&
        v.trim.trim().toLowerCase() === normTrim &&
        v.category === input.category &&
        v.sippCode.trim().toLowerCase() === normSipp,
    );

    if (duplicate) {
      const codeInfo = duplicate.variantCode ? ` (${duplicate.variantCode})` : "";
      throw new FleetServiceError(
        409,
        "DUPLICATE_VARIANT",
        `Duplicate variant: ${duplicate.modelYear} ${duplicate.make} ${duplicate.model} (${duplicate.trim}, ${duplicate.category}, ${duplicate.sippCode})${codeInfo} already exists with identical specifications.`,
      );
    }

    const variant = await this.store.createVehicleVariant({
      ...input,
      companyId: actor.company.id,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.variant_created",
      entityType: "vehicle_variant",
      entityId: variant.id,
      metadata: {
        make: variant.make,
        model: variant.model,
        year: variant.modelYear,
        trim: variant.trim,
      },
    });

    return variant;
  }

  async listVariants(
    actor: TenantActor,
    filter?: { category?: VehicleCategory; search?: string },
  ): Promise<VehicleVariantRecord[]> {
    return this.store.listVehicleVariants(actor.company.id, filter);
  }

  async getVariant(
    actor: TenantActor,
    variantId: string,
  ): Promise<VehicleVariantRecord> {
    const variant = await this.store.findVehicleVariantById(variantId);
    if (!variant || variant.companyId !== actor.company.id) {
      throw new FleetServiceError(
        404,
        "VARIANT_NOT_FOUND",
        "Vehicle variant does not exist.",
      );
    }
    return variant;
  }

  async updateVariant(
    actor: TenantActor,
    variantId: string,
    input: UpdateVehicleVariantInput,
  ): Promise<VehicleVariantRecord> {
    await this.getVariant(actor, variantId);

    const updated = await this.store.updateVehicleVariant(variantId, input);
    if (!updated) {
      throw new FleetServiceError(
        404,
        "VARIANT_NOT_FOUND",
        "Vehicle variant does not exist.",
      );
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.variant_updated",
      entityType: "vehicle_variant",
      entityId: variantId,
      metadata: { ...input },
    });

    return updated;
  }

  async deleteVariant(actor: TenantActor, variantId: string): Promise<void> {
    await this.getVariant(actor, variantId);
    await this.store.deleteVehicleVariant(variantId);

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.variant_archived",
      entityType: "vehicle_variant",
      entityId: variantId,
    });
  }

  // ============================================================================
  // 2. Vendors Directory
  // ============================================================================

  async createVendor(
    actor: TenantActor,
    input: Omit<CreateVendorInput, "companyId">,
  ): Promise<VendorRecord> {
    const vendor = await this.store.createVendor({
      ...input,
      companyId: actor.company.id,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.vendor_created",
      entityType: "vendor",
      entityId: vendor.id,
      metadata: { name: vendor.name, category: vendor.category },
    });

    return vendor;
  }

  async listVendors(
    actor: TenantActor,
    filter?: { category?: VendorCategory; search?: string },
  ): Promise<VendorRecord[]> {
    return this.store.listVendors(actor.company.id, filter);
  }

  async getVendor(actor: TenantActor, vendorId: string): Promise<VendorRecord> {
    const vendor = await this.store.findVendorById(vendorId);
    if (!vendor || vendor.companyId !== actor.company.id) {
      throw new FleetServiceError(
        404,
        "VENDOR_NOT_FOUND",
        "Vendor does not exist.",
      );
    }
    return vendor;
  }

  async updateVendor(
    actor: TenantActor,
    vendorId: string,
    input: UpdateVendorInput,
  ): Promise<VendorRecord> {
    await this.getVendor(actor, vendorId);

    const updated = await this.store.updateVendor(vendorId, input);
    if (!updated) {
      throw new FleetServiceError(
        404,
        "VENDOR_NOT_FOUND",
        "Vendor does not exist.",
      );
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.vendor_updated",
      entityType: "vendor",
      entityId: vendorId,
      metadata: { ...input },
    });

    return updated;
  }

  // ============================================================================
  // 3. Purchase Orders (PO)
  // ============================================================================

  async createPurchaseOrder(
    actor: TenantActor,
    input: Omit<CreatePurchaseOrderInput, "companyId" | "createdByUserId">,
  ): Promise<PurchaseOrderRecord> {
    // Verify vendor
    await this.getVendor(actor, input.vendorId);

    // Verify all items variants
    if (!input.items || input.items.length === 0) {
      throw new FleetServiceError(
        400,
        "EMPTY_PURCHASE_ORDER",
        "Purchase order must contain at least one line item.",
      );
    }

    for (const item of input.items) {
      await this.getVariant(actor, item.variantId);
      if (!item.color?.trim() || !item.vin?.trim()) {
        throw new FleetServiceError(
          400,
          "INVALID_PO_ITEM",
          "Each purchase order line item must include both color and VIN/chassis number.",
        );
      }
    }

    const computedTotal = input.items.reduce(
      (sum, it) => sum + Number(it.quantity) * Number(it.unitPrice),
      0,
    );
    if (
      input.totalAmount != null &&
      Math.abs(Number(input.totalAmount) - computedTotal) > 0.01
    ) {
      throw new FleetServiceError(
        400,
        "PO_TOTAL_MISMATCH",
        "Purchase order total amount must match the sum of its line items.",
      );
    }

    const upfrontPaid = Number(input.upfrontPaid ?? 0);
    if (upfrontPaid > computedTotal) {
      throw new FleetServiceError(
        400,
        "INVALID_UPFRONT_PAYMENT",
        "Advance payment cannot exceed the purchase order total amount.",
      );
    }

    const poCurrency = input.currency || actor.company.baseCurrency || "EGP";

    const todayInCompanyTz = new Intl.DateTimeFormat("en-CA", {
      timeZone: actor.company.timezone || "UTC",
      year: "numeric", month: "2-digit", day: "2-digit",
    }).format(new Date());
    const orderDate = input.orderDate?.trim() || todayInCompanyTz;

    if (
      input.expectedDeliveryDate &&
      input.expectedDeliveryDate.slice(0, 10) < orderDate.slice(0, 10)
    ) {
      throw new FleetServiceError(
        400,
        "INVALID_DELIVERY_DATE",
        "Expected delivery date cannot be earlier than the order date.",
      );
    }

    const po = await this.store.createPurchaseOrder({
      ...input,
      totalAmount: computedTotal,
      branchId: null,
      orderDate,
      currency: poCurrency,
      companyId: actor.company.id,
      createdByUserId: actor.user.id,
    });

    const canApprove =
      actor.role.code === "owner" ||
      actor.role.code === "ceo" ||
      actor.role.code === "finance_manager" ||
      Boolean(actor.role.permissions.purchase_orders?.includes("approve")) ||
      Boolean(actor.role.permissions.finance?.includes("approve"));

    const initialStatus: PurchaseOrderStatus = canApprove
      ? "approved"
      : "pending_approval";
    const finalPo =
      (await this.store.updatePurchaseOrderStatus(
        po.id,
        initialStatus,
        canApprove ? actor.user.id : undefined,
      )) ?? po;

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: finalPo.branchId,
      actorUserId: actor.user.id,
      action: "fleet.po_created",
      entityType: "purchase_order",
      entityId: finalPo.id,
      metadata: {
        poNumber: finalPo.poNumber,
        totalAmount: finalPo.totalAmount,
        currency: finalPo.currency,
        status: finalPo.status,
      },
    });

    return finalPo;
  }

  async listPurchaseOrders(
    actor: TenantActor,
    filter?: {
      branchId?: string;
      vendorId?: string;
      status?: PurchaseOrderStatus;
    },
  ): Promise<PurchaseOrderRecord[]> {
    const all = await this.store.listPurchaseOrders(actor.company.id, {
      vendorId: filter?.vendorId,
      status: filter?.status,
    });
    if (actor.role.scopeType === "assigned_branches") {
      return all.filter((po) => po.branchId != null && actor.branchIds.includes(po.branchId));
    }
    return all;
  }

  async getPurchaseOrder(
    actor: TenantActor,
    poId: string,
  ): Promise<PurchaseOrderRecord> {
    const po = await this.store.findPurchaseOrderById(poId);
    if (!po || po.companyId !== actor.company.id) {
      throw new FleetServiceError(
        404,
        "PO_NOT_FOUND",
        "Purchase order does not exist.",
      );
    }
    if (
      actor.role.scopeType === "assigned_branches" &&
      po.branchId &&
      !actor.branchIds.includes(po.branchId)
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You do not have access to this branch purchase order.",
      );
    }
    return po;
  }

  async updatePurchaseOrderStatus(
    actor: TenantActor,
    poId: string,
    status: PurchaseOrderStatus,
  ): Promise<PurchaseOrderRecord> {
    const po = await this.getPurchaseOrder(actor, poId);

    // Approval requires finance or management authority
    if (status === "approved" || status === "cancelled") {
      const canApprove =
        actor.role.code === "owner" ||
        actor.role.code === "ceo" ||
        actor.role.code === "finance_manager" ||
        Boolean(actor.role.permissions.purchase_orders?.includes("approve")) ||
        Boolean(actor.role.permissions.finance?.includes("approve"));
      if (!canApprove) {
        throw new FleetServiceError(
          403,
          "INSUFFICIENT_APPROVAL_ROLE",
          "Only Owner, CEO, Finance Manager, or authorized approvers can approve or cancel purchase orders.",
        );
      }
      if (status === "approved" && !po.signedAt && !po.signatureDataUrl) {
        throw new FleetServiceError(
          400,
          "PO_SIGNATURE_REQUIRED",
          "Purchase order must be signed before approval.",
        );
      }
    }

    const updated = await this.store.updatePurchaseOrderStatus(
      poId,
      status,
      actor.user.id,
    );
    if (!updated) {
      throw new FleetServiceError(
        404,
        "PO_NOT_FOUND",
        "Purchase order does not exist.",
      );
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: po.branchId,
      actorUserId: actor.user.id,
      action: `fleet.po_status_${status}`,
      entityType: "purchase_order",
      entityId: poId,
      metadata: { previousStatus: po.status, nextStatus: status },
    });

    return updated;
  }

  async receiveVehicleFromPo(
    actor: TenantActor,
    input: ReceiveVehicleFromPoInput,
  ): Promise<{ vehicle: FleetVehicleRecord; po: PurchaseOrderRecord }> {
    const po = await this.getPurchaseOrder(actor, input.purchaseOrderId);
    if (!po.signedAt && !po.signatureDataUrl) {
      throw new FleetServiceError(
        400,
        "PO_SIGNATURE_REQUIRED",
        "Purchase order must be signed before receiving vehicles.",
      );
    }
    if (po.status !== "approved" && po.status !== "partially_received") {
      throw new FleetServiceError(
        400,
        "PO_NOT_READY_FOR_RECEIVING",
        "Vehicles can only be received from approved purchase orders.",
      );
    }

    // Branch scoping:
    // - Local partner companies keep vehicles directly in their company branch (no multi-branch movement)
    // - Branch-scoped employees automatically receive into their assigned branch
    // - Owner / company-wide on main company receives into Company Stock (branchId = null) unless specified
    const targetBranchId =
      actor.company.operatingMode === "local_partner"
        ? po.branchId
        : actor.role.scopeType === "assigned_branches"
          ? input.branchId || po.branchId
          : input.branchId || null;

    if (
      actor.role.scopeType === "assigned_branches" &&
      (!targetBranchId || !actor.branchIds.includes(targetBranchId))
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You do not have permission to receive vehicles into this branch.",
      );
    }

    // Verify unique VIN in company
    const existingVin = await this.store.findFleetVehicleByVin(
      actor.company.id,
      input.vin,
    );
    if (existingVin) {
      throw new FleetServiceError(
        409,
        "DUPLICATE_VIN",
        "A vehicle with this VIN/Chassis is already registered in your company.",
      );
    }

    const existingPlate = await this.store.findFleetVehicleByLicensePlate(
      actor.company.id,
      input.licensePlate,
    );
    if (existingPlate) {
      throw new FleetServiceError(
        409,
        "DUPLICATE_LICENSE_PLATE",
        "A vehicle with this license plate is already registered in your company.",
      );
    }

    const result = await this.store.receiveVehicleFromPo({
      ...input,
      branchId: targetBranchId,
      createdByUserId: actor.user.id,
    });

    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: targetBranchId,
        actorUserId: actor.user.id,
        action: "fleet.vehicle_received_from_po",
        entityType: "fleet_vehicle",
        entityId: result.vehicle.id,
        metadata: {
          poId: po.id,
          poNumber: po.poNumber,
          vin: input.vin,
          licensePlate: input.licensePlate,
        },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: targetBranchId,
        actorUserId: actor.user.id,
        action: "fleet.po_vehicle_received",
        entityType: "purchase_order",
        entityId: po.id,
        metadata: {
          poNumber: po.poNumber,
          vehicleId: result.vehicle.id,
          vin: input.vin,
          licensePlate: input.licensePlate,
        },
      }),
    ]);

    return result;
  }

  async listPurchaseInvoices(
    actor: TenantActor,
    filter?: { branchId?: string; vendorId?: string; status?: string },
  ) {
    const all = await this.store.listPurchaseInvoices(actor.company.id, filter);
    if (actor.role.scopeType === "assigned_branches") {
      return all.filter((inv) => inv.branchId != null && actor.branchIds.includes(inv.branchId));
    }
    return all;
  }

  async recordPurchaseInvoicePayment(
    actor: TenantActor,
    invoiceId: string,
    input: {
      amount: number;
      paymentMethod?: string;
      bankAccountCode?: string | null;
      referenceNo?: string | null;
      paidAt?: string;
      notes?: string | null;
    },
  ) {
    const updated = await this.store.recordPurchaseInvoicePayment({
      invoiceId,
      companyId: actor.company.id,
      amount: input.amount,
      paymentMethod: input.paymentMethod,
      bankAccountCode: input.bankAccountCode,
      referenceNo: input.referenceNo,
      paidAt: input.paidAt,
      notes: input.notes,
      recordedByUserId: actor.user.id,
    });
    if (!updated) {
      throw new FleetServiceError(404, "INVOICE_NOT_FOUND", "Purchase invoice not found.");
    }
    return updated;
  }

  async issuePurchaseInvoice(actor: TenantActor, invoiceId: string) {
    const updated = await this.store.issuePurchaseInvoice(
      invoiceId,
      actor.company.id,
    );
    if (!updated) {
      throw new FleetServiceError(404, "INVOICE_NOT_FOUND", "Purchase invoice not found.");
    }
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: updated.branchId,
      actorUserId: actor.user.id,
      action: "fleet.purchase_invoice_issued",
      entityType: "purchase_invoice",
      entityId: updated.id,
      metadata: {
        invoiceNumber: updated.invoiceNumber,
        poNumber: updated.poNumber,
        status: updated.status,
      },
    });
    return updated;
  }

  async sendPurchaseInvoiceEmail(
    actor: TenantActor,
    invoiceId: string,
    input: {
      toEmail?: string;
      toEmails?: string[];
      customMessage?: string | null;
      pdfBase64: string;
      pdfFilename?: string;
      invoiceUrl?: string;
      locale?: "en" | "ar";
    },
  ) {
    const recipients = Array.from(
      new Set([
        ...(input.toEmails ?? []),
        ...(input.toEmail ? [input.toEmail] : []),
      ].map((e) => e.trim()).filter(Boolean)),
    );
    if (recipients.length === 0) {
      throw new FleetServiceError(400, "RECIPIENT_REQUIRED", "At least one recipient email is required.");
    }
    const invoices = await this.store.listPurchaseInvoices(actor.company.id);
    const inv = invoices.find((i) => i.id === invoiceId);
    if (!inv) {
      throw new FleetServiceError(404, "INVOICE_NOT_FOUND", "Purchase invoice not found.");
    }
    if (!this.emailAdapter?.sendPurchaseInvoiceEmail) {
      throw new FleetServiceError(500, "EMAIL_NOT_CONFIGURED", "Email delivery is not configured.");
    }
    try {
      await this.emailAdapter.sendPurchaseInvoiceEmail({
        toEmail: recipients,
        vendorName: inv.vendorName || "Vendor",
        companyName: actor.company.name,
        invoiceNumber: inv.invoiceNumber,
        totalAmount: inv.totalAmount,
        remainingAmount: inv.remainingAmount,
        currency: inv.currency,
        dueDate: inv.dueDate,
        invoiceUrl: input.invoiceUrl || "",
        customMessage: input.customMessage,
        pdfBase64: input.pdfBase64,
        pdfFilename: input.pdfFilename || `${inv.invoiceNumber}.pdf`,
        locale: input.locale || "en",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to send email via SMTP.";
      throw new FleetServiceError(
        502,
        "EMAIL_DELIVERY_FAILED",
        `Email delivery failed: ${msg}`,
      );
    }
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: inv.branchId,
      actorUserId: actor.user.id,
      action: "fleet.purchase_invoice_emailed",
      entityType: "purchase_invoice",
      entityId: inv.id,
      metadata: {
        invoiceNumber: inv.invoiceNumber,
        toEmails: recipients,
      },
    });
    return { sent: true, toEmails: recipients };
  }

  async createStandalonePurchaseInvoice(
    actor: TenantActor,
    input: {
      purchaseOrderId?: string | null;
      vendorId?: string;
      branchId?: string | null;
      currency?: string;
      subtotalAmount?: number;
    } & Omit<
      import("../../db/contracts/purchasing.ts").ConvertPoToInvoiceInput,
      "purchaseOrderId" | "companyId" | "createdByUserId"
    >,
  ) {
    if (input.purchaseOrderId) {
      return this.convertPurchaseOrderToInvoice(actor, input.purchaseOrderId, input);
    }
    if (!input.vendorId) {
      throw new FleetServiceError(400, "VENDOR_REQUIRED", "Vendor is required when creating a direct invoice.");
    }
    const invoice = await this.store.createPurchaseInvoice({
      ...input,
      companyId: actor.company.id,
      vendorId: input.vendorId,
      branchId: input.branchId ?? null,
      currency: input.currency || "EGP",
      subtotalAmount: Number(input.subtotalAmount ?? 0),
      createdByUserId: actor.user.id,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: invoice.branchId,
      actorUserId: actor.user.id,
      action: "fleet.purchase_invoice_created",
      entityType: "purchase_invoice",
      entityId: invoice.id,
      metadata: {
        invoiceNumber: invoice.invoiceNumber,
        totalAmount: invoice.totalAmount,
        status: invoice.status,
      },
    });
    return invoice;
  }

  async convertPurchaseOrderToInvoice(
    actor: TenantActor,
    poId: string,
    input: Omit<
      import("../../db/contracts/purchasing.ts").ConvertPoToInvoiceInput,
      "purchaseOrderId" | "companyId" | "createdByUserId"
    >,
  ) {
    const po = await this.getPurchaseOrder(actor, poId);
    if (po.status === "cancelled") {
      throw new FleetServiceError(
        400,
        "PO_CANCELLED",
        "Cancelled purchase orders cannot be converted to an invoice.",
      );
    }
    if (po.status === "draft" || po.status === "pending_approval") {
      throw new FleetServiceError(
        400,
        "PO_NOT_APPROVED",
        "Purchase order must be approved before converting to an invoice.",
      );
    }
    if (po.invoice) {
      throw new FleetServiceError(
        409,
        "INVOICE_ALREADY_EXISTS",
        "This purchase order has already been converted to an invoice.",
      );
    }

    try {
      const invoice = await this.store.convertPurchaseOrderToInvoice({
        ...input,
        purchaseOrderId: po.id,
        companyId: actor.company.id,
        createdByUserId: actor.user.id,
      });

      await this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: po.branchId,
        actorUserId: actor.user.id,
        action: "fleet.po_converted_to_invoice",
        entityType: "purchase_order",
        entityId: po.id,
        metadata: {
          poNumber: po.poNumber,
          invoiceId: invoice.id,
          invoiceNumber: invoice.invoiceNumber,
          totalAmount: invoice.totalAmount,
          paidAmount: invoice.paidAmount,
        },
      });

      return invoice;
    } catch (err) {
      if (err instanceof Error && err.message === "INVOICE_ALREADY_EXISTS") {
        throw new FleetServiceError(
          409,
          "INVOICE_ALREADY_EXISTS",
          "This purchase order has already been converted to an invoice.",
        );
      }
      throw err;
    }
  }

  // ============================================================================
  // 4. Fleet Vehicles Register
  // ============================================================================

  async createVehicle(
    actor: TenantActor,
    input: Omit<CreateFleetVehicleInput, "companyId">,
  ): Promise<FleetVehicleRecord> {
    const resolvedBranchId =
      actor.role.scopeType === "assigned_branches"
        ? input.branchId || actor.branchIds[0] || ""
        : input.branchId;

    if (
      actor.role.scopeType === "assigned_branches" &&
      (!resolvedBranchId || !actor.branchIds.includes(resolvedBranchId))
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You do not have permission to register vehicles in this branch.",
      );
    }
    input = { ...input, branchId: resolvedBranchId };

    // Verify variant
    await this.getVariant(actor, input.variantId);

    const todayYmd = new Intl.DateTimeFormat("en-CA", {
      timeZone: actor.company.timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    const insuranceExpiryInput = (input as { insuranceExpiry?: string | null }).insuranceExpiry;
    if (insuranceExpiryInput && insuranceExpiryInput.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(
        400,
        "EXPIRED_INSURANCE",
        "Insurance expiry date cannot be in the past.",
      );
    }

    // Verify uniqueness
    const existingVin = await this.store.findFleetVehicleByVin(
      actor.company.id,
      input.vin,
    );
    if (existingVin) {
      throw new FleetServiceError(
        409,
        "DUPLICATE_VIN",
        "A vehicle with this VIN/Chassis is already registered in your company.",
      );
    }

    const existingPlate = await this.store.findFleetVehicleByLicensePlate(
      actor.company.id,
      input.licensePlate,
    );
    if (existingPlate) {
      throw new FleetServiceError(
        409,
        "DUPLICATE_LICENSE_PLATE",
        "A vehicle with this license plate is already registered in your company.",
      );
    }

    const vehicle = await this.store.createFleetVehicle({
      ...input,
      companyId: actor.company.id,
      createdByUserId: actor.user.id,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_registered",
      entityType: "fleet_vehicle",
      entityId: vehicle.id,
      metadata: {
        vin: vehicle.vin,
        licensePlate: vehicle.licensePlate,
        branchId: vehicle.branchId,
      },
    });

    return vehicle;
  }

  async listVehicles(
    actor: TenantActor,
    filter?: FleetVehicleFilterOptions,
  ): Promise<FleetVehicleRecord[]> {
    const permittedBranches =
      actor.role.scopeType === "assigned_branches"
        ? actor.branchIds
        : undefined;

    return this.store.listFleetVehicles(
      actor.company.id,
      filter,
      permittedBranches,
    );
  }

  async getVehicle(
    actor: TenantActor,
    vehicleId: string,
  ): Promise<FleetVehicleRecord> {
    const vehicle = await this.store.findFleetVehicleById(vehicleId);
    if (!vehicle) {
      throw new FleetServiceError(
        404,
        "VEHICLE_NOT_FOUND",
        "Vehicle does not exist.",
      );
    }

    if (vehicle.companyId !== actor.company.id) {
      // Check if it's a permitted partner vehicle for network_main
      if (actor.company.operatingMode === "network_main") {
        const link = await this.store.findNetworkLink(
          actor.company.id,
          vehicle.companyId,
        );
        if (link && link.status === "active") {
          const permitted = await this.store.listNetworkPermittedBranches(
            link.id,
          );
          const hasBranch =
            permitted.length === 0 ||
            !vehicle.branchId ||
            permitted.some((p) => p.branchId === vehicle.branchId);
          if (hasBranch) {
            vehicle.isPartnerVehicle = true;
            return vehicle;
          }
        }
      }
      throw new FleetServiceError(
        404,
        "VEHICLE_NOT_FOUND",
        "Vehicle does not exist.",
      );
    }

    if (
      actor.role.scopeType === "assigned_branches" &&
      vehicle.branchId &&
      !actor.branchIds.includes(vehicle.branchId)
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You do not have access to vehicles in this branch.",
      );
    }

    return vehicle;
  }

  async updateVehicle(
    actor: TenantActor,
    vehicleId: string,
    input: UpdateFleetVehicleInput,
  ): Promise<FleetVehicleRecord> {
    const vehicle = await this.getVehicle(actor, vehicleId);
    if (vehicle.isPartnerVehicle) {
      throw new FleetServiceError(
        403,
        "PARTNER_VEHICLE_READ_ONLY",
        "Partner company vehicles are view-only and cannot be modified.",
      );
    }

    if (
      input.branchId &&
      actor.role.scopeType === "assigned_branches" &&
      !actor.branchIds.includes(input.branchId)
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You cannot move a vehicle to a branch you do not have permission for.",
      );
    }

    const updated = await this.store.updateFleetVehicle(vehicleId, input);
    if (!updated) {
      throw new FleetServiceError(
        404,
        "VEHICLE_NOT_FOUND",
        "Vehicle does not exist.",
      );
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: updated.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_updated",
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: { ...input },
    });

    return updated;
  }

  async updateVehicleStatus(
    actor: TenantActor,
    vehicleId: string,
    status: FleetVehicleStatus,
  ): Promise<FleetVehicleRecord> {
    const vehicle = await this.getVehicle(actor, vehicleId);
    if (vehicle.isPartnerVehicle) {
      throw new FleetServiceError(
        403,
        "PARTNER_VEHICLE_READ_ONLY",
        "Partner company vehicles are view-only and cannot be modified.",
      );
    }

    const updated = await this.store.updateFleetVehicleStatus(vehicleId, status);
    if (!updated) {
      throw new FleetServiceError(
        404,
        "VEHICLE_NOT_FOUND",
        "Vehicle does not exist.",
      );
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: updated.branchId,
      actorUserId: actor.user.id,
      action: `fleet.vehicle_status_${status}`,
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: { previousStatus: vehicle.status, nextStatus: status },
    });

    return updated;
  }

  // ============================================================================
  // 5. Fleet High-Level Metrics
  // ============================================================================

  async getFleetMetrics(
    actor: TenantActor,
    branchId?: string,
  ): Promise<FleetMetrics> {
    const vehicles = await this.listVehicles(actor, { branchId });
    const variants = await this.listVariants(actor);
    const vendors = await this.listVendors(actor);
    const pos = await this.listPurchaseOrders(actor, { branchId });

    return {
      totalVehicles: vehicles.length,
      availableCount: vehicles.filter((v) => v.status === "available").length,
      onRentCount: vehicles.filter((v) => v.status === "on_rent").length,
      maintenanceCount: vehicles.filter((v) => v.status === "maintenance").length,
      reservedCount: vehicles.filter((v) => v.status === "reserved").length,
      outOfServiceCount: vehicles.filter((v) => v.status === "out_of_service").length,
      variantsCount: variants.length,
      activePosCount: pos.filter(
        (p) => p.status === "pending_approval" || p.status === "approved" || p.status === "partially_received",
      ).length,
      vendorsCount: vendors.length,
    };
  }

  // ============================================================================
  // 6. Vehicle Photos Catalog
  // ============================================================================

  async createVehiclePhoto(
    actor: TenantActor,
    input: { vehicleName: string; photoUrl: string; category?: string },
  ): Promise<VehiclePhotoRecord> {
    const photo = await this.store.createVehiclePhoto({
      companyId: actor.company.id,
      vehicleName: input.vehicleName,
      photoUrl: input.photoUrl,
      category: input.category,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.photo_created",
      entityType: "vehicle_photo",
      entityId: photo.id,
      metadata: { vehicleName: photo.vehicleName },
    });

    return photo;
  }

  async listVehiclePhotos(
    actor: TenantActor,
    search?: string,
  ): Promise<VehiclePhotoRecord[]> {
    return this.store.listVehiclePhotos(actor.company.id, search);
  }

  async updateVehiclePhoto(
    actor: TenantActor,
    photoId: string,
    input: { vehicleName?: string; photoUrl?: string; category?: string },
  ): Promise<VehiclePhotoRecord> {
    const existing = await this.store.getVehiclePhotoById(photoId);
    if (!existing || existing.companyId !== actor.company.id) {
      throw new FleetServiceError(404, "PHOTO_NOT_FOUND", "Vehicle photo not found.");
    }
    const updated = await this.store.updateVehiclePhoto(photoId, input);
    if (!updated) {
      throw new FleetServiceError(404, "PHOTO_NOT_FOUND", "Vehicle photo not found.");
    }
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.photo_updated",
      entityType: "vehicle_photo",
      entityId: photoId,
      metadata: { vehicleName: updated.vehicleName },
    });
    return updated;
  }

  async deleteVehiclePhoto(
    actor: TenantActor,
    photoId: string,
  ): Promise<boolean> {
    const deleted = await this.store.deleteVehiclePhoto(photoId);
    if (deleted) {
      await this.store.recordAuditLog({
        companyId: actor.company.id,
        actorUserId: actor.user.id,
        action: "fleet.photo_deleted",
        entityType: "vehicle_photo",
        entityId: photoId,
      });
    }
    return deleted;
  }

  // ============================================================================
  // 7. Rental Inclusions & Contract Benefits (What is Included)
  // ============================================================================

  async createRentalInclusion(
    actor: TenantActor,
    input: { name: string; description?: string; isActive?: boolean },
  ): Promise<RentalInclusionRecord> {
    const inclusion = await this.store.createRentalInclusion({
      companyId: actor.company.id,
      name: input.name,
      description: input.description,
      isActive: input.isActive ?? true,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.inclusion_created",
      entityType: "rental_inclusion",
      entityId: inclusion.id,
      metadata: { name: inclusion.name },
    });

    return inclusion;
  }

  async listRentalInclusions(
    actor: TenantActor,
    search?: string,
    activeOnly?: boolean,
  ): Promise<RentalInclusionRecord[]> {
    return this.store.listRentalInclusions(actor.company.id, search, activeOnly);
  }

  async updateRentalInclusion(
    actor: TenantActor,
    id: string,
    input: { name?: string; description?: string; isActive?: boolean },
  ): Promise<RentalInclusionRecord> {
    const updated = await this.store.updateRentalInclusion(id, input);
    if (!updated) {
      throw new FleetServiceError(404, "NOT_FOUND", "Rental inclusion feature not found.");
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.inclusion_updated",
      entityType: "rental_inclusion",
      entityId: id,
      metadata: { name: updated.name, isActive: updated.isActive },
    });

    return updated;
  }

  async deleteRentalInclusion(
    actor: TenantActor,
    id: string,
  ): Promise<boolean> {
    const deleted = await this.store.deleteRentalInclusion(id);
    if (deleted) {
      await this.store.recordAuditLog({
        companyId: actor.company.id,
        actorUserId: actor.user.id,
        action: "fleet.inclusion_deleted",
        entityType: "rental_inclusion",
        entityId: id,
      });
    }
    return deleted;
  }

  async signPurchaseOrder(
    actor: TenantActor,
    poId: string,
    signatureDataUrl: string,
  ) {
    const existing = await this.store.findPurchaseOrderById(poId);
    if (!existing || existing.companyId !== actor.company.id) {
      throw new FleetServiceError(404, "PO_NOT_FOUND", "Purchase order not found.");
    }
    const baseName = actor.user.fullName || actor.user.email || "Authorized Signer";
    const roleObj = actor.role as { nameEn?: string; name?: string; key?: string } | undefined;
    const roleTitle =
      roleObj?.nameEn || roleObj?.name || roleObj?.key || "Authorized Signature";
    const signerName = `${baseName}|${roleTitle}`;
    const updated = await this.store.signPurchaseOrder(poId, signatureDataUrl, signerName);
    if (!updated) {
      throw new FleetServiceError(409, "PO_ALREADY_SIGNED", "This purchase order has already been signed.");
    }
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.po_signed",
      entityType: "purchase_order",
      entityId: poId,
      metadata: { signedBy: signerName },
    });
    return updated;
  }

  async listVehicleMakes(actor: TenantActor) {
    return this.store.listVehicleMakes(actor.company.id);
  }

  async createVehicleMake(actor: TenantActor, name: string) {
    return this.store.createVehicleMake(actor.company.id, name);
  }

  async createVehicleModel(actor: TenantActor, makeId: string, name: string) {
    return this.store.createVehicleModel(actor.company.id, makeId, name);
  }

  async deleteVehicleMake(actor: TenantActor, makeId: string) {
    return this.store.deleteVehicleMake(actor.company.id, makeId);
  }

  async deleteVehicleModel(actor: TenantActor, modelId: string) {
    return this.store.deleteVehicleModel(actor.company.id, modelId);
  }

  // ============================================================================
  // Master Catalogs: Colors, Body Styles, Spot Price Lists
  // ============================================================================

  async listVehicleColors(actor: TenantActor) {
    return this.store.listVehicleColors(actor.company.id);
  }

  async createVehicleColor(
    actor: TenantActor,
    input: { colorType?: string; nameEn: string; nameAr: string },
  ) {
    return this.store.createVehicleColor({
      companyId: actor.company.id,
      colorType: input.colorType,
      nameEn: input.nameEn,
      nameAr: input.nameAr,
    });
  }

  async deleteVehicleColor(actor: TenantActor, colorId: string) {
    return this.store.deleteVehicleColor(actor.company.id, colorId);
  }

  async listVehicleBodyStyles(actor: TenantActor) {
    return this.store.listVehicleBodyStyles(actor.company.id);
  }

  async createVehicleBodyStyle(
    actor: TenantActor,
    input: { code: string; nameEn: string; nameAr: string },
  ) {
    return this.store.createVehicleBodyStyle({
      companyId: actor.company.id,
      code: input.code,
      nameEn: input.nameEn,
      nameAr: input.nameAr,
    });
  }

  async deleteVehicleBodyStyle(actor: TenantActor, styleId: string) {
    return this.store.deleteVehicleBodyStyle(actor.company.id, styleId);
  }

  async listFleetPriceLists(actor: TenantActor) {
    return this.store.listFleetPriceLists(actor.company.id);
  }

  async createFleetPriceList(
    actor: TenantActor,
    input: {
      name: string;
      priceListType?: string;
      currencyCode: string;
      effectiveFrom?: string | null;
      effectiveTo?: string | null;
      priceType?: string;
    },
  ) {
    return this.store.createFleetPriceList({
      companyId: actor.company.id,
      ...input,
    });
  }

  async updateFleetPriceList(
    actor: TenantActor,
    priceListId: string,
    input: {
      name?: string;
      priceListType?: string;
      currencyCode?: string;
      effectiveFrom?: string | null;
      effectiveTo?: string | null;
      priceType?: string;
      isActive?: boolean;
    },
  ) {
    const updated = await this.store.updateFleetPriceList(actor.company.id, priceListId, input);
    if (!updated) {
      throw new FleetServiceError(404, "PRICE_LIST_NOT_FOUND", "Price list not found.");
    }
    return updated;
  }

  async deleteFleetPriceList(actor: TenantActor, priceListId: string) {
    return this.store.deleteFleetPriceList(actor.company.id, priceListId);
  }

  async listInsuranceCompanies(actor: TenantActor) {
    return this.store.listInsuranceCompanies(actor.company.id);
  }

  async listInsurancePoliciesByInsuranceCompany(
    actor: TenantActor,
    insuranceCompanyId: string,
  ) {
    return this.store.listInsurancePoliciesByInsuranceCompany(
      actor.company.id,
      insuranceCompanyId,
    );
  }

  async createInsuranceCompany(
    actor: TenantActor,
    input: {
      name: string;
      contactPerson?: string | null;
      phone?: string | null;
      email?: string | null;
      address?: string | null;
    },
  ) {
    return this.store.createInsuranceCompany({
      companyId: actor.company.id,
      ...input,
    });
  }

  async deleteInsuranceCompany(actor: TenantActor, id: string) {
    return this.store.deleteInsuranceCompany(actor.company.id, id);
  }

  private assertVehicleScope(
    actor: TenantActor,
    vehicle: FleetVehicleRecord | null,
  ): FleetVehicleRecord {
    if (!vehicle || vehicle.companyId !== actor.company.id) {
      throw new FleetServiceError(404, "VEHICLE_NOT_FOUND", "Vehicle not found.");
    }
    if (
      actor.role.scopeType === "assigned_branches" &&
      (!vehicle.branchId || !actor.branchIds.includes(vehicle.branchId))
    ) {
      throw new FleetServiceError(
        403,
        "BRANCH_SCOPE_DENIED",
        "You do not have access to vehicles outside your assigned branch.",
      );
    }
    return vehicle;
  }

  async getVehicleLifecycleProfile(actor: TenantActor, vehicleId: string) {
    const vehicle = await this.getVehicle(actor, vehicleId);
    return this.store.getVehicleLifecycleProfile(vehicle.companyId, vehicle.id);
  }

  async upsertVehicleInsurancePolicy(
    actor: TenantActor,
    vehicleId: string,
    input: {
      insuranceCompanyId?: string | null;
      providerName: string;
      policyNumber: string;
      coverageType: string;
      premiumAmount: number;
      deductibleAmount: number;
      startDate: string;
      expiryDate: string;
      notes?: string | null;
    },
  ) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(vehicleId),
    );
    const policy = await this.store.upsertVehicleInsurancePolicy({
      companyId: actor.company.id,
      vehicleId,
      ...input,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_insurance_updated",
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: {
        providerName: input.providerName,
        policyNumber: input.policyNumber,
        expiryDate: input.expiryDate,
      },
    });
    return policy;
  }

  async updateVehiclePricingTiers(
    actor: TenantActor,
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
  ) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(vehicleId),
    );
    const updated = await this.store.updateVehiclePricingTiers(actor.company.id, vehicleId, input);
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_pricing_updated",
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: {
        dailyRate1to2: input.dailyRate1to2,
        dailyRate3to7: input.dailyRate3to7,
        dailyRate8Plus: input.dailyRate8Plus,
      },
    });
    return updated;
  }

  async updateVariantPricingTiers(
    actor: TenantActor,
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
      branchId?: string | null;
    },
  ) {
    let branchIds: string[] | undefined;
    let unassignedOnly = false;

    if (actor.role.scopeType === "assigned_branches") {
      if (input.branchId && !actor.branchIds.includes(input.branchId)) {
        throw new FleetServiceError(
          403,
          "BRANCH_SCOPE_DENIED",
          "You cannot modify vehicle prices outside your assigned branch.",
        );
      }
      branchIds = input.branchId ? [input.branchId] : actor.branchIds;
    } else if (input.branchId === "__unassigned__") {
      unassignedOnly = true;
    } else if (input.branchId) {
      branchIds = [input.branchId];
    }

    const result = await this.store.updateVariantPricingTiers(actor.company.id, variantId, {
      ...input,
      branchIds,
      unassignedOnly,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.variant_pricing_updated",
      entityType: "vehicle_variant",
      entityId: variantId,
      metadata: {
        updatedCount: result.updatedCount,
        branchId: input.branchId ?? (branchIds ? branchIds.join(",") : "all"),
        dailyRate1to2: input.dailyRate1to2,
        dailyRate3to7: input.dailyRate3to7,
        dailyRate8Plus: input.dailyRate8Plus,
      },
    });
    return result;
  }

  async applyVariantListingSetup(
    actor: TenantActor,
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
    },
  ) {
    const branchIds =
      actor.role.scopeType === "assigned_branches" ? actor.branchIds : undefined;
    const result = await this.store.applyVariantListingSetup(
      actor.company.id,
      variantId,
      {
        ...input,
        branchIds,
      },
    );
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.variant_listing_setup",
      entityType: "vehicle_variant",
      entityId: variantId,
      metadata: {
        updatedCount: result.updatedCount,
        publishToFleet: Boolean(input.publishToFleet),
        inclusionsCount: input.inclusions?.length ?? 0,
        hasPhoto: Boolean(input.photoUrl),
      },
    });
    return result;
  }

  async addVehicleMaintenanceLog(
    actor: TenantActor,
    vehicleId: string,
    input: {
      serviceType: string;
      workshopName?: string | null;
      odometerAtService: number;
      nextServiceKm?: number | null;
      nextServiceDate?: string | null;
      cost: number;
      status: string;
      notes?: string | null;
      serviceDate: string;
    },
  ) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(vehicleId),
    );
    const log = await this.store.addVehicleMaintenanceLog({
      companyId: actor.company.id,
      vehicleId,
      createdByUserId: actor.user.id,
      ...input,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_maintenance_logged",
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: {
        maintenanceLogId: log.id,
        serviceType: input.serviceType,
        workshopName: input.workshopName ?? null,
        cost: input.cost,
        status: input.status,
      },
    });
    return log;
  }

  async addVehicleInspection(
    actor: TenantActor,
    vehicleId: string,
    input: {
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
    },
  ) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(vehicleId),
    );
    const inspection = await this.store.addVehicleInspection({
      companyId: actor.company.id,
      vehicleId,
      inspectedBy: actor.user.fullName || actor.user.email || "Staff",
      ...input,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      actorUserId: actor.user.id,
      action: "fleet.vehicle_inspected",
      entityType: "fleet_vehicle",
      entityId: vehicleId,
      metadata: {
        inspectionType: input.inspectionType,
        odometerKm: input.odometerKm,
        damageCount: input.damagePoints.length,
      },
    });
    return inspection;
  }

  // ============================================================================
  // Phase 2: Bookable Fleet, Customers & Rental Contracts
  // ============================================================================

  async toggleVehicleBookable(actor: TenantActor, vehicleId: string, isBookable: boolean) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(vehicleId),
    );
    if (isBookable) {
      const hasPricing =
        Number(vehicle.dailyRate1to2 || 0) > 0 ||
        Number(vehicle.dailyRate3to7 || 0) > 0 ||
        Number(vehicle.dailyRate8Plus || 0) > 0;
      if (!hasPricing) {
        throw new FleetServiceError(
          400,
          "VEHICLE_PRICING_REQUIRED",
          "Vehicle must have a price configured in Price List before publishing to Fleet.",
        );
      }
    }
    const updated = await this.store.toggleFleetVehicleBookable(actor.company.id, vehicleId, isBookable);
    if (!updated) {
      throw new FleetServiceError(404, "VEHICLE_NOT_FOUND", "Vehicle not found.");
    }
    return updated;
  }

  async listCustomers(actor: TenantActor) {
    return this.store.listCustomers(actor.company.id);
  }

  private async validateCustomerFields(
    companyId: string,
    input: {
      fullName: string;
      phone: string;
      email?: string | null;
      nationalIdExpiry?: string | null;
      licenseExpiry?: string | null;
      nationalId?: string | null;
    },
    excludeCustomerId?: string,
  ): Promise<void> {
    if (!input.fullName?.trim() || !input.phone?.trim()) {
      throw new FleetServiceError(400, "VALIDATION_ERROR", "Customer name and phone are required.");
    }
    const trimmedPhone = input.phone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, "");
    if (!/^[+\d\s().-]{6,24}$/.test(trimmedPhone) || digitsOnly.length < 6) {
      throw new FleetServiceError(
        400,
        "INVALID_PHONE",
        "Please enter a valid phone number (at least 6 digits).",
      );
    }
    const trimmedEmail = input.email?.trim() || "";
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      throw new FleetServiceError(400, "INVALID_EMAIL", "Please enter a valid email address.");
    }
    const todayYmd = new Date().toISOString().slice(0, 10);
    const trimmedIdExpiry = input.nationalIdExpiry?.trim() || "";
    if (trimmedIdExpiry && trimmedIdExpiry.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(400, "EXPIRED_NATIONAL_ID", "Customer ID / passport is expired.");
    }
    const trimmedExpiry = input.licenseExpiry?.trim() || "";
    if (trimmedExpiry && trimmedExpiry.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(400, "EXPIRED_LICENSE", "Customer driver license is expired.");
    }
    const existing = await this.store.listCustomers(companyId);
    const natId = input.nationalId?.trim().toLowerCase() || "";
    for (const c of existing) {
      if (excludeCustomerId && c.id === excludeCustomerId) continue;
      if (c.phone.replace(/\D/g, "") === digitsOnly) {
        throw new FleetServiceError(
          409,
          "DUPLICATE_CUSTOMER",
          "A customer with this phone number already exists.",
        );
      }
      if (natId && c.nationalId?.trim().toLowerCase() === natId) {
        throw new FleetServiceError(
          409,
          "DUPLICATE_CUSTOMER",
          "A customer with this national ID already exists.",
        );
      }
    }
  }

  async createCustomer(
    actor: TenantActor,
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
  ) {
    await this.validateCustomerFields(actor.company.id, input);
    return this.store.createCustomer({ companyId: actor.company.id, ...input });
  }

  async updateCustomer(
    actor: TenantActor,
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
  ) {
    await this.validateCustomerFields(actor.company.id, input, customerId);
    const updated = await this.store.updateCustomer(actor.company.id, customerId, input);
    if (!updated) {
      throw new FleetServiceError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }
    return updated;
  }

  async deleteCustomer(actor: TenantActor, customerId: string) {
    return this.store.deleteCustomer(actor.company.id, customerId);
  }

  async listRentalContracts(actor: TenantActor) {
    const all = await this.store.listRentalContracts(actor.company.id);
    if (actor.role.scopeType === "assigned_branches") {
      return all.filter((c) => actor.branchIds.includes(c.branchId));
    }
    return all;
  }

  async createRentalContract(
    actor: TenantActor,
    input: {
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
    },
  ) {
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(input.vehicleId),
    );
    if (vehicle.status === "maintenance" || vehicle.status === "out_of_service") {
      throw new FleetServiceError(409, "VEHICLE_UNAVAILABLE", "Vehicle is not available for rental.");
    }
    if (!vehicle.branchId) {
      throw new FleetServiceError(
        400,
        "VEHICLE_NOT_IN_BRANCH",
        "Vehicle is still in company central stock. Dispatch and receive it at a branch before creating a rental contract.",
      );
    }
    const hasPricing =
      Number(vehicle.dailyRate1to2 || 0) > 0 ||
      Number(vehicle.dailyRate3to7 || 0) > 0 ||
      Number(vehicle.dailyRate8Plus || 0) > 0;
    if (!hasPricing) {
      throw new FleetServiceError(
        400,
        "VEHICLE_PRICING_REQUIRED",
        "Vehicle must have a price configured in Price List before creating a rental contract.",
      );
    }

    const start = new Date(input.startDate);
    const end = new Date(input.endDate);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
      throw new FleetServiceError(400, "INVALID_DATES", "End date must be on or after start date.");
    }
    const todayYmd = new Date().toISOString().slice(0, 10);
    const startYmd = input.startDate.slice(0, 10);
    if (startYmd < todayYmd) {
      throw new FleetServiceError(400, "INVALID_START_DATE", "Start date cannot be in the past.");
    }
    if (startYmd > todayYmd) {
      throw new FleetServiceError(
        400,
        "FUTURE_CONTRACT_NOT_ALLOWED",
        "Rental contracts must start today. Please create a reservation for future dates.",
      );
    }

    const existingContracts = await this.store.listRentalContracts(actor.company.id);
    const conflict = existingContracts.find(
      (c) =>
        c.vehicleId === vehicle.id &&
        c.status === "active" &&
        c.startDate <= input.endDate &&
        c.endDate >= input.startDate,
    );
    if (conflict) {
      throw new FleetServiceError(
        409,
        "VEHICLE_ALREADY_BOOKED",
        `Vehicle is already booked during these dates (${conflict.contractNumber}: ${conflict.startDate} → ${conflict.endDate}).`,
      );
    }

    const diffDays = Math.max(1, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
    if (diffDays > 365) {
      throw new FleetServiceError(
        400,
        "CONTRACT_TOO_LONG",
        "A single rental contract cannot exceed 365 days.",
      );
    }

    const customerList = await this.store.listCustomers(actor.company.id);
    const customer = customerList.find((c) => c.id === input.customerId);
    if (!customer) {
      throw new FleetServiceError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }
    if (customer.licenseExpiry && customer.licenseExpiry.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(400, "EXPIRED_LICENSE", "Customer driver license is expired.");
    }

    const autoRate =
      diffDays >= 8
        ? Number(vehicle.dailyRate8Plus || vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || 0)
        : diffDays >= 3
          ? Number(vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || 0)
          : Number(vehicle.dailyRate1to2 || 0);

    const dailyRate = autoRate;
    const pickupOdometer = Number(vehicle.mileageOdometer ?? 0);
    const depositAmount = Number(vehicle.securityDeposit ?? 0);
    const subtotal = dailyRate * diffDays;
    const discount = Number(input.discount ?? 0);
    const insuranceFee = Number(input.insuranceFee ?? 0);
    const extraCharges = Number(input.extraCharges ?? 0);
    if (discount < 0 || discount > subtotal) {
      throw new FleetServiceError(
        400,
        "INVALID_DISCOUNT",
        "Discount cannot be negative or exceed the rental subtotal.",
      );
    }
    const totalAmount = Math.max(0, subtotal - discount + insuranceFee + extraCharges);
    const paidAmount = Number(input.paidAmount ?? 0);
    if (paidAmount < 0 || paidAmount > totalAmount) {
      throw new FleetServiceError(
        400,
        "INVALID_PAYMENT",
        "Paid amount cannot be negative or exceed the total contract amount.",
      );
    }

    const contract = await this.store.createRentalContract({
      companyId: actor.company.id,
      branchId: vehicle.branchId,
      vehicleId: vehicle.id,
      customerId: input.customerId,
      startDate: input.startDate,
      endDate: input.endDate,
      returnTime: input.returnTime ?? null,
      pickupOdometer,
      dailyRate,
      totalDays: diffDays,
      subtotal,
      discount,
      insuranceFee,
      extraCharges,
      totalAmount,
      paidAmount: Number(input.paidAmount ?? 0),
      depositAmount,
      notes: input.notes ?? null,
      secondDriverName: input.secondDriverName ?? null,
      secondDriverLicenseNo: input.secondDriverLicenseNo ?? null,
      secondDriverLicenseExpiry: input.secondDriverLicenseExpiry ?? null,
      secondDriverNationalId: input.secondDriverNationalId ?? null,
      secondDriverNationalIdExpiry: input.secondDriverNationalIdExpiry ?? null,
      sponsorName: input.sponsorName ?? null,
      sponsorNationalId: input.sponsorNationalId ?? null,
      sponsorPhone: input.sponsorPhone ?? null,
      customerSignatureDataUrl: input.customerSignatureDataUrl ?? null,
      reservationId: input.reservationId ?? null,
      createdByUserId: actor.user.id,
    });

    if (input.reservationId) {
      await this.store.markReservationConverted(
        actor.company.id,
        input.reservationId,
        contract.id,
        vehicle.id,
      );
      await this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: vehicle.branchId,
        actorUserId: actor.user.id,
        action: "fleet.reservation_converted",
        entityType: "reservation",
        entityId: input.reservationId,
        metadata: {
          contractId: contract.id,
          contractNumber: contract.contractNumber,
          vehicleId: vehicle.id,
          vehiclePlate: vehicle.licensePlate,
        },
      });
    }

    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: vehicle.branchId,
        actorUserId: actor.user.id,
        action: "fleet.rental_contract_created",
        entityType: "rental_contract",
        entityId: contract.id,
        metadata: {
          contractNumber: contract.contractNumber,
          vehicleId: vehicle.id,
          licensePlate: vehicle.licensePlate,
          totalAmount,
        },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: vehicle.branchId,
        actorUserId: actor.user.id,
        action: "fleet.vehicle_booked",
        entityType: "fleet_vehicle",
        entityId: vehicle.id,
        metadata: {
          contractId: contract.id,
          contractNumber: contract.contractNumber,
          startDate: input.startDate,
          endDate: input.endDate,
        },
      }),
    ]);

    return contract;
  }

  async signRentalContract(
    actor: TenantActor,
    contractId: string,
    signatureDataUrl: string,
  ) {
    const existing = (await this.store.listRentalContracts(actor.company.id)).find(
      (c) => c.id === contractId,
    );
    if (!existing) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    if (existing.status !== "active") {
      throw new FleetServiceError(409, "CONTRACT_NOT_ACTIVE", "Only active contracts can be signed.");
    }
    const updated = await this.store.signRentalContract(
      actor.company.id,
      contractId,
      signatureDataUrl,
    );
    if (!updated) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    return updated;
  }

  async completeRentalContract(
    actor: TenantActor,
    contractId: string,
    input: {
      returnOdometer: number;
      returnedAt?: string | null;
      actualDays?: number;
      extraCharges?: number;
      paidAmount?: number;
      returnCondition?: string | null;
      notes?: string | null;
      returnContractImageUrl?: string | null;
    },
  ) {
    const existing = (await this.store.listRentalContracts(actor.company.id)).find(
      (c) => c.id === contractId,
    );
    if (!existing) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    if (existing.status !== "active") {
      throw new FleetServiceError(409, "CONTRACT_NOT_ACTIVE", "Only active contracts can be completed.");
    }
    if (input.returnOdometer <= existing.pickupOdometer) {
      throw new FleetServiceError(
        400,
        "INVALID_ODOMETER",
        "Return odometer must be greater than pickup odometer.",
      );
    }
    const updated = await this.store.completeRentalContract(actor.company.id, contractId, {
      ...input,
      receivedByUserId: actor.user.id,
    });
    if (!updated) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.branchId,
        actorUserId: actor.user.id,
        action: "fleet.rental_contract_completed",
        entityType: "rental_contract",
        entityId: updated.id,
        metadata: {
          contractNumber: updated.contractNumber,
          returnOdometer: input.returnOdometer,
        },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.branchId,
        actorUserId: actor.user.id,
        action: "fleet.vehicle_returned",
        entityType: "fleet_vehicle",
        entityId: updated.vehicleId,
        metadata: {
          contractId: updated.id,
          contractNumber: updated.contractNumber,
          returnOdometer: input.returnOdometer,
        },
      }),
    ]);
    return updated;
  }

  async extendRentalContract(
    actor: TenantActor,
    contractId: string,
    input: {
      newEndDate: string;
      notes?: string | null;
    },
  ) {
    const existing = (await this.store.listRentalContracts(actor.company.id)).find(
      (c) => c.id === contractId,
    );
    if (!existing) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    if (existing.status !== "active") {
      throw new FleetServiceError(409, "CONTRACT_NOT_ACTIVE", "Only active contracts can be extended.");
    }
    if (!input.newEndDate || input.newEndDate <= existing.endDate) {
      throw new FleetServiceError(400, "INVALID_DATE", "New end date must be after the current end date.");
    }

    const startMs = new Date(existing.startDate.slice(0, 10)).getTime();
    const newEndMs = new Date(input.newEndDate.slice(0, 10)).getTime();
    const oldEndMs = new Date(existing.endDate.slice(0, 10)).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(newEndMs) || Number.isNaN(oldEndMs)) {
      throw new FleetServiceError(400, "INVALID_DATE", "Invalid contract date format.");
    }

    const addedDays = Math.max(1, Math.ceil((newEndMs - oldEndMs) / (1000 * 60 * 60 * 24)));
    const newTotalDays = Math.max(1, Math.ceil((newEndMs - startMs) / (1000 * 60 * 60 * 24)));
    const vehicle = await this.store.findFleetVehicleById(existing.vehicleId);
    const fallbackRate = Number(existing.dailyRate || 0);
    const dailyRate = vehicle
      ? newTotalDays >= 8
        ? Number(vehicle.dailyRate8Plus || vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || fallbackRate)
        : newTotalDays >= 3
          ? Number(vehicle.dailyRate3to7 || vehicle.dailyRate1to2 || fallbackRate)
          : Number(vehicle.dailyRate1to2 || fallbackRate)
      : fallbackRate;
    const newSubtotal = newTotalDays * dailyRate;
    const newTotalAmount = Math.max(
      0,
      newSubtotal - Number(existing.discount || 0) + Number(existing.insuranceFee || 0) + Number(existing.extraCharges || 0),
    );
    const addedAmount = newTotalAmount - Number(existing.totalAmount || 0);

    const updated = await this.store.extendRentalContract(actor.company.id, contractId, {
      startDate: existing.endDate,
      addedDays,
      endDate: input.newEndDate.slice(0, 10),
      dailyRate,
      totalDays: newTotalDays,
      subtotal: newSubtotal,
      totalAmount: newTotalAmount,
      extensionCost: addedAmount,
      notes: input.notes,
      createdByUserId: actor.user.id,
    });
    if (!updated) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: updated.branchId,
      actorUserId: actor.user.id,
      action: "fleet.rental_contract_extended",
      entityType: "rental_contract",
      entityId: updated.id,
      metadata: {
        contractNumber: updated.contractNumber,
        previousEndDate: existing.endDate,
        newEndDate: updated.endDate,
        addedDays,
        addedAmount,
        dailyRate,
      },
    });

    return updated;
  }

  async listContractExtensions(actor: TenantActor, contractId: string) {
    const existing = (await this.store.listRentalContracts(actor.company.id)).find(
      (c) => c.id === contractId,
    );
    if (!existing) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    return this.store.listContractExtensions(actor.company.id, contractId);
  }

  async cancelRentalContract(actor: TenantActor, contractId: string) {
    const updated = await this.store.cancelRentalContract(
      actor.company.id,
      contractId,
      actor.user.id,
    );
    if (!updated) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.branchId,
        actorUserId: actor.user.id,
        action: "fleet.rental_contract_cancelled",
        entityType: "rental_contract",
        entityId: updated.id,
        metadata: { contractNumber: updated.contractNumber },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.branchId,
        actorUserId: actor.user.id,
        action: "fleet.vehicle_booking_cancelled",
        entityType: "fleet_vehicle",
        entityId: updated.vehicleId,
        metadata: {
          contractId: updated.id,
          contractNumber: updated.contractNumber,
        },
      }),
    ]);
    return updated;
  }

  async getRentalContractDetails(actor: TenantActor, contractId: string) {
    const contracts = await this.store.listRentalContracts(actor.company.id);
    const contract = contracts.find((c) => c.id === contractId);
    if (!contract) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    const [vouchers, contractLogs, voucherLogs] = await Promise.all([
      this.store.listContractVouchers(actor.company.id, contractId),
      this.store.listAuditLogs(actor.company.id, {
        entityType: "rental_contract",
        entityId: contractId,
        limit: 100,
      }),
      this.store.listAuditLogs(actor.company.id, {
        entityType: "contract_voucher",
        limit: 200,
      }),
    ]);
    const voucherIds = new Set(vouchers.map((v) => v.id));
    const relatedVoucherLogs = voucherLogs.filter(
      (log) =>
        (log.entityId ? voucherIds.has(log.entityId) : false) ||
        (log.metadata as { contractId?: string } | undefined)?.contractId === contractId,
    );
    const auditLogs = [...contractLogs, ...relatedVoucherLogs].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
    return { contract, vouchers, auditLogs };
  }

  async listContractVouchers(actor: TenantActor, contractId: string) {
    return this.store.listContractVouchers(actor.company.id, contractId);
  }

  async createContractVoucher(
    actor: TenantActor,
    contractId: string,
    input: {
      voucherType: "receipt" | "payment" | "refund";
      amount: number;
      paymentMethod: "cash" | "knet" | "link" | "bank_transfer" | "cheque";
      paymentDate: string;
      referenceNo?: string | null;
      bankName?: string | null;
      description?: string | null;
    },
  ) {
    const contracts = await this.store.listRentalContracts(actor.company.id);
    const contract = contracts.find((c) => c.id === contractId);
    if (!contract) {
      throw new FleetServiceError(404, "CONTRACT_NOT_FOUND", "Rental contract not found.");
    }
    if (!Number.isFinite(input.amount) || input.amount <= 0) {
      throw new FleetServiceError(400, "INVALID_AMOUNT", "Voucher amount must be greater than zero.");
    }
    const created = await this.store.createContractVoucher({
      companyId: actor.company.id,
      branchId: contract.branchId,
      contractId: contract.id,
      voucherType: input.voucherType,
      amount: input.amount,
      currencyCode: contract.currencyCode || actor.company.baseCurrency || "EGP",
      paymentMethod: input.paymentMethod,
      paymentDate: input.paymentDate || new Date().toISOString().slice(0, 10),
      referenceNo: input.referenceNo ?? null,
      bankName: input.bankName ?? null,
      description: input.description ?? null,
      createdByUserId: actor.user.id,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: contract.branchId,
      actorUserId: actor.user.id,
      action: `fleet.contract_voucher_${input.voucherType}`,
      entityType: "contract_voucher",
      entityId: created.id,
      metadata: {
        contractId: contract.id,
        contractNumber: contract.contractNumber,
        voucherNumber: created.voucherNumber,
        amount: created.amount,
        paymentMethod: created.paymentMethod,
      },
    });
    return created;
  }

  async listAuditLogs(
    actor: TenantActor,
    filter?: {
      entityType?: string;
      entityId?: string;
      actorUserId?: string;
      limit?: number;
    },
  ) {
    const logs = await this.store.listAuditLogs(actor.company.id, filter);
    if (actor.role.scopeType === "assigned_branches") {
      return logs.filter(
        (l) => l.branchId != null && actor.branchIds.includes(l.branchId),
      );
    }
    return logs;
  }

  // ============================================================================
  // Phase 3: Drivers Directory & Vehicle Movements / Branch Transfers
  // ============================================================================

  async listDrivers(actor: TenantActor) {
    return this.store.listDrivers(actor.company.id);
  }

  async createDriver(
    actor: TenantActor,
    input: {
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
    },
  ) {
    if (!input.fullName?.trim() || !input.phonePrimary?.trim() || !input.licenseNumber?.trim()) {
      throw new FleetServiceError(
        400,
        "VALIDATION_ERROR",
        "Driver name, primary phone, and license number are required.",
      );
    }
    const todayYmd = new Intl.DateTimeFormat("en-CA", {
      timeZone: actor.company.timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    if (
      input.licenseIssueDate &&
      input.licenseExpiryDate &&
      input.licenseExpiryDate.slice(0, 10) < input.licenseIssueDate.slice(0, 10)
    ) {
      throw new FleetServiceError(
        400,
        "LICENSE_EXPIRY_BEFORE_ISSUE",
        "Driver license expiry date cannot be earlier than the issue date.",
      );
    }
    if (input.licenseExpiryDate && input.licenseExpiryDate.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(
        400,
        "EXPIRED_LICENSE",
        "Driver license is expired. Please enter a valid future expiry date.",
      );
    }
    const driver = await this.store.createDriver({
      companyId: actor.company.id,
      ...input,
      createdByUserId: actor.user.id,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      actorUserId: actor.user.id,
      action: "fleet.driver_created",
      entityType: "driver",
      entityId: driver.id,
      metadata: { fullName: driver.fullName, licenseNumber: driver.licenseNumber },
    });
    return driver;
  }

  async updateDriver(
    actor: TenantActor,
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
      nationalIdNumber?: string | null;
      idCardPhotoUrl?: string | null;
      passportPhotoUrl?: string | null;
      licensePhotoUrl?: string | null;
      address?: string | null;
      status?: "active" | "inactive";
    },
  ) {
    const todayYmd = new Intl.DateTimeFormat("en-CA", {
      timeZone: actor.company.timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    if (
      input.licenseIssueDate &&
      input.licenseExpiryDate &&
      input.licenseExpiryDate.slice(0, 10) < input.licenseIssueDate.slice(0, 10)
    ) {
      throw new FleetServiceError(
        400,
        "LICENSE_EXPIRY_BEFORE_ISSUE",
        "Driver license expiry date cannot be earlier than the issue date.",
      );
    }
    if (input.licenseExpiryDate && input.licenseExpiryDate.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(
        400,
        "EXPIRED_LICENSE",
        "Driver license is expired. Please enter a valid future expiry date.",
      );
    }
    const updated = await this.store.updateDriver(actor.company.id, driverId, input);
    if (!updated) {
      throw new FleetServiceError(404, "DRIVER_NOT_FOUND", "Driver not found.");
    }
    return updated;
  }

  async deleteDriver(actor: TenantActor, driverId: string) {
    return this.store.deleteDriver(actor.company.id, driverId);
  }

  async listVehicleMovements(
    actor: TenantActor,
    filter?: { vehicleId?: string; status?: string; toBranchId?: string },
  ) {
    const list = await this.store.listVehicleMovements(actor.company.id, filter);
    if (actor.role.scopeType === "assigned_branches") {
      const vehicles = await this.store.listFleetVehicles(
        actor.company.id,
        undefined,
        actor.branchIds,
      );
      const visibleVehicleIds = new Set(vehicles.map((v) => v.id));
      for (const m of list) {
        if (
          actor.branchIds.includes(m.toBranchId) ||
          (m.fromBranchId != null && actor.branchIds.includes(m.fromBranchId))
        ) {
          visibleVehicleIds.add(m.vehicleId);
        }
      }
      return list.filter((m) => visibleVehicleIds.has(m.vehicleId));
    }
    return list;
  }

  async dispatchVehicleMovement(
    actor: TenantActor,
    input: {
      vehicleId: string;
      toBranchId: string;
      driverId: string;
      dispatchOdometerKm: number;
      notes?: string | null;
    },
  ) {
    if (actor.company.operatingMode === "local_partner") {
      throw new FleetServiceError(
        400,
        "LOCAL_PARTNER_NO_MOVEMENTS",
        "Local partner companies do not use inter-branch vehicle movements.",
      );
    }
    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(input.vehicleId),
    );
    if (!input.toBranchId || !input.driverId) {
      throw new FleetServiceError(400, "VALIDATION_ERROR", "Destination branch and driver are required.");
    }
    const drivers = await this.store.listDrivers(actor.company.id);
    const driver = drivers.find((d) => d.id === input.driverId);
    if (!driver || driver.status !== "active") {
      throw new FleetServiceError(400, "DRIVER_UNAVAILABLE", "Selected driver is not active.");
    }
    const todayYmd = new Intl.DateTimeFormat("en-CA", {
      timeZone: actor.company.timezone || "UTC",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(new Date());
    if (driver.licenseExpiryDate && driver.licenseExpiryDate.slice(0, 10) < todayYmd) {
      throw new FleetServiceError(
        400,
        "EXPIRED_DRIVER_LICENSE",
        "Selected driver's license is expired and cannot be assigned to a movement.",
      );
    }
    if (vehicle.branchId && vehicle.branchId === input.toBranchId) {
      throw new FleetServiceError(400, "SAME_BRANCH", "Vehicle is already assigned to this branch.");
    }
    const companyBranches = await this.store.listBranchesByCompanyId(actor.company.id);
    const toBranch = companyBranches.find((b) => b.id === input.toBranchId);
    if (!toBranch) {
      throw new FleetServiceError(404, "BRANCH_NOT_FOUND", "Destination branch not found.");
    }
    if (vehicle.branchId) {
      const fromBranch = companyBranches.find((b) => b.id === vehicle.branchId);
      if (
        fromBranch &&
        fromBranch.countryCode.toUpperCase() !== toBranch.countryCode.toUpperCase()
      ) {
        throw new FleetServiceError(
          400,
          "CROSS_COUNTRY_MOVEMENT_DENIED",
          "Vehicles cannot be moved to a branch in a different country.",
        );
      }
    }
    const actorName = actor.user.fullName || actor.user.email || "Staff";
    const movement = await this.store.dispatchVehicleMovement({
      companyId: actor.company.id,
      vehicleId: vehicle.id,
      fromBranchId: vehicle.branchId ?? null,
      toBranchId: input.toBranchId,
      driverId: input.driverId,
      dispatchOdometerKm: Number(input.dispatchOdometerKm ?? vehicle.mileageOdometer ?? 0),
      dispatchedByUserId: actor.user.id,
      dispatchedByName: actorName,
      notes: input.notes ?? null,
    });

    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: vehicle.branchId,
        actorUserId: actor.user.id,
        action: "fleet.movement_dispatched",
        entityType: "fleet_vehicle",
        entityId: vehicle.id,
        metadata: {
          movementNumber: movement.movementNumber,
          fromBranch: movement.fromBranchName,
          toBranch: movement.toBranchName,
          driverName: movement.driverName,
          dispatchOdometerKm: movement.dispatchOdometerKm,
        },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: vehicle.branchId,
        actorUserId: actor.user.id,
        action: "fleet.movement_dispatched",
        entityType: "vehicle_movement",
        entityId: movement.id,
        metadata: {
          movementNumber: movement.movementNumber,
          licensePlate: vehicle.licensePlate,
          driverName: movement.driverName,
        },
      }),
    ]);

    return movement;
  }

  async receiveVehicleMovement(
    actor: TenantActor,
    movementId: string,
    input: { arrivalOdometerKm: number; notes?: string | null },
  ) {
    if (actor.role.scopeType === "assigned_branches") {
      const existingList = await this.store.listVehicleMovements(actor.company.id);
      const target = existingList.find((m) => m.id === movementId);
      if (!target) {
        throw new FleetServiceError(404, "MOVEMENT_NOT_FOUND", "Pending movement not found.");
      }
      if (!actor.branchIds.includes(target.toBranchId)) {
        throw new FleetServiceError(
          403,
          "BRANCH_SCOPE_DENIED",
          "Only employees of the destination branch can receive this vehicle.",
        );
      }
    }
    const actorName = actor.user.fullName || actor.user.email || "Staff";
    const updated = await this.store.receiveVehicleMovement(actor.company.id, movementId, {
      arrivalOdometerKm: Number(input.arrivalOdometerKm ?? 0),
      receivedByUserId: actor.user.id,
      receivedByName: actorName,
      notes: input.notes ?? null,
    });
    if (!updated) {
      throw new FleetServiceError(404, "MOVEMENT_NOT_FOUND", "Pending movement not found.");
    }

    await Promise.all([
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.toBranchId,
        actorUserId: actor.user.id,
        action: "fleet.movement_received",
        entityType: "fleet_vehicle",
        entityId: updated.vehicleId,
        metadata: {
          movementNumber: updated.movementNumber,
          toBranch: updated.toBranchName,
          arrivalOdometerKm: updated.arrivalOdometerKm,
        },
      }),
      this.store.recordAuditLog({
        companyId: actor.company.id,
        branchId: updated.toBranchId,
        actorUserId: actor.user.id,
        action: "fleet.movement_received",
        entityType: "vehicle_movement",
        entityId: updated.id,
        metadata: {
          movementNumber: updated.movementNumber,
          arrivalOdometerKm: updated.arrivalOdometerKm,
        },
      }),
    ]);

    return updated;
  }

  async cancelVehicleMovement(actor: TenantActor, movementId: string) {
    const updated = await this.store.cancelVehicleMovement(actor.company.id, movementId);
    if (!updated) {
      throw new FleetServiceError(404, "MOVEMENT_NOT_FOUND", "Pending movement not found.");
    }
    return updated;
  }

  async listReservations(actor: TenantActor): Promise<ReservationRecord[]> {
    const rows = await this.store.listReservations(actor.company.id, {
      includeNetwork: actor.company.operatingMode === "network_main",
    });
    if (actor.role.scopeType === "assigned_branches") {
      return rows.filter((r) => actor.branchIds.includes(r.branchId));
    }
    return rows;
  }

  async getReservation(actor: TenantActor, reservationId: string): Promise<ReservationRecord> {
    const reservation = await this.store.findReservationById(actor.company.id, reservationId);
    if (!reservation) {
      throw new FleetServiceError(404, "RESERVATION_NOT_FOUND", "Reservation not found.");
    }
    if (
      actor.role.scopeType === "assigned_branches" &&
      !actor.branchIds.includes(reservation.branchId)
    ) {
      throw new FleetServiceError(403, "BRANCH_SCOPE_DENIED", "You do not have access to this branch reservation.");
    }
    return reservation;
  }

  async createReservation(
    actor: TenantActor,
    input: {
      branchId: string;
      returnBranchId?: string | null;
      customerId: string;
      variantId: string;
      allowSimilar?: boolean;
      source?: ReservationSource;
      externalBookingRef?: string | null;
      externalMetadata?: Record<string, unknown> | null;
      status?: ReservationStatus;
      pickupDate: string;
      pickupTime?: string | null;
      returnDate: string;
      returnTime?: string | null;
      dailyRate?: number;
      notes?: string | null;
    },
  ): Promise<ReservationRecord> {
    if (
      actor.role.scopeType === "assigned_branches" &&
      !actor.branchIds.includes(input.branchId)
    ) {
      throw new FleetServiceError(403, "BRANCH_SCOPE_DENIED", "You cannot create reservations for this branch.");
    }
    if (!input.customerId || !input.variantId || !input.branchId) {
      throw new FleetServiceError(400, "INVALID_INPUT", "Branch, customer, and variant are required.");
    }
    if (!input.pickupDate || !input.returnDate) {
      throw new FleetServiceError(400, "INVALID_DATES", "Pickup and return dates are required.");
    }
    const startMs = new Date(input.pickupDate).getTime();
    const endMs = new Date(input.returnDate).getTime();
    if (Number.isNaN(startMs) || Number.isNaN(endMs) || endMs < startMs) {
      throw new FleetServiceError(400, "INVALID_DATES", "Return date must be on or after pickup date.");
    }
    const totalDays = Math.max(1, Math.ceil((endMs - startMs) / (1000 * 60 * 60 * 24)));

    const variant = await this.store.findVehicleVariantById(input.variantId);
    if (!variant || variant.companyId !== actor.company.id) {
      throw new FleetServiceError(404, "VARIANT_NOT_FOUND", "Vehicle variant not found.");
    }
    const customers = await this.store.listCustomers(actor.company.id);
    const customer = customers.find((c) => c.id === input.customerId);
    if (!customer) {
      throw new FleetServiceError(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    }

    const dailyRate =
      input.dailyRate != null && Number.isFinite(input.dailyRate) && input.dailyRate >= 0
        ? Number(input.dailyRate)
        : 0;
    const estimatedTotal = Math.max(0, dailyRate * totalDays);
    const initialStatus: ReservationStatus =
      input.status === "pending" ? "pending" : "confirmed";

    const created = await this.store.createReservation({
      companyId: actor.company.id,
      branchId: input.branchId,
      returnBranchId: input.returnBranchId || null,
      customerId: input.customerId,
      variantId: input.variantId,
      allowSimilar: input.allowSimilar ?? true,
      source: input.source || "phone",
      externalBookingRef: input.externalBookingRef ?? null,
      externalMetadata: input.externalMetadata ?? null,
      status: initialStatus,
      pickupDate: input.pickupDate,
      pickupTime: input.pickupTime ?? null,
      returnDate: input.returnDate,
      returnTime: input.returnTime ?? null,
      dailyRate,
      totalDays,
      estimatedTotal,
      notes: input.notes ?? null,
      createdByUserId: actor.user.id,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: created.branchId,
      actorUserId: actor.user.id,
      action: "fleet.reservation_created",
      entityType: "reservation",
      entityId: created.id,
      metadata: {
        reservationNumber: created.reservationNumber,
        variantId: created.variantId,
        source: created.source,
        allowSimilar: created.allowSimilar,
      },
    });

    return created;
  }

  async updateReservationStatus(
    actor: TenantActor,
    reservationId: string,
    status: ReservationStatus,
  ): Promise<ReservationRecord> {
    const existing = await this.getReservation(actor, reservationId);
    if (existing.status === "converted") {
      throw new FleetServiceError(409, "RESERVATION_ALREADY_CONVERTED", "Converted reservations cannot change status.");
    }
    const allowedNext: ReservationStatus[] = ["pending", "confirmed", "cancelled", "no_show"];
    if (!allowedNext.includes(status)) {
      throw new FleetServiceError(400, "INVALID_STATUS", "Invalid reservation status.");
    }
    const updated = await this.store.updateReservationStatus(
      actor.company.id,
      reservationId,
      status,
      status === "cancelled" ? actor.user.id : null,
    );
    if (!updated) {
      throw new FleetServiceError(404, "RESERVATION_NOT_FOUND", "Reservation not found.");
    }

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: updated.branchId,
      actorUserId: actor.user.id,
      action: `fleet.reservation_${status}`,
      entityType: "reservation",
      entityId: updated.id,
      metadata: {
        reservationNumber: updated.reservationNumber,
        previousStatus: existing.status,
        nextStatus: status,
      },
    });

    return updated;
  }

  async getReservationAvailableVehicles(
    actor: TenantActor,
    reservationId: string,
  ): Promise<{
    reservation: ReservationRecord;
    exactMatches: FleetVehicleRecord[];
    similarMatches: FleetVehicleRecord[];
  }> {
    const reservation = await this.getReservation(actor, reservationId);
    const [allVehicles, contracts, variants] = await Promise.all([
      this.store.listFleetVehicles(actor.company.id, { branchId: reservation.branchId }),
      this.store.listRentalContracts(actor.company.id),
      this.store.listVehicleVariants(actor.company.id),
    ]);

    const variantById = new Map(variants.map((v) => [v.id, v]));
    const reservedVariant = variantById.get(reservation.variantId);

    const overlappingVehicleIds = new Set(
      contracts
        .filter(
          (c) =>
            c.status === "active" &&
            c.startDate <= reservation.returnDate &&
            c.endDate >= reservation.pickupDate,
        )
        .map((c) => c.vehicleId),
    );

    const candidateVehicles = allVehicles.filter(
      (v) =>
        v.status === "available" &&
        !overlappingVehicleIds.has(v.id),
    );

    const exactMatches = candidateVehicles.filter(
      (v) => v.variantId === reservation.variantId,
    );

    const isSimilarVariant = (vr: VehicleVariantRecord | undefined) => {
      if (!vr || !reservedVariant) return false;
      if (reservedVariant.category && vr.category && vr.category === reservedVariant.category) {
        return true;
      }
      if (reservedVariant.sippCode && vr.sippCode && vr.sippCode === reservedVariant.sippCode) {
        return true;
      }
      if (
        vr.make.toLowerCase() === reservedVariant.make.toLowerCase() &&
        vr.model.toLowerCase() === reservedVariant.model.toLowerCase()
      ) {
        return true;
      }
      return false;
    };

    const similarMatches = candidateVehicles
      .filter((v) => {
        if (v.variantId === reservation.variantId) return false;
        const vr = v.variantId ? variantById.get(v.variantId) : undefined;
        return isSimilarVariant(vr);
      })
      .sort((a, b) => {
        const va = a.variantId ? variantById.get(a.variantId) : undefined;
        const vb = b.variantId ? variantById.get(b.variantId) : undefined;
        const score = (vr: VehicleVariantRecord | undefined) => {
          if (!vr || !reservedVariant) return 0;
          let s = 0;
          if (reservedVariant.category && vr.category === reservedVariant.category) s += 2;
          if (reservedVariant.sippCode && vr.sippCode === reservedVariant.sippCode) s += 1;
          return s;
        };
        return score(vb) - score(va);
      });

    return {
      reservation,
      exactMatches,
      similarMatches,
    };
  }

  async convertReservationToContract(
    actor: TenantActor,
    reservationId: string,
    input: {
      vehicleId: string;
      pickupOdometer?: number;
      dailyRate?: number;
      discount?: number;
      insuranceFee?: number;
      notes?: string | null;
    },
  ) {
    const reservation = await this.getReservation(actor, reservationId);
    if (reservation.status !== "pending" && reservation.status !== "confirmed") {
      throw new FleetServiceError(
        409,
        "RESERVATION_NOT_CONVERTIBLE",
        "Only pending or confirmed reservations can be converted to a contract.",
      );
    }
    if (!input.vehicleId) {
      throw new FleetServiceError(400, "VEHICLE_REQUIRED", "A vehicle must be selected to convert the reservation.");
    }

    const vehicle = this.assertVehicleScope(
      actor,
      await this.store.findFleetVehicleById(input.vehicleId),
    );

    const todayYmd = new Date().toISOString().slice(0, 10);
    const effectiveEndDate =
      reservation.returnDate >= todayYmd ? reservation.returnDate : todayYmd;

    const contract = await this.createRentalContract(actor, {
      vehicleId: vehicle.id,
      customerId: reservation.customerId,
      startDate: todayYmd,
      endDate: effectiveEndDate,
      returnTime: reservation.returnTime ?? null,
      pickupOdometer: input.pickupOdometer ?? vehicle.mileageOdometer,
      dailyRate: input.dailyRate ?? reservation.dailyRate,
      discount: input.discount ?? 0,
      insuranceFee: input.insuranceFee ?? 0,
      notes: input.notes ?? reservation.notes ?? null,
      reservationId: reservation.id,
    });

    const updatedReservation = await this.store.markReservationConverted(
      actor.company.id,
      reservation.id,
      contract.id,
      vehicle.id,
    );

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: reservation.branchId,
      actorUserId: actor.user.id,
      action: "fleet.reservation_converted",
      entityType: "reservation",
      entityId: reservation.id,
      metadata: {
        reservationNumber: reservation.reservationNumber,
        contractId: contract.id,
        contractNumber: contract.contractNumber,
        vehicleId: vehicle.id,
        vehiclePlate: vehicle.licensePlate,
      },
    });

    return {
      reservation: updatedReservation ?? reservation,
      contract,
    };
  }

  async listBankAccounts(
    actor: TenantActor,
    filter?: { accountType?: "bank" | "credit_card"; activeOnly?: boolean },
  ) {
    return this.store.listBankAccounts(actor.company.id, filter);
  }

  async createBankAccount(
    actor: TenantActor,
    input: {
      accountType: "bank" | "credit_card";
      accountName: string;
      accountCode?: string | null;
      currency: string;
      accountNumber?: string | null;
      bankName?: string | null;
      bankIdentifierCode?: string | null;
      description?: string | null;
      isPrimary?: boolean;
      branchId?: string | null;
    },
  ) {
    const created = await this.store.createBankAccount({
      companyId: actor.company.id,
      branchId: input.branchId ?? null,
      accountType: input.accountType,
      accountName: input.accountName,
      accountCode: input.accountCode ?? null,
      currency: input.currency.toUpperCase(),
      accountNumber: input.accountType === "bank" ? (input.accountNumber ?? null) : null,
      bankName: input.bankName ?? null,
      bankIdentifierCode: input.accountType === "bank" ? (input.bankIdentifierCode ?? null) : null,
      description: input.description ?? null,
      isPrimary: input.accountType === "bank" ? Boolean(input.isPrimary) : false,
      createdByUserId: actor.user.id,
    });

    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: created.branchId,
      actorUserId: actor.user.id,
      action: "finance.bank_account_created",
      entityType: "bank_account",
      entityId: created.id,
      metadata: {
        accountType: created.accountType,
        accountName: created.accountName,
        currency: created.currency,
        isPrimary: created.isPrimary,
      },
    });

    return created;
  }

  async updateBankAccount(
    actor: TenantActor,
    accountId: string,
    input: {
      accountType?: "bank" | "credit_card";
      accountName?: string;
      accountCode?: string | null;
      currency?: string;
      accountNumber?: string | null;
      bankName?: string | null;
      bankIdentifierCode?: string | null;
      description?: string | null;
      isPrimary?: boolean;
      isActive?: boolean;
    },
  ) {
    const updated = await this.store.updateBankAccount(actor.company.id, accountId, {
      ...input,
      currency: input.currency ? input.currency.toUpperCase() : undefined,
    });
    if (!updated) {
      throw new FleetServiceError(404, "BANK_ACCOUNT_NOT_FOUND", "Bank account not found.");
    }
    return updated;
  }

  async deleteBankAccount(actor: TenantActor, accountId: string) {
    const deleted = await this.store.deleteBankAccount(actor.company.id, accountId);
    if (!deleted) {
      throw new FleetServiceError(404, "BANK_ACCOUNT_NOT_FOUND", "Bank account not found.");
    }
    return { id: accountId, deleted: true };
  }

  async getBankingOverview(
    actor: TenantActor,
    options?: { days?: number; accountId?: string },
  ) {
    return this.store.getBankingOverview(actor.company.id, options);
  }

  async listChartAccounts(
    actor: TenantActor,
    filter?: { category?: "asset" | "liability" | "equity" | "income" | "expense"; activeOnly?: boolean },
  ) {
    return this.store.listChartAccounts(actor.company.id, filter);
  }

  async createChartAccount(
    actor: TenantActor,
    input: {
      accountCategory: "asset" | "liability" | "equity" | "income" | "expense";
      accountType: string;
      accountName: string;
      accountCode?: string | null;
      parentAccountId?: string | null;
      description?: string | null;
      isSubAccount?: boolean;
      isWatchlist?: boolean;
    },
  ) {
    if (input.isSubAccount && !input.parentAccountId) {
      throw new FleetServiceError(400, "PARENT_ACCOUNT_REQUIRED", "Parent account is required for a sub-account.");
    }
    const created = await this.store.createChartAccount({
      companyId: actor.company.id,
      accountCategory: input.accountCategory,
      accountType: input.accountType,
      accountName: input.accountName,
      accountCode: input.accountCode ?? null,
      parentAccountId: input.parentAccountId ?? null,
      description: input.description ?? null,
      isSubAccount: Boolean(input.isSubAccount),
      isWatchlist: Boolean(input.isWatchlist),
      createdByUserId: actor.user.id,
    });
    await this.store.recordAuditLog({
      companyId: actor.company.id,
      branchId: null,
      actorUserId: actor.user.id,
      action: "finance.chart_account_created",
      entityType: "chart_account",
      entityId: created.id,
      metadata: {
        accountCategory: created.accountCategory,
        accountType: created.accountType,
        accountName: created.accountName,
        accountCode: created.accountCode,
      },
    });
    return created;
  }

  async updateChartAccount(
    actor: TenantActor,
    accountId: string,
    input: {
      accountCategory?: "asset" | "liability" | "equity" | "income" | "expense";
      accountType?: string;
      accountName?: string;
      accountCode?: string | null;
      parentAccountId?: string | null;
      description?: string | null;
      isSubAccount?: boolean;
      isWatchlist?: boolean;
      isActive?: boolean;
    },
  ) {
    if (input.parentAccountId && input.parentAccountId === accountId) {
      throw new FleetServiceError(400, "INVALID_PARENT_ACCOUNT", "An account cannot be its own parent.");
    }
    const updated = await this.store.updateChartAccount(actor.company.id, accountId, input);
    if (!updated) {
      throw new FleetServiceError(404, "CHART_ACCOUNT_NOT_FOUND", "Chart account not found.");
    }
    return updated;
  }

  async deleteChartAccount(actor: TenantActor, accountId: string) {
    const deleted = await this.store.deleteChartAccount(actor.company.id, accountId);
    if (!deleted) {
      throw new FleetServiceError(
        400,
        "CHART_ACCOUNT_CANNOT_DELETE",
        "Account not found or is a protected system account.",
      );
    }
    return { id: accountId, deleted: true };
  }

  async getChartAccountDetail(actor: TenantActor, accountId: string) {
    const detail = await this.store.getChartAccountDetail(actor.company.id, accountId);
    if (!detail) {
      throw new FleetServiceError(404, "CHART_ACCOUNT_NOT_FOUND", "Chart account not found.");
    }
    return detail;
  }
}
