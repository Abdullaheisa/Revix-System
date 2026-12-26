import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type {
  ContractVoucherRecord,
  ContractVoucherType,
  VoucherPaymentMethod,
} from "./contracts/rentals.ts";
import type {
  ActionTokenRecord,
  ActionTokenType,
  AuditLogInput,
  AuditLogRecord,
  AuthDataStore,
  BranchRecord,
  CompanyMembershipRecord,
  CompanyNetworkInvitationRecord,
  CompanyNetworkLinkRecord,
  CompanyOperatingMode,
  CompanyRecord,
  CompanyRoleRecord,
  CreateBranchInput,
  CreateCompanyInput,
  CreateCompanyMembershipInput,
  CreateCompanyRoleInput,
  CreateEmployeeInvitationInput,
  CreateFleetPriceListInput,
  CreateFleetVehicleInput,
  CreateNetworkInvitationInput,
  CreateNetworkLinkInput,
  CreatePurchaseOrderInput,
  CreateRentalInclusionInput,
  CreateVehicleBodyStyleInput,
  CreateVehicleColorInput,
  CreateVehiclePhotoInput,
  CreateVehicleVariantInput,
  CreateVendorInput,
  EmployeeInvitationRecord,
  FleetPriceListRecord,
  FleetVehicleFilterOptions,
  FleetVehicleRecord,
  FleetVehicleStatus,
  NetworkInvitationStatus,
  NetworkLinkStatus,
  NetworkPermittedBranchRecord,
  PurchaseOrderItemRecord,
  PurchaseOrderRecord,
  PurchaseOrderStatus,
  ReceiveVehicleFromPoInput,
  RentalInclusionRecord,
  SessionRecord,
  UpdateBranchInput,
  UpdateCompanyInput,
  UpdateCompanyMembershipInput,
  UpdateCompanyRoleInput,
  UpdateFleetPriceListInput,
  UpdateFleetVehicleInput,
  UpdateRentalInclusionInput,
  UpdateVehicleVariantInput,
  UpdateVendorInput,
  UserRecord,
  UserStatus,
  VehicleBodyStyleRecord,
  VehicleCategory,
  VehicleColorRecord,
  VehiclePhotoRecord,
  VehicleVariantRecord,
  VendorCategory,
  VendorRecord,
} from "./store.ts";

interface SerializedStoreSnapshot {
  users: UserRecord[];
  sessions: SessionRecord[];
  actionTokens: ActionTokenRecord[];
  companies: CompanyRecord[];
  branches: BranchRecord[];
  roles: CompanyRoleRecord[];
  memberships: CompanyMembershipRecord[];
  invitations: EmployeeInvitationRecord[];
  variants?: VehicleVariantRecord[];
  vendors?: VendorRecord[];
  purchaseOrders?: PurchaseOrderRecord[];
  purchaseOrderItems?: PurchaseOrderItemRecord[];
  vehicles?: FleetVehicleRecord[];
  vehiclePhotos?: VehiclePhotoRecord[];
  rentalInclusions?: RentalInclusionRecord[];
  auditLogs: AuditLogRecord[];
}

export class InMemoryAuthDataStore implements AuthDataStore {
  private readonly usersById = new Map<string, UserRecord>();
  private readonly userIdByEmail = new Map<string, string>();
  private readonly sessionsByHash = new Map<string, SessionRecord>();
  private readonly actionTokensByHash = new Map<string, ActionTokenRecord>();
  private readonly reservationsById = new Map<string, any>();
  private readonly companiesById = new Map<string, CompanyRecord>();
  private readonly companyIdByOwnerUserId = new Map<string, string>();
  private readonly branchesById = new Map<string, BranchRecord>();
  private readonly rolesById = new Map<string, CompanyRoleRecord>();
  private readonly membershipsById = new Map<string, CompanyMembershipRecord>();
  private readonly membershipIdByUserId = new Map<string, string>();
  private readonly invitationsById = new Map<string, EmployeeInvitationRecord>();
  private readonly invitationIdByTokenHash = new Map<string, string>();
  private readonly networkLinksById = new Map<string, CompanyNetworkLinkRecord>();
  private readonly permittedBranchesByLinkId = new Map<string, NetworkPermittedBranchRecord[]>();
  private readonly networkInvitationsById = new Map<string, CompanyNetworkInvitationRecord>();
  private readonly networkInvitationIdByTokenHash = new Map<string, string>();
  private readonly variantsById = new Map<string, VehicleVariantRecord>();
  private readonly vendorsById = new Map<string, VendorRecord>();
  private readonly purchaseOrdersById = new Map<string, PurchaseOrderRecord>();
  private readonly purchaseOrderItemsByPoId = new Map<string, PurchaseOrderItemRecord[]>();
  private readonly vehiclesById = new Map<string, FleetVehicleRecord>();
  private readonly vehiclePhotosById = new Map<string, VehiclePhotoRecord>();
  private readonly rentalInclusionsById = new Map<string, RentalInclusionRecord>();
  private readonly vehicleColorsById = new Map<string, VehicleColorRecord>();
  private readonly vehicleBodyStylesById = new Map<string, VehicleBodyStyleRecord>();
  private readonly fleetPriceListsById = new Map<string, FleetPriceListRecord>();
  private readonly contractVouchersById = new Map<string, ContractVoucherRecord>();
  public readonly auditLogs: AuditLogRecord[] = [];
  private readonly persistFilePath: string | null;

  constructor(options?: { persistFilePath?: string }) {
    this.persistFilePath = options?.persistFilePath ?? null;
    if (this.persistFilePath) {
      this.loadFromDisk();
    }
    this.seedDefaultVehiclePhotos();
    this.seedDefaultRentalInclusions();
  }

  private seedDefaultVehiclePhotos(): void {
    if (this.vehiclePhotosById.size > 0) return;
    const defaults = [
      { name: "Hyundai i20 Automatic", url: "https://images.unsplash.com/photo-1590362891991-f776e747a588?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Hyundai i10 Manual", url: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Hyundai i10 Automatic", url: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Hyundai H1 Automatic", url: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Toyota Yaris 2024", url: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Toyota Corolla 2024", url: "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Toyota Camry 2024", url: "https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Nissan Sunny 2024", url: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "BMW 5 Series", url: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=800&q=80", category: "General" },
      { name: "Kia Sportage 2024", url: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=800&q=80", category: "General" },
    ];
    for (const d of defaults) {
      const id = crypto.randomUUID();
      this.vehiclePhotosById.set(id, {
        id,
        companyId: "global",
        vehicleName: d.name,
        photoUrl: d.url,
        category: d.category,
        createdAt: new Date(),
      });
    }
  }

  private seedDefaultRentalInclusions(): void {
    if (this.rentalInclusionsById.size > 0) return;
    const defaults = [
      { name: "Free Cancellation (24)", description: "Free cancellation up to 24-48 hours before pickup" },
      { name: "Free Amendment", description: "Modify dates and details without extra fees" },
      { name: "Third Party Liability (TPL)", description: "Mandatory third party liability protection" },
      { name: "Unlimited Mileage", description: "No daily distance limitations" },
      { name: "24/7 Customer Support", description: "Round-the-clock road and concierge assistance" },
      { name: "Collision Damage Waiver (CDW)", description: "Reduces financial liability in case of vehicle body damage" },
      { name: "Theft Protection (TP)", description: "Protection against full or partial vehicle theft" },
      { name: "Airport Surcharge Included", description: "Airport terminal concession fees and taxes included" },
      { name: "Sanitized & Clean Vehicle", description: "Deeply cleaned and sanitized before every handover" },
      { name: "Free Additional Driver", description: "One supplementary authorized driver included at zero charge" },
      { name: "GPS Navigation System", description: "Satellite GPS unit or integrated smart car navigation" },
      { name: "Roadside Assistance 24/7", description: "Emergency breakdown, towing, and tire replacement assistance" },
    ];
    for (const d of defaults) {
      const id = crypto.randomUUID();
      this.rentalInclusionsById.set(id, {
        id,
        companyId: "global",
        name: d.name,
        description: d.description,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
  }

  private loadFromDisk(): void {
    if (!this.persistFilePath || !fs.existsSync(this.persistFilePath)) {
      return;
    }

    try {
      const raw = fs.readFileSync(this.persistFilePath, "utf8");
      const parsed = JSON.parse(raw) as Partial<SerializedStoreSnapshot>;

      for (const u of parsed.users ?? []) {
        const record: UserRecord = {
          ...u,
          emailVerifiedAt: u.emailVerifiedAt
            ? new Date(u.emailVerifiedAt)
            : null,
          createdAt: new Date(u.createdAt),
          updatedAt: new Date(u.updatedAt),
        };
        this.usersById.set(record.id, record);
        this.userIdByEmail.set(record.email.toLowerCase(), record.id);
      }

      for (const s of parsed.sessions ?? []) {
        const record: SessionRecord = {
          ...s,
          expiresAt: new Date(s.expiresAt),
          revokedAt: s.revokedAt ? new Date(s.revokedAt) : null,
          createdAt: new Date(s.createdAt),
        };
        this.sessionsByHash.set(record.tokenHash, record);
      }

      for (const t of parsed.actionTokens ?? []) {
        const record: ActionTokenRecord = {
          ...t,
          expiresAt: new Date(t.expiresAt),
          consumedAt: t.consumedAt ? new Date(t.consumedAt) : null,
          createdAt: new Date(t.createdAt),
        };
        this.actionTokensByHash.set(record.tokenHash, record);
      }

      for (const c of parsed.companies ?? []) {
        const record: CompanyRecord = {
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt),
        };
        this.companiesById.set(record.id, record);
        this.companyIdByOwnerUserId.set(record.ownerUserId, record.id);
      }

      for (const b of parsed.branches ?? []) {
        const record: BranchRecord = {
          ...b,
          createdAt: new Date(b.createdAt),
          updatedAt: new Date(b.updatedAt),
        };
        this.branchesById.set(record.id, record);
      }

      for (const r of parsed.roles ?? []) {
        const record: CompanyRoleRecord = {
          ...r,
          createdAt: new Date(r.createdAt),
          updatedAt: new Date(r.updatedAt),
        };
        this.rolesById.set(record.id, record);
      }

      for (const m of parsed.memberships ?? []) {
        const record: CompanyMembershipRecord = {
          ...m,
          branchIds: Array.isArray(m.branchIds) ? [...m.branchIds] : [],
          createdAt: new Date(m.createdAt),
          updatedAt: new Date(m.updatedAt),
        };
        this.membershipsById.set(record.id, record);
        this.membershipIdByUserId.set(record.userId, record.id);
      }

      for (const inv of parsed.invitations ?? []) {
        const record: EmployeeInvitationRecord = {
          ...inv,
          branchIds: Array.isArray(inv.branchIds) ? [...inv.branchIds] : [],
          expiresAt: new Date(inv.expiresAt),
          acceptedAt: inv.acceptedAt ? new Date(inv.acceptedAt) : null,
          revokedAt: inv.revokedAt ? new Date(inv.revokedAt) : null,
          createdAt: new Date(inv.createdAt),
        };
        this.invitationsById.set(record.id, record);
        this.invitationIdByTokenHash.set(record.tokenHash, record.id);
      }

      for (const a of parsed.auditLogs ?? []) {
        this.auditLogs.push({
          ...a,
          createdAt: new Date(a.createdAt),
        });
      }

      for (const v of parsed.variants ?? []) {
        this.variantsById.set(v.id, {
          ...v,
          createdAt: new Date(v.createdAt),
          updatedAt: new Date(v.updatedAt),
        });
      }

      for (const vd of parsed.vendors ?? []) {
        this.vendorsById.set(vd.id, {
          ...vd,
          createdAt: new Date(vd.createdAt),
          updatedAt: new Date(vd.updatedAt),
        });
      }

      for (const po of parsed.purchaseOrders ?? []) {
        this.purchaseOrdersById.set(po.id, {
          ...po,
          approvedAt: po.approvedAt ? new Date(po.approvedAt) : null,
          createdAt: new Date(po.createdAt),
          updatedAt: new Date(po.updatedAt),
        });
      }

      for (const item of parsed.purchaseOrderItems ?? []) {
        const list = this.purchaseOrderItemsByPoId.get(item.purchaseOrderId) ?? [];
        list.push({
          ...item,
          createdAt: new Date(item.createdAt),
        });
        this.purchaseOrderItemsByPoId.set(item.purchaseOrderId, list);
      }

      for (const vh of parsed.vehicles ?? []) {
        this.vehiclesById.set(vh.id, {
          ...vh,
          createdAt: new Date(vh.createdAt),
          updatedAt: new Date(vh.updatedAt),
        });
      }

      for (const vp of parsed.vehiclePhotos ?? []) {
        this.vehiclePhotosById.set(vp.id, {
          ...vp,
          createdAt: new Date(vp.createdAt),
        });
      }

      for (const ri of parsed.rentalInclusions ?? []) {
        this.rentalInclusionsById.set(ri.id, {
          ...ri,
          createdAt: new Date(ri.createdAt),
          updatedAt: new Date(ri.updatedAt),
        });
      }
    } catch {
      // If local dev snapshot is unreadable, start fresh without crashing.
    }
  }

  private saveToDisk(): void {
    if (!this.persistFilePath) {
      return;
    }

    try {
      const dir = path.dirname(this.persistFilePath);
      fs.mkdirSync(dir, { recursive: true });
      const snapshot: SerializedStoreSnapshot = {
        users: Array.from(this.usersById.values()),
        sessions: Array.from(this.sessionsByHash.values()),
        actionTokens: Array.from(this.actionTokensByHash.values()),
        companies: Array.from(this.companiesById.values()),
        branches: Array.from(this.branchesById.values()),
        roles: Array.from(this.rolesById.values()),
        memberships: Array.from(this.membershipsById.values()),
        invitations: Array.from(this.invitationsById.values()),
        variants: Array.from(this.variantsById.values()),
        vendors: Array.from(this.vendorsById.values()),
        purchaseOrders: Array.from(this.purchaseOrdersById.values()),
        purchaseOrderItems: Array.from(this.purchaseOrderItemsByPoId.values()).flat(),
        vehicles: Array.from(this.vehiclesById.values()),
        vehiclePhotos: Array.from(this.vehiclePhotosById.values()),
        rentalInclusions: Array.from(this.rentalInclusionsById.values()),
        auditLogs: this.auditLogs,
      };
      fs.writeFileSync(
        this.persistFilePath,
        JSON.stringify(snapshot, null, 2),
        "utf8",
      );
    } catch {
      // Ignore write failures in fallback dev mode.
    }
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const id = this.userIdByEmail.get(normalized);
    if (!id) {
      return null;
    }
    const user = this.usersById.get(id);
    return user ? { ...user } : null;
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    const user = this.usersById.get(userId);
    return user ? { ...user } : null;
  }

  async createUser(input: {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    if (this.userIdByEmail.has(normalizedEmail)) {
      const duplicateErr = new Error("Duplicate email") as Error & {
        code?: string;
      };
      duplicateErr.code = "23505";
      throw duplicateErr;
    }

    const now = new Date();
    const record: UserRecord = {
      id: input.id,
      fullName: input.fullName.trim(),
      email: normalizedEmail,
      passwordHash: input.passwordHash,
      emailVerifiedAt: null,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };

    this.usersById.set(record.id, record);
    this.userIdByEmail.set(normalizedEmail, record.id);
    this.saveToDisk();
    return { ...record };
  }

  async markUserEmailVerified(userId: string, verifiedAt: Date): Promise<void> {
    const user = this.usersById.get(userId);
    if (!user) {
      return;
    }
    if (!user.emailVerifiedAt) {
      user.emailVerifiedAt = verifiedAt;
    }
    user.updatedAt = verifiedAt;
    this.saveToDisk();
  }

  async updateUserPassword(
    userId: string,
    newPasswordHash: string,
    updatedAt: Date,
  ): Promise<void> {
    const user = this.usersById.get(userId);
    if (!user) {
      return;
    }
    user.passwordHash = newPasswordHash;
    user.updatedAt = updatedAt;
    this.saveToDisk();
  }

  async updateUserStatus(userId: string, status: UserStatus): Promise<void> {
    const user = this.usersById.get(userId);
    if (!user) {
      return;
    }
    user.status = status;
    user.updatedAt = new Date();
    this.saveToDisk();
  }

  async updateUserSignature(
    userId: string,
    signatureDataUrl: string | null,
  ): Promise<UserRecord | null> {
    const user = this.usersById.get(userId);
    if (!user) return null;
    user.signatureDataUrl = signatureDataUrl;
    user.updatedAt = new Date();
    this.saveToDisk();
    return user;
  }

  async createSession(input: {
    id: string;
    userId: string;
    tokenHash: string;
    ipAddress: string | null;
    userAgent: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord> {
    const record: SessionRecord = {
      id: input.id,
      userId: input.userId,
      tokenHash: input.tokenHash,
      ipAddress: input.ipAddress,
      userAgent: input.userAgent,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    };
    this.sessionsByHash.set(record.tokenHash, record);
    this.saveToDisk();
    return { ...record };
  }

  async findActiveSessionByTokenHash(
    tokenHash: string,
    now: Date,
  ): Promise<SessionRecord | null> {
    const session = this.sessionsByHash.get(tokenHash);
    if (!session) {
      return null;
    }
    if (session.revokedAt !== null) {
      return null;
    }
    if (session.expiresAt.getTime() <= now.getTime()) {
      return null;
    }
    return { ...session };
  }

  async revokeSessionByTokenHash(
    tokenHash: string,
    revokedAt: Date,
  ): Promise<void> {
    const session = this.sessionsByHash.get(tokenHash);
    if (session && session.revokedAt === null) {
      session.revokedAt = revokedAt;
      this.saveToDisk();
    }
  }

  async revokeAllUserSessions(userId: string, revokedAt: Date): Promise<void> {
    let changed = false;
    for (const session of this.sessionsByHash.values()) {
      if (session.userId === userId && session.revokedAt === null) {
        session.revokedAt = revokedAt;
        changed = true;
      }
    }
    if (changed) {
      this.saveToDisk();
    }
  }

  async createActionToken(input: {
    id: string;
    userId: string;
    tokenType: ActionTokenType;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<ActionTokenRecord> {
    const record: ActionTokenRecord = {
      id: input.id,
      userId: input.userId,
      tokenType: input.tokenType,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      consumedAt: null,
      createdAt: new Date(),
    };
    this.actionTokensByHash.set(record.tokenHash, record);
    this.saveToDisk();
    return { ...record };
  }

  async invalidateUnusedActionTokens(
    userId: string,
    tokenType: ActionTokenType,
    consumedAt: Date,
  ): Promise<void> {
    let changed = false;
    for (const token of this.actionTokensByHash.values()) {
      if (
        token.userId === userId &&
        token.tokenType === tokenType &&
        token.consumedAt === null
      ) {
        token.consumedAt = consumedAt;
        changed = true;
      }
    }
    if (changed) {
      this.saveToDisk();
    }
  }

  async consumeActionToken(
    tokenHash: string,
    tokenType: ActionTokenType,
    now: Date,
  ): Promise<
    | { status: "consumed"; token: ActionTokenRecord }
    | { status: "expired" }
    | { status: "invalid" }
  > {
    const token = this.actionTokensByHash.get(tokenHash);
    if (!token || token.tokenType !== tokenType || token.consumedAt !== null) {
      return { status: "invalid" };
    }

    if (token.expiresAt.getTime() <= now.getTime()) {
      return { status: "expired" };
    }

    token.consumedAt = now;
    this.saveToDisk();
    return { status: "consumed", token: { ...token } };
  }

  async findCompanyByOwnerUserId(
    userId: string,
  ): Promise<CompanyRecord | null> {
    const companyId = this.companyIdByOwnerUserId.get(userId);
    if (!companyId) {
      return null;
    }
    const company = this.companiesById.get(companyId);
    return company ? { ...company } : null;
  }

  async findCompanyById(companyId: string): Promise<CompanyRecord | null> {
    const company = this.companiesById.get(companyId);
    return company ? { ...company } : null;
  }

  async createCompany(input: CreateCompanyInput): Promise<CompanyRecord> {
    if (this.companyIdByOwnerUserId.has(input.ownerUserId)) {
      const err = new Error("User already owns a company") as Error & {
        code?: string;
      };
      err.code = "23505";
      throw err;
    }

    const now = new Date();
    const record: CompanyRecord = {
      id: input.id,
      ownerUserId: input.ownerUserId,
      name: input.name.trim(),
      legalName: input.legalName.trim(),
      logoUrl: input.logoUrl?.trim() || null,
      brandColor: input.brandColor.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      countryCode: input.countryCode.trim().toUpperCase(),
      city: input.city.trim(),
      address: input.address.trim(),
      postalCode: input.postalCode.trim(),
      baseCurrency: input.baseCurrency.trim().toUpperCase(),
      timezone: input.timezone.trim(),
      businessRegNumber: input.businessRegNumber.trim(),
      taxRegNumber: input.taxRegNumber.trim(),
      operatingMode: input.operatingMode,
      parentCompanyId: input.parentCompanyId ?? null,
      createdAt: now,
      updatedAt: now,
    };

    this.companiesById.set(record.id, record);
    this.companyIdByOwnerUserId.set(record.ownerUserId, record.id);
    this.saveToDisk();
    return { ...record };
  }

  async updateCompany(
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyRecord | null> {
    const existing = this.companiesById.get(companyId);
    if (!existing) {
      return null;
    }

    const updated: CompanyRecord = {
      ...existing,
      name: input.name.trim(),
      legalName: input.legalName.trim(),
      logoUrl: input.logoUrl?.trim() || null,
      brandColor: input.brandColor.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      countryCode: input.countryCode.trim().toUpperCase(),
      city: input.city.trim(),
      address: input.address.trim(),
      postalCode: input.postalCode.trim(),
      baseCurrency: input.baseCurrency.trim().toUpperCase(),
      timezone: input.timezone.trim(),
      businessRegNumber: input.businessRegNumber.trim(),
      taxRegNumber: input.taxRegNumber.trim(),
      operatingMode: input.operatingMode,
      updatedAt: new Date(),
    };

    this.companiesById.set(companyId, updated);
    this.saveToDisk();
    return { ...updated };
  }

  async updateCompanyOperatingMode(
    companyId: string,
    operatingMode: CompanyOperatingMode,
    parentCompanyId?: string | null,
  ): Promise<CompanyRecord | null> {
    const existing = this.companiesById.get(companyId);
    if (!existing) {
      return null;
    }

    const updated: CompanyRecord = {
      ...existing,
      operatingMode,
      parentCompanyId: parentCompanyId ?? null,
      updatedAt: new Date(),
    };

    this.companiesById.set(companyId, updated);
    this.saveToDisk();
    return { ...updated };
  }

  async listBranchesByCompanyId(companyId: string): Promise<BranchRecord[]> {
    const list: BranchRecord[] = [];
    for (const branch of this.branchesById.values()) {
      if (branch.companyId === companyId) {
        list.push({ ...branch });
      }
    }
    return list.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async findBranchById(branchId: string): Promise<BranchRecord | null> {
    const branch = this.branchesById.get(branchId);
    return branch ? { ...branch } : null;
  }

  async createBranch(input: CreateBranchInput): Promise<BranchRecord> {
    const normalizedCode = input.code.trim().toUpperCase();
    for (const existing of this.branchesById.values()) {
      if (
        existing.companyId === input.companyId &&
        existing.code.toUpperCase() === normalizedCode
      ) {
        const err = new Error(
          "Branch code already exists in this company",
        ) as Error & { code?: string };
        err.code = "23505";
        throw err;
      }
    }

    const now = new Date();
    const record: BranchRecord = {
      id: input.id,
      companyId: input.companyId,
      name: input.name.trim(),
      code: normalizedCode,
      countryCode: input.countryCode.trim().toUpperCase(),
      city: input.city.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      currencyCode: input.currencyCode.trim().toUpperCase(),
      timezone: input.timezone.trim(),
      workingDays: input.workingDays.trim(),
      workingHours: input.workingHours.trim(),
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    this.branchesById.set(record.id, record);
    this.saveToDisk();
    return { ...record };
  }

  async updateBranch(
    branchId: string,
    companyId: string,
    input: UpdateBranchInput,
  ): Promise<BranchRecord | null> {
    const existing = this.branchesById.get(branchId);
    if (!existing || existing.companyId !== companyId) {
      return null;
    }

    const normalizedCode = input.code.trim().toUpperCase();
    for (const other of this.branchesById.values()) {
      if (
        other.id !== branchId &&
        other.companyId === companyId &&
        other.code.toUpperCase() === normalizedCode
      ) {
        const err = new Error(
          "Branch code already exists in this company",
        ) as Error & { code?: string };
        err.code = "23505";
        throw err;
      }
    }

    const updated: BranchRecord = {
      ...existing,
      name: input.name.trim(),
      code: normalizedCode,
      countryCode: input.countryCode.trim().toUpperCase(),
      city: input.city.trim(),
      address: input.address.trim(),
      phone: input.phone.trim(),
      email: input.email.trim().toLowerCase(),
      currencyCode: input.currencyCode.trim().toUpperCase(),
      timezone: input.timezone.trim(),
      workingDays: input.workingDays.trim(),
      workingHours: input.workingHours.trim(),
      isActive: input.isActive,
      updatedAt: new Date(),
    };

    this.branchesById.set(branchId, updated);
    this.saveToDisk();
    return { ...updated };
  }

  // Phase 3: Team Roles, Memberships, Branch Scopes & Invitations
  async listCompanyRoles(companyId: string): Promise<CompanyRoleRecord[]> {
    const roles: CompanyRoleRecord[] = [];
    for (const r of this.rolesById.values()) {
      if (r.companyId === companyId) {
        roles.push({ ...r, permissions: { ...r.permissions } });
      }
    }
    return roles.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async findCompanyRoleById(roleId: string): Promise<CompanyRoleRecord | null> {
    const r = this.rolesById.get(roleId);
    return r ? { ...r, permissions: { ...r.permissions } } : null;
  }

  async findCompanyRoleByCode(
    companyId: string,
    code: string,
  ): Promise<CompanyRoleRecord | null> {
    const normalized = code.trim().toLowerCase();
    for (const r of this.rolesById.values()) {
      if (r.companyId === companyId && r.code.toLowerCase() === normalized) {
        return { ...r, permissions: { ...r.permissions } };
      }
    }
    return null;
  }

  async createCompanyRole(
    input: CreateCompanyRoleInput,
  ): Promise<CompanyRoleRecord> {
    const normalizedCode = input.code.trim().toLowerCase();
    const existing = await this.findCompanyRoleByCode(
      input.companyId,
      normalizedCode,
    );
    if (existing) {
      const err = new Error("Role code already exists in company") as Error & {
        code?: string;
      };
      err.code = "23505";
      throw err;
    }

    const now = new Date();
    const record: CompanyRoleRecord = {
      id: input.id,
      companyId: input.companyId,
      code: normalizedCode,
      nameEn: input.nameEn.trim(),
      nameAr: input.nameAr.trim(),
      descriptionEn: input.descriptionEn.trim(),
      descriptionAr: input.descriptionAr.trim(),
      scopeType: input.scopeType,
      permissions: { ...input.permissions },
      isSystem: input.isSystem,
      createdAt: now,
      updatedAt: now,
    };

    this.rolesById.set(record.id, record);
    this.saveToDisk();
    return { ...record, permissions: { ...record.permissions } };
  }

  async updateCompanyRole(
    roleId: string,
    companyId: string,
    input: UpdateCompanyRoleInput,
  ): Promise<CompanyRoleRecord | null> {
    const existing = this.rolesById.get(roleId);
    if (!existing || existing.companyId !== companyId) {
      return null;
    }

    const updated: CompanyRoleRecord = {
      ...existing,
      nameEn: input.nameEn?.trim() ?? existing.nameEn,
      nameAr: input.nameAr?.trim() ?? existing.nameAr,
      descriptionEn: input.descriptionEn?.trim() ?? existing.descriptionEn,
      descriptionAr: input.descriptionAr?.trim() ?? existing.descriptionAr,
      scopeType: input.scopeType,
      permissions: { ...input.permissions },
      updatedAt: new Date(),
    };

    this.rolesById.set(roleId, updated);
    this.saveToDisk();
    return { ...updated, permissions: { ...updated.permissions } };
  }

  async deleteCompanyRole(roleId: string, companyId: string): Promise<boolean> {
    const existing = this.rolesById.get(roleId);
    if (!existing || existing.companyId !== companyId || existing.isSystem) {
      return false;
    }
    this.rolesById.delete(roleId);
    this.saveToDisk();
    return true;
  }

  async findMembershipByUserId(
    userId: string,
  ): Promise<CompanyMembershipRecord | null> {
    const id = this.membershipIdByUserId.get(userId);
    if (!id) return null;
    const m = this.membershipsById.get(id);
    return m ? { ...m, branchIds: [...m.branchIds] } : null;
  }

  async findMembershipById(
    membershipId: string,
  ): Promise<CompanyMembershipRecord | null> {
    const m = this.membershipsById.get(membershipId);
    return m ? { ...m, branchIds: [...m.branchIds] } : null;
  }

  async listCompanyMemberships(
    companyId: string,
  ): Promise<CompanyMembershipRecord[]> {
    const list: CompanyMembershipRecord[] = [];
    for (const m of this.membershipsById.values()) {
      if (m.companyId === companyId) {
        list.push({ ...m, branchIds: [...m.branchIds] });
      }
    }
    return list.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createCompanyMembership(
    input: CreateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord> {
    if (this.membershipIdByUserId.has(input.userId)) {
      const err = new Error(
        "User already belongs to a company",
      ) as Error & { code?: string };
      err.code = "23505";
      throw err;
    }

    const now = new Date();
    const record: CompanyMembershipRecord = {
      id: input.id,
      userId: input.userId,
      companyId: input.companyId,
      roleId: input.roleId,
      phone: input.phone.trim(),
      status: input.status ?? "active",
      branchIds: Array.from(new Set(input.branchIds)),
      createdAt: now,
      updatedAt: now,
    };

    this.membershipsById.set(record.id, record);
    this.membershipIdByUserId.set(record.userId, record.id);
    this.saveToDisk();
    return { ...record, branchIds: [...record.branchIds] };
  }

  async updateCompanyMembership(
    membershipId: string,
    companyId: string,
    input: UpdateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord | null> {
    const existing = this.membershipsById.get(membershipId);
    if (!existing || existing.companyId !== companyId) {
      return null;
    }

    const updated: CompanyMembershipRecord = {
      ...existing,
      roleId: input.roleId,
      phone: input.phone.trim(),
      status: input.status,
      branchIds: Array.from(new Set(input.branchIds)),
      updatedAt: new Date(),
    };

    this.membershipsById.set(membershipId, updated);
    this.saveToDisk();
    return { ...updated, branchIds: [...updated.branchIds] };
  }

  async createEmployeeInvitation(
    input: CreateEmployeeInvitationInput,
  ): Promise<EmployeeInvitationRecord> {
    const record: EmployeeInvitationRecord = {
      id: input.id,
      companyId: input.companyId,
      email: input.email.trim().toLowerCase(),
      fullName: input.fullName.trim(),
      phone: input.phone.trim(),
      roleId: input.roleId,
      branchIds: Array.from(new Set(input.branchIds)),
      tokenHash: input.tokenHash,
      invitedByUserId: input.invitedByUserId,
      expiresAt: input.expiresAt,
      acceptedAt: null,
      revokedAt: null,
      createdAt: new Date(),
    };

    this.invitationsById.set(record.id, record);
    this.invitationIdByTokenHash.set(record.tokenHash, record.id);
    this.saveToDisk();
    return { ...record, branchIds: [...record.branchIds] };
  }

  async findInvitationById(
    invitationId: string,
  ): Promise<EmployeeInvitationRecord | null> {
    const inv = this.invitationsById.get(invitationId);
    return inv ? { ...inv, branchIds: [...inv.branchIds] } : null;
  }

  async findInvitationByTokenHash(
    tokenHash: string,
  ): Promise<EmployeeInvitationRecord | null> {
    const id = this.invitationIdByTokenHash.get(tokenHash);
    if (!id) return null;
    const inv = this.invitationsById.get(id);
    return inv ? { ...inv, branchIds: [...inv.branchIds] } : null;
  }

  async listCompanyInvitations(
    companyId: string,
  ): Promise<EmployeeInvitationRecord[]> {
    const list: EmployeeInvitationRecord[] = [];
    for (const inv of this.invitationsById.values()) {
      if (inv.companyId === companyId) {
        list.push({ ...inv, branchIds: [...inv.branchIds] });
      }
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async revokePendingInvitationsForEmail(
    companyId: string,
    email: string,
    revokedAt: Date,
  ): Promise<void> {
    const normalized = email.trim().toLowerCase();
    for (const inv of this.invitationsById.values()) {
      if (
        inv.companyId === companyId &&
        inv.email === normalized &&
        !inv.acceptedAt &&
        !inv.revokedAt
      ) {
        inv.revokedAt = revokedAt;
      }
    }
    this.saveToDisk();
  }

  async revokeInvitationById(
    invitationId: string,
    companyId: string,
    revokedAt: Date,
  ): Promise<EmployeeInvitationRecord | null> {
    const inv = this.invitationsById.get(invitationId);
    if (!inv || inv.companyId !== companyId) {
      return null;
    }
    if (!inv.acceptedAt && !inv.revokedAt) {
      inv.revokedAt = revokedAt;
      this.saveToDisk();
    }
    return { ...inv, branchIds: [...inv.branchIds] };
  }

  async markInvitationAccepted(
    invitationId: string,
    acceptedAt: Date,
  ): Promise<void> {
    const inv = this.invitationsById.get(invitationId);
    if (inv) {
      inv.acceptedAt = acceptedAt;
      this.saveToDisk();
    }
  }

  // Phase 4: Company Network Implementation
  async createNetworkLink(
    input: CreateNetworkLinkInput,
  ): Promise<CompanyNetworkLinkRecord> {
    const existing = await this.findNetworkLink(
      input.mainCompanyId,
      input.localCompanyId,
    );
    if (existing) {
      const err = new Error("Network link already exists") as Error & {
        code?: string;
      };
      err.code = "23505";
      throw err;
    }

    const now = new Date();
    const record: CompanyNetworkLinkRecord = {
      id: input.id ?? crypto.randomUUID(),
      mainCompanyId: input.mainCompanyId,
      localCompanyId: input.localCompanyId,
      status: input.status ?? "active",
      permittedCountries: [...(input.permittedCountries ?? [])],
      notes: input.notes,
      createdByUserId: input.createdByUserId,
      createdAt: now,
      updatedAt: now,
    };

    this.networkLinksById.set(record.id, record);
    this.saveToDisk();
    return { ...record, permittedCountries: [...record.permittedCountries] };
  }

  async findNetworkLinkById(
    linkId: string,
  ): Promise<CompanyNetworkLinkRecord | null> {
    const link = this.networkLinksById.get(linkId);
    return link
      ? { ...link, permittedCountries: [...link.permittedCountries] }
      : null;
  }

  async findNetworkLink(
    mainCompanyId: string,
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord | null> {
    for (const link of this.networkLinksById.values()) {
      if (
        link.mainCompanyId === mainCompanyId &&
        link.localCompanyId === localCompanyId
      ) {
        return { ...link, permittedCountries: [...link.permittedCountries] };
      }
    }
    return null;
  }

  async listNetworkLinksForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]> {
    const list: CompanyNetworkLinkRecord[] = [];
    for (const link of this.networkLinksById.values()) {
      if (link.mainCompanyId === mainCompanyId) {
        list.push({ ...link, permittedCountries: [...link.permittedCountries] });
      }
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async listNetworkLinksForLocal(
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]> {
    const list: CompanyNetworkLinkRecord[] = [];
    for (const link of this.networkLinksById.values()) {
      if (link.localCompanyId === localCompanyId) {
        list.push({ ...link, permittedCountries: [...link.permittedCountries] });
      }
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateNetworkLinkStatus(
    linkId: string,
    status: NetworkLinkStatus,
  ): Promise<CompanyNetworkLinkRecord | null> {
    const link = this.networkLinksById.get(linkId);
    if (!link) return null;
    link.status = status;
    link.updatedAt = new Date();
    this.saveToDisk();
    return { ...link, permittedCountries: [...link.permittedCountries] };
  }

  async deleteNetworkLink(linkId: string): Promise<void> {
    this.networkLinksById.delete(linkId);
    this.permittedBranchesByLinkId.delete(linkId);
    this.saveToDisk();
  }

  async setNetworkPermittedBranches(
    linkId: string,
    localCompanyId: string,
    branchIds: string[],
  ): Promise<NetworkPermittedBranchRecord[]> {
    const uniqueIds = Array.from(new Set(branchIds));
    const records: NetworkPermittedBranchRecord[] = uniqueIds.map((bId) => ({
      id: crypto.randomUUID(),
      linkId,
      localCompanyId,
      branchId: bId,
      createdAt: new Date(),
    }));

    this.permittedBranchesByLinkId.set(linkId, records);
    this.saveToDisk();
    return records.map((r) => ({ ...r }));
  }

  async listNetworkPermittedBranches(
    linkId: string,
  ): Promise<NetworkPermittedBranchRecord[]> {
    const list = this.permittedBranchesByLinkId.get(linkId) ?? [];
    return list.map((r) => ({ ...r }));
  }

  async createNetworkInvitation(
    input: CreateNetworkInvitationInput,
  ): Promise<CompanyNetworkInvitationRecord> {
    const record: CompanyNetworkInvitationRecord = {
      id: input.id ?? crypto.randomUUID(),
      mainCompanyId: input.mainCompanyId,
      inviteeEmail: input.inviteeEmail.trim().toLowerCase(),
      localCompanyName: input.localCompanyName.trim(),
      contactName: input.contactName?.trim() || undefined,
      contactPhone: input.contactPhone?.trim() || undefined,
      logoUrl: input.logoUrl ?? null,
      tokenHash: input.tokenHash,
      status: "pending",
      invitedByUserId: input.invitedByUserId,
      expiresAt: input.expiresAt,
      acceptedAt: null,
      createdAt: new Date(),
    };

    this.networkInvitationsById.set(record.id, record);
    this.networkInvitationIdByTokenHash.set(record.tokenHash, record.id);
    this.saveToDisk();
    return { ...record };
  }

  async findNetworkInvitationById(
    invitationId: string,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const inv = this.networkInvitationsById.get(invitationId);
    return inv ? { ...inv } : null;
  }

  async findNetworkInvitationByTokenHash(
    tokenHash: string,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const id = this.networkInvitationIdByTokenHash.get(tokenHash);
    if (!id) return null;
    const inv = this.networkInvitationsById.get(id);
    return inv ? { ...inv } : null;
  }

  async listNetworkInvitationsForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkInvitationRecord[]> {
    const list: CompanyNetworkInvitationRecord[] = [];
    for (const inv of this.networkInvitationsById.values()) {
      if (inv.mainCompanyId === mainCompanyId) {
        list.push({ ...inv });
      }
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateNetworkInvitationStatus(
    invitationId: string,
    status: NetworkInvitationStatus,
    acceptedAt?: Date,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const inv = this.networkInvitationsById.get(invitationId);
    if (!inv) return null;
    inv.status = status;
    if (acceptedAt) inv.acceptedAt = acceptedAt;
    this.saveToDisk();
    return { ...inv };
  }

  async recordAuditLog(input: AuditLogInput): Promise<void> {
    this.auditLogs.push({
      id: crypto.randomUUID(),
      companyId: input.companyId ?? null,
      branchId: input.branchId ?? null,
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      metadata: input.metadata ?? {},
      createdAt: new Date(),
    });
    this.saveToDisk();
  }

  async listAuditLogs(
    companyId: string,
    filter?: {
      entityType?: string;
      entityId?: string;
      actorUserId?: string;
      limit?: number;
    },
  ): Promise<AuditLogRecord[]> {
    const limit = Math.min(Math.max(Number(filter?.limit ?? 100), 1), 300);
    return this.auditLogs
      .filter((a) => {
        if (a.companyId !== companyId) return false;
        if (filter?.entityType && a.entityType !== filter.entityType) return false;
        if (filter?.entityId && a.entityId !== filter.entityId) return false;
        if (filter?.actorUserId && a.actorUserId !== filter.actorUserId) return false;
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, limit)
      .map((a) => {
        const user = a.actorUserId ? this.usersById.get(a.actorUserId) : null;
        return {
          ...a,
          actorName: user ? user.fullName || user.email : null,
          actorEmail: user?.email ?? null,
        };
      });
  }

  // --- Phase 5: Vehicle Variants ---
  async createVehicleVariant(
    input: CreateVehicleVariantInput,
  ): Promise<VehicleVariantRecord> {
    const record: VehicleVariantRecord = {
      id: input.id ?? crypto.randomUUID(),
      companyId: input.companyId,
      make: input.make.trim(),
      model: input.model.trim(),
      modelYear: input.modelYear,
      trim: input.trim?.trim() || "Standard",
      category: input.category ?? "sedan",
      transmission: input.transmission ?? "automatic",
      fuelType: input.fuelType ?? "petrol",
      seatingCapacity: input.seatingCapacity ?? 5,
      sippCode: input.sippCode?.trim() || "ICAR",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.variantsById.set(record.id, record);
    this.saveToDisk();
    return { ...record };
  }

  async findVehicleVariantById(
    variantId: string,
  ): Promise<VehicleVariantRecord | null> {
    const v = this.variantsById.get(variantId);
    return v ? { ...v } : null;
  }

  async listVehicleVariants(
    companyId: string,
    filter?: { category?: VehicleCategory; search?: string },
  ): Promise<VehicleVariantRecord[]> {
    const list: VehicleVariantRecord[] = [];
    const search = filter?.search?.toLowerCase().trim();
    for (const v of this.variantsById.values()) {
      if (v.companyId !== companyId) continue;
      if (filter?.category && v.category !== filter.category) continue;
      if (search) {
        const match =
          v.make.toLowerCase().includes(search) ||
          v.model.toLowerCase().includes(search) ||
          v.trim.toLowerCase().includes(search) ||
          v.sippCode.toLowerCase().includes(search);
        if (!match) continue;
      }
      list.push({ ...v });
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateVehicleVariant(
    variantId: string,
    input: UpdateVehicleVariantInput,
  ): Promise<VehicleVariantRecord | null> {
    const v = this.variantsById.get(variantId);
    if (!v) return null;
    if (input.make !== undefined) v.make = input.make.trim();
    if (input.model !== undefined) v.model = input.model.trim();
    if (input.modelYear !== undefined) v.modelYear = input.modelYear;
    if (input.trim !== undefined) v.trim = input.trim.trim();
    if (input.category !== undefined) v.category = input.category;
    if (input.transmission !== undefined) v.transmission = input.transmission;
    if (input.fuelType !== undefined) v.fuelType = input.fuelType;
    if (input.seatingCapacity !== undefined) v.seatingCapacity = input.seatingCapacity;
    if (input.sippCode !== undefined) v.sippCode = input.sippCode.trim();
    if (input.status !== undefined) v.status = input.status;
    v.updatedAt = new Date();
    this.saveToDisk();
    return { ...v };
  }

  async deleteVehicleVariant(variantId: string): Promise<boolean> {
    const v = this.variantsById.get(variantId);
    if (!v) return false;
    v.status = "archived";
    v.updatedAt = new Date();
    this.saveToDisk();
    return true;
  }

  // --- Phase 5: Vendors Directory ---
  async createVendor(input: CreateVendorInput): Promise<VendorRecord> {
    const record: VendorRecord = {
      id: input.id ?? crypto.randomUUID(),
      companyId: input.companyId,
      name: input.name.trim(),
      legalName: input.legalName?.trim() || null,
      category: input.category ?? "dealership",
      contactPerson: input.contactPerson.trim(),
      phone: input.phone.trim(),
      email: input.email ? input.email.trim().toLowerCase() : null,
      countryCode: input.countryCode.trim().toUpperCase(),
      city: input.city.trim(),
      address: input.address?.trim() || null,
      taxNumber: input.taxNumber?.trim() || null,
      commercialRegister: input.commercialRegister?.trim() || null,
      bankName: input.bankName?.trim() || null,
      iban: input.iban?.trim() || null,
      paymentTermsDays: input.paymentTermsDays ?? 30,
      paymentTermsType: input.paymentTermsType ?? (input.paymentTermsDays === 0 ? "cash" : "net_terms"),
      paymentTermsConfig: input.paymentTermsConfig ? input.paymentTermsConfig.trim() : null,
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.vendorsById.set(record.id, record);
    this.saveToDisk();
    return { ...record };
  }

  async findVendorById(vendorId: string): Promise<VendorRecord | null> {
    const vd = this.vendorsById.get(vendorId);
    return vd ? { ...vd } : null;
  }

  async listVendors(
    companyId: string,
    filter?: { category?: VendorCategory; search?: string },
  ): Promise<VendorRecord[]> {
    const list: VendorRecord[] = [];
    const search = filter?.search?.toLowerCase().trim();
    for (const vd of this.vendorsById.values()) {
      if (vd.companyId !== companyId) continue;
      if (filter?.category && vd.category !== filter.category) continue;
      if (search) {
        const match =
          vd.name.toLowerCase().includes(search) ||
          (vd.legalName && vd.legalName.toLowerCase().includes(search)) ||
          vd.contactPerson.toLowerCase().includes(search) ||
          vd.phone.toLowerCase().includes(search);
        if (!match) continue;
      }
      list.push({ ...vd });
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateVendor(
    vendorId: string,
    input: UpdateVendorInput,
  ): Promise<VendorRecord | null> {
    const vd = this.vendorsById.get(vendorId);
    if (!vd) return null;
    if (input.name !== undefined) vd.name = input.name.trim();
    if (input.legalName !== undefined) vd.legalName = input.legalName ? input.legalName.trim() : null;
    if (input.category !== undefined) vd.category = input.category;
    if (input.contactPerson !== undefined) vd.contactPerson = input.contactPerson.trim();
    if (input.phone !== undefined) vd.phone = input.phone.trim();
    if (input.email !== undefined) vd.email = input.email ? input.email.trim().toLowerCase() : null;
    if (input.countryCode !== undefined) vd.countryCode = input.countryCode.trim().toUpperCase();
    if (input.city !== undefined) vd.city = input.city.trim();
    if (input.address !== undefined) vd.address = input.address ? input.address.trim() : null;
    if (input.taxNumber !== undefined) vd.taxNumber = input.taxNumber ? input.taxNumber.trim() : null;
    if (input.commercialRegister !== undefined) vd.commercialRegister = input.commercialRegister ? input.commercialRegister.trim() : null;
    if (input.bankName !== undefined) vd.bankName = input.bankName ? input.bankName.trim() : null;
    if (input.iban !== undefined) vd.iban = input.iban ? input.iban.trim() : null;
    if (input.paymentTermsDays !== undefined) vd.paymentTermsDays = input.paymentTermsDays;
    if (input.paymentTermsType !== undefined) vd.paymentTermsType = input.paymentTermsType;
    if (input.paymentTermsConfig !== undefined) vd.paymentTermsConfig = input.paymentTermsConfig ? input.paymentTermsConfig.trim() : null;
    if (input.status !== undefined) vd.status = input.status;
    vd.updatedAt = new Date();
    this.saveToDisk();
    return { ...vd };
  }

  // --- Phase 5: Purchase Orders (PO) ---
  async createPurchaseOrder(
    input: CreatePurchaseOrderInput,
  ): Promise<PurchaseOrderRecord> {
    const totalAmount =
      input.totalAmount ??
      input.items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
    const upfrontPaid = input.upfrontPaid ?? 0;
    const remainingAmount = Math.max(0, totalAmount - upfrontPaid);

    const year = (input.orderDate || new Date().toISOString()).slice(0, 4);
    const prefix = `PO-${year}-`;
    const highest = Array.from(this.purchaseOrdersById.values())
      .filter(po => po.companyId === input.companyId && new RegExp(`^PO-${year}-[0-9]+$`).test(po.poNumber))
      .reduce((max, po) => Math.max(max, Number(po.poNumber.slice(prefix.length))), 0);
    const poNumber = prefix + String(highest + 1).padStart(4, "0");

    const poRecord: PurchaseOrderRecord = {
      id: input.id ?? crypto.randomUUID(),
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      vendorId: input.vendorId,
      poNumber,
      status: "draft",
      orderDate: input.orderDate ?? new Date().toISOString().slice(0, 10),
      expectedDeliveryDate: input.expectedDeliveryDate ?? null,
      currency: input.currency ?? "EGP",
      totalAmount,
      upfrontPaid,
      remainingAmount,
      installmentsCount: input.installmentsCount ?? 1,
      notes: input.notes?.trim() || null,
      createdByUserId: input.createdByUserId ?? null,
      approvedByUserId: null,
      approvedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    let nextAssetSeq = this.getMaxCompanyAssetSeqInMemory(input.companyId);
    const items: PurchaseOrderItemRecord[] = [];
    for (const it of input.items) {
      const unitCount = Math.max(1, Math.floor(Number(it.quantity) || 1));
      for (let u = 0; u < unitCount; u++) {
        nextAssetSeq += 1;
        items.push({
          id: crypto.randomUUID(),
          assetCode:
            unitCount === 1 && it.assetCode?.trim()
              ? it.assetCode.trim()
              : String(nextAssetSeq).padStart(4, "0"),
          purchaseOrderId: poRecord.id,
          variantId: it.variantId,
          quantity: 1,
          unitPrice: it.unitPrice,
          receivedCount: 0,
          vin: it.vin?.trim() || null,
          color: it.color?.trim() || null,
          notes: it.notes?.trim() || null,
          createdAt: new Date(),
        });
      }
    }

    this.purchaseOrdersById.set(poRecord.id, poRecord);
    this.purchaseOrderItemsByPoId.set(poRecord.id, items);
    this.saveToDisk();

    return {
      ...poRecord,
      items: items.map((i) => ({ ...i })),
      vendorName: this.vendorsById.get(poRecord.vendorId)?.name,
      branchName: poRecord.branchId ? this.branchesById.get(poRecord.branchId)?.name : undefined,
      createdByUserName: poRecord.createdByUserId
        ? (this.usersById.get(poRecord.createdByUserId)?.fullName ?? null)
        : null,
      invoice: null,
    };
  }

  async findPurchaseOrderById(poId: string): Promise<PurchaseOrderRecord | null> {
    const po = this.purchaseOrdersById.get(poId);
    if (!po) return null;
    const items = (this.purchaseOrderItemsByPoId.get(poId) ?? []).map((i) => ({
      ...i,
    }));
    return {
      ...po,
      items,
      vendorName: this.vendorsById.get(po.vendorId)?.name,
      branchName: po.branchId ? this.branchesById.get(po.branchId)?.name : undefined,
      createdByUserName: po.createdByUserId
        ? (this.usersById.get(po.createdByUserId)?.fullName ?? null)
        : null,
      invoice: this.purchaseInvoicesByPoId.get(poId) ?? null,
    };
  }

  async listPurchaseOrders(
    companyId: string,
    filter?: {
      branchId?: string;
      vendorId?: string;
      status?: PurchaseOrderStatus;
    },
  ): Promise<PurchaseOrderRecord[]> {
    const list: PurchaseOrderRecord[] = [];
    for (const po of this.purchaseOrdersById.values()) {
      if (po.companyId !== companyId) continue;
      if (filter?.branchId && po.branchId !== filter.branchId) continue;
      if (filter?.vendorId && po.vendorId !== filter.vendorId) continue;
      if (filter?.status && po.status !== filter.status) continue;
      const items = (this.purchaseOrderItemsByPoId.get(po.id) ?? []).map((i) => ({
        ...i,
      }));
      list.push({
        ...po,
        items,
        vendorName: this.vendorsById.get(po.vendorId)?.name,
        branchName: po.branchId ? this.branchesById.get(po.branchId)?.name : undefined,
        createdByUserName: po.createdByUserId
          ? (this.usersById.get(po.createdByUserId)?.fullName ?? null)
          : null,
        invoice: this.purchaseInvoicesByPoId.get(po.id) ?? null,
      });
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updatePurchaseOrderStatus(
    poId: string,
    status: PurchaseOrderStatus,
    approvedByUserId?: string,
  ): Promise<PurchaseOrderRecord | null> {
    const po = this.purchaseOrdersById.get(poId);
    if (!po) return null;
    po.status = status;
    if (status === "approved") {
      po.approvedByUserId = approvedByUserId ?? null;
      po.approvedAt = new Date();
    }
    po.updatedAt = new Date();
    this.saveToDisk();
    return this.findPurchaseOrderById(poId);
  }

  async receiveVehicleFromPo(
    input: ReceiveVehicleFromPoInput,
  ): Promise<{ vehicle: FleetVehicleRecord; po: PurchaseOrderRecord }> {
    const po = this.purchaseOrdersById.get(input.purchaseOrderId);
    if (!po) throw new Error("Purchase order not found");
    const items = this.purchaseOrderItemsByPoId.get(input.purchaseOrderId) ?? [];
    const item = items.find((it) => it.id === input.itemId);
    if (!item) throw new Error("Purchase order line item not found");
    if (item.receivedCount >= item.quantity) {
      throw new Error("All vehicles for this purchase line have already been received");
    }

    // Create the vehicle asset inheriting the PO item's pre-assigned assetCode
    const vehicle = await this.createFleetVehicle({
      assetCode: item.assetCode ?? undefined,
      companyId: po.companyId,
      branchId: input.branchId ?? po.branchId ?? "",
      variantId: item.variantId,
      purchaseOrderId: po.id,
      vin: input.vin,
      licensePlate: input.licensePlate,
      keyNumber: input.keyNumber,
      color: input.color,
      mileageOdometer: input.mileageOdometer ?? 0,
      isBookable: Boolean(input.isBookable),
      notes: input.notes,
      photoUrl: input.photoUrl,
      locationType: input.locationType,
      fuelPolicy: input.fuelPolicy,
      instantConfirmation: input.instantConfirmation,
      description: input.description,
      deliveryPolicy: input.deliveryPolicy,
      dailyRate1to2: input.dailyRate1to2,
      dailyRate3to7: input.dailyRate3to7,
      dailyRate8Plus: input.dailyRate8Plus,
      damageExcess: input.damageExcess,
      mileagePolicy: input.mileagePolicy,
      dailyKmLimit: input.dailyKmLimit,
      extraKmRate: input.extraKmRate,
      inclusions: input.inclusions,
      seats: input.seats,
      doors: input.doors,
      airConditioning: input.airConditioning,
      fuelType: input.fuelType,
      luggageCapacity: input.luggageCapacity,
      transmission: input.transmission,
      status: "available",
    });

    item.receivedCount += 1;

    // Check if entire PO is completed
    const totalQty = items.reduce((sum, it) => sum + it.quantity, 0);
    const totalRcv = items.reduce((sum, it) => sum + it.receivedCount, 0);
    if (totalRcv >= totalQty) {
      po.status = "completed";
    } else {
      po.status = "partially_received";
    }
    po.updatedAt = new Date();
    this.saveToDisk();

    const fullPo = await this.findPurchaseOrderById(po.id);
    return { vehicle, po: fullPo! };
  }

  private getMaxCompanyAssetSeqInMemory(companyId: string): number {
    let maxSeq = 0;
    for (const existing of this.vehiclesById.values()) {
      if (existing.companyId === companyId && existing.assetCode) {
        const m = /^(?:VEH-)?(\d+)$/.exec(existing.assetCode);
        if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
      }
    }
    for (const po of this.purchaseOrdersById.values()) {
      if (po.companyId !== companyId) continue;
      for (const it of this.purchaseOrderItemsByPoId.get(po.id) ?? []) {
        if (it.assetCode) {
          const m = /^(?:VEH-)?(\d+)$/.exec(it.assetCode);
          if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
        }
      }
    }
    return maxSeq;
  }

  // --- Phase 5: Fleet Vehicles Asset Register ---
  async createFleetVehicle(
    input: CreateFleetVehicleInput,
  ): Promise<FleetVehicleRecord> {
    const vin = input.vin.trim().toUpperCase();
    const licensePlate = input.licensePlate.trim().toUpperCase();

    // Check duplicate VIN in company
    for (const existing of this.vehiclesById.values()) {
      if (existing.companyId === input.companyId) {
        if (existing.vin.toUpperCase() === vin) {
          throw new Error("VIN/Chassis already registered in company");
        }
        if (existing.licensePlate.toUpperCase() === licensePlate) {
          throw new Error("License plate already registered in company");
        }
      }
    }

    const maxSeq = this.getMaxCompanyAssetSeqInMemory(input.companyId);

    const record: FleetVehicleRecord = {
      id: input.id ?? crypto.randomUUID(),
      assetCode: input.assetCode?.trim() || String(maxSeq + 1).padStart(4, "0"),
      companyId: input.companyId,
      branchId: input.branchId,
      variantId: input.variantId,
      purchaseOrderId: input.purchaseOrderId ?? null,
      vin,
      licensePlate,
      keyNumber: input.keyNumber?.trim() || null,
      color: input.color.trim(),
      mileageOdometer: input.mileageOdometer ?? 0,
      isBookable: Boolean(input.isBookable),
      publishedToFleetAt: input.isBookable ? new Date() : null,
      status: input.status ?? "available",
      notes: input.notes?.trim() || null,
      photoUrl: input.photoUrl?.trim() || null,
      locationType: input.locationType || "airport_terminal",
      fuelPolicy: input.fuelPolicy || "full_to_full",
      instantConfirmation: Boolean(input.instantConfirmation),
      description: input.description?.trim() || null,
      deliveryPolicy: input.deliveryPolicy?.trim() || null,
      dailyRate1to2: Number(input.dailyRate1to2) || 0,
      dailyRate3to7: Number(input.dailyRate3to7) || 0,
      dailyRate8Plus: Number(input.dailyRate8Plus) || 0,
      damageExcess: Number(input.damageExcess) || 0,
      mileagePolicy: input.mileagePolicy || "unlimited",
      dailyKmLimit: Number(input.dailyKmLimit) || 0,
      extraKmRate: Number(input.extraKmRate) || 0,
      inclusions: input.inclusions || [],
      seats: Number(input.seats) || 5,
      doors: Number(input.doors) || 4,
      airConditioning: input.airConditioning ?? true,
      fuelType: input.fuelType || "petrol",
      luggageCapacity: input.luggageCapacity || "2 Bags",
      transmission: input.transmission || "automatic",
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.vehiclesById.set(record.id, record);
    this.saveToDisk();

    const variant = this.variantsById.get(record.variantId);
    const branch = record.branchId ? this.branchesById.get(record.branchId) : undefined;
    return {
      ...record,
      variant: variant ? { ...variant } : undefined,
      branchName: branch?.name,
    };
  }

  async findFleetVehicleById(
    vehicleId: string,
  ): Promise<FleetVehicleRecord | null> {
    const v = this.vehiclesById.get(vehicleId);
    if (!v) return null;
    const variant = this.variantsById.get(v.variantId);
    const branch = v.branchId ? this.branchesById.get(v.branchId) : undefined;
    const company = this.companiesById.get(v.companyId);
    return {
      ...v,
      variant: variant ? { ...variant } : undefined,
      branchName: branch?.name,
      companyName: company?.name,
    };
  }

  async findFleetVehicleByVin(
    companyId: string,
    vin: string,
  ): Promise<FleetVehicleRecord | null> {
    const upper = vin.trim().toUpperCase();
    for (const v of this.vehiclesById.values()) {
      if (v.companyId === companyId && v.vin.toUpperCase() === upper) {
        return this.findFleetVehicleById(v.id);
      }
    }
    return null;
  }

  async findFleetVehicleByLicensePlate(
    companyId: string,
    licensePlate: string,
  ): Promise<FleetVehicleRecord | null> {
    const upper = licensePlate.trim().toUpperCase();
    for (const v of this.vehiclesById.values()) {
      if (v.companyId === companyId && v.licensePlate.toUpperCase() === upper) {
        return this.findFleetVehicleById(v.id);
      }
    }
    return null;
  }

  async listFleetVehicles(
    companyId: string,
    filter?: FleetVehicleFilterOptions,
    permittedBranchIds?: string[],
  ): Promise<FleetVehicleRecord[]> {
    const list: FleetVehicleRecord[] = [];
    const search = filter?.search?.toLowerCase().trim();

    // 1. Direct company vehicles
    for (const v of this.vehiclesById.values()) {
      if (v.companyId !== companyId) continue;
      if (permittedBranchIds && (!v.branchId || !permittedBranchIds.includes(v.branchId))) continue;
      if (filter?.branchId && v.branchId !== filter.branchId) continue;
      if (filter?.status && v.status !== filter.status) continue;
      if (filter?.variantId && v.variantId !== filter.variantId) continue;

      const variant = this.variantsById.get(v.variantId);
      if (search) {
        const match =
          v.vin.toLowerCase().includes(search) ||
          v.licensePlate.toLowerCase().includes(search) ||
          v.color.toLowerCase().includes(search) ||
          (variant &&
            (variant.make.toLowerCase().includes(search) ||
              variant.model.toLowerCase().includes(search)));
        if (!match) continue;
      }

      const branch = v.branchId ? this.branchesById.get(v.branchId) : undefined;
      list.push({
        ...v,
        variant: variant ? { ...variant } : undefined,
        branchName: branch?.name,
        isPartnerVehicle: false,
      });
    }

    // 2. Network partner vehicles if requested and permitted
    if (filter?.includeNetwork) {
      const company = this.companiesById.get(companyId);
      if (company && company.operatingMode === "network_main") {
        for (const link of this.networkLinksById.values()) {
          if (link.mainCompanyId === companyId && link.status === "active") {
            const permittedBranches = this.permittedBranchesByLinkId.get(link.id) ?? [];
            const permittedPartnerBranchIds = new Set(permittedBranches.map((pb) => pb.branchId));
            const partnerCompany = this.companiesById.get(link.localCompanyId);

            for (const v of this.vehiclesById.values()) {
              if (v.companyId !== link.localCompanyId) continue;
              if (!v.branchId || !permittedPartnerBranchIds.has(v.branchId)) continue;
              if (filter?.status && v.status !== filter.status) continue;

              const variant = this.variantsById.get(v.variantId);
              if (search) {
                const match =
                  v.vin.toLowerCase().includes(search) ||
                  v.licensePlate.toLowerCase().includes(search) ||
                  (variant &&
                    (variant.make.toLowerCase().includes(search) ||
                      variant.model.toLowerCase().includes(search)));
                if (!match) continue;
              }

              const branch = v.branchId ? this.branchesById.get(v.branchId) : undefined;
              list.push({
                ...v,
                variant: variant ? { ...variant } : undefined,
                branchName: branch?.name,
                companyName: partnerCompany?.name,
                isPartnerVehicle: true,
              });
            }
          }
        }
      }
    }

    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async updateFleetVehicle(
    vehicleId: string,
    input: UpdateFleetVehicleInput,
  ): Promise<FleetVehicleRecord | null> {
    const v = this.vehiclesById.get(vehicleId);
    if (!v) return null;
    if (input.branchId !== undefined) v.branchId = input.branchId;
    if (input.keyNumber !== undefined) v.keyNumber = input.keyNumber ? input.keyNumber.trim() : null;
    if (input.color !== undefined) v.color = input.color.trim();
    if (input.mileageOdometer !== undefined) v.mileageOdometer = input.mileageOdometer;
    if (input.status !== undefined) v.status = input.status;
    if (input.notes !== undefined) v.notes = input.notes ? input.notes.trim() : null;
    if (input.photoUrl !== undefined) v.photoUrl = input.photoUrl ? input.photoUrl.trim() : null;
    if (input.locationType !== undefined) v.locationType = input.locationType;
    if (input.fuelPolicy !== undefined) v.fuelPolicy = input.fuelPolicy;
    if (input.instantConfirmation !== undefined) v.instantConfirmation = input.instantConfirmation;
    if (input.description !== undefined) v.description = input.description ? input.description.trim() : null;
    if (input.deliveryPolicy !== undefined) v.deliveryPolicy = input.deliveryPolicy ? input.deliveryPolicy.trim() : null;
    if (input.dailyRate1to2 !== undefined) v.dailyRate1to2 = Number(input.dailyRate1to2);
    if (input.dailyRate3to7 !== undefined) v.dailyRate3to7 = Number(input.dailyRate3to7);
    if (input.dailyRate8Plus !== undefined) v.dailyRate8Plus = Number(input.dailyRate8Plus);
    if (input.damageExcess !== undefined) v.damageExcess = Number(input.damageExcess);
    if (input.mileagePolicy !== undefined) v.mileagePolicy = input.mileagePolicy;
    if (input.dailyKmLimit !== undefined) v.dailyKmLimit = Number(input.dailyKmLimit);
    if (input.extraKmRate !== undefined) v.extraKmRate = Number(input.extraKmRate);
    if (input.inclusions !== undefined) v.inclusions = input.inclusions;
    if (input.seats !== undefined) v.seats = Number(input.seats);
    if (input.doors !== undefined) v.doors = Number(input.doors);
    if (input.airConditioning !== undefined) v.airConditioning = input.airConditioning;
    if (input.fuelType !== undefined) v.fuelType = input.fuelType;
    if (input.luggageCapacity !== undefined) v.luggageCapacity = input.luggageCapacity;
    if (input.transmission !== undefined) v.transmission = input.transmission;
    v.updatedAt = new Date();
    this.saveToDisk();
    return this.findFleetVehicleById(vehicleId);
  }

  async updateFleetVehicleStatus(
    vehicleId: string,
    status: FleetVehicleStatus,
  ): Promise<FleetVehicleRecord | null> {
    const v = this.vehiclesById.get(vehicleId);
    if (!v) return null;
    v.status = status;
    v.updatedAt = new Date();
    this.saveToDisk();
    return this.findFleetVehicleById(vehicleId);
  }

  // --- Vehicle Photos Library ---
  async createVehiclePhoto(
    input: CreateVehiclePhotoInput,
  ): Promise<VehiclePhotoRecord> {
    const record: VehiclePhotoRecord = {
      id: input.id ?? crypto.randomUUID(),
      companyId: input.companyId,
      vehicleName: input.vehicleName.trim(),
      photoUrl: input.photoUrl.trim(),
      category: input.category?.trim() || "General",
      createdAt: new Date(),
    };
    this.vehiclePhotosById.set(record.id, record);
    this.saveToDisk();
    return { ...record };
  }

  async listVehiclePhotos(
    companyId: string,
    search?: string,
  ): Promise<VehiclePhotoRecord[]> {
    const list: VehiclePhotoRecord[] = [];
    const q = search?.toLowerCase().trim();
    for (const p of this.vehiclePhotosById.values()) {
      if (p.companyId !== companyId && p.companyId !== "global") continue;
      if (
        q &&
        !p.vehicleName.toLowerCase().includes(q) &&
        !p.category.toLowerCase().includes(q)
      ) {
        continue;
      }
      list.push({ ...p });
    }
    return list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getVehiclePhotoById(id: string): Promise<VehiclePhotoRecord | null> {
    const record = this.vehiclePhotosById.get(id);
    return record ? { ...record } : null;
  }

  async updateVehiclePhoto(
    id: string,
    input: { vehicleName?: string; photoUrl?: string; category?: string },
  ): Promise<VehiclePhotoRecord | null> {
    const existing = this.vehiclePhotosById.get(id);
    if (!existing) return null;
    const updated: VehiclePhotoRecord = {
      ...existing,
      vehicleName:
        input.vehicleName !== undefined ? input.vehicleName.trim() : existing.vehicleName,
      photoUrl: input.photoUrl !== undefined ? input.photoUrl.trim() : existing.photoUrl,
      category:
        input.category !== undefined ? input.category.trim() || "General" : existing.category,
    };
    this.vehiclePhotosById.set(id, updated);
    this.saveToDisk();
    return { ...updated };
  }

  async deleteVehiclePhoto(id: string): Promise<boolean> {
    const exists = this.vehiclePhotosById.has(id);
    if (exists) {
      this.vehiclePhotosById.delete(id);
      this.saveToDisk();
    }
    return exists;
  }

  // --- Rental Inclusions (What is Included) ---
  async createRentalInclusion(
    input: CreateRentalInclusionInput,
  ): Promise<RentalInclusionRecord> {
    const record: RentalInclusionRecord = {
      id: input.id ?? crypto.randomUUID(),
      companyId: input.companyId,
      name: input.name.trim(),
      description: input.description?.trim() || null,
      isActive: input.isActive ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.rentalInclusionsById.set(record.id, record);
    this.saveToDisk();
    return { ...record };
  }

  async getRentalInclusionById(id: string): Promise<RentalInclusionRecord | null> {
    const record = this.rentalInclusionsById.get(id);
    return record ? { ...record } : null;
  }

  async listRentalInclusions(
    companyId: string,
    search?: string,
    activeOnly?: boolean,
  ): Promise<RentalInclusionRecord[]> {
    const list: RentalInclusionRecord[] = [];
    const q = search?.toLowerCase().trim();
    for (const item of this.rentalInclusionsById.values()) {
      if (item.companyId !== companyId && item.companyId !== "global") continue;
      if (activeOnly && !item.isActive) continue;
      if (q && !item.name.toLowerCase().includes(q) && !(item.description && item.description.toLowerCase().includes(q))) {
        continue;
      }
      list.push({ ...item });
    }
    return list.sort((a, b) => a.name.localeCompare(b.name));
  }

  async updateRentalInclusion(
    id: string,
    input: UpdateRentalInclusionInput,
  ): Promise<RentalInclusionRecord | null> {
    const existing = this.rentalInclusionsById.get(id);
    if (!existing) return null;
    const updated: RentalInclusionRecord = {
      ...existing,
      name: input.name !== undefined ? input.name.trim() : existing.name,
      description: input.description !== undefined ? input.description?.trim() || null : existing.description,
      isActive: input.isActive !== undefined ? input.isActive : existing.isActive,
      updatedAt: new Date(),
    };
    this.rentalInclusionsById.set(id, updated);
    this.saveToDisk();
    return { ...updated };
  }

  async deleteRentalInclusion(id: string): Promise<boolean> {
    const exists = this.rentalInclusionsById.has(id);
    if (exists) {
      this.rentalInclusionsById.delete(id);
      this.saveToDisk();
    }
    return exists;
  }

  private purchaseInvoicesByPoId = new Map<
    string,
    import("./contracts/purchasing.ts").PurchaseInvoiceRecord
  >();

  async listPurchaseInvoices(
    companyId: string,
    filter?: { branchId?: string; vendorId?: string; status?: string },
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord[]> {
    return Array.from(this.purchaseInvoicesByPoId.values())
      .filter((inv) => {
        if (inv.companyId !== companyId) return false;
        if (filter?.branchId && inv.branchId !== filter.branchId) return false;
        if (filter?.vendorId && inv.vendorId !== filter.vendorId) return false;
        if (filter?.status && inv.status !== filter.status) return false;
        return true;
      })
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async findPurchaseInvoiceByPoId(
    poId: string,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    return this.purchaseInvoicesByPoId.get(poId) ?? null;
  }

  async recordPurchaseInvoicePayment(
    input: import("./contracts/purchasing.ts").RecordPurchaseInvoicePaymentInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const inv = Array.from(this.purchaseInvoicesByPoId.values()).find(
      (i) => i.id === input.invoiceId && i.companyId === input.companyId,
    );
    if (!inv) return null;
    const nextPaid = Math.min(inv.totalAmount, Number((inv.paidAmount + input.amount).toFixed(2)));
    const nextRemaining = Math.max(0, Number((inv.totalAmount - nextPaid).toFixed(2)));
    inv.paidAmount = nextPaid;
    inv.remainingAmount = nextRemaining;
    inv.status =
      inv.status === "cancelled"
        ? "cancelled"
        : nextRemaining <= 0 && inv.totalAmount > 0
          ? "paid"
          : nextPaid > 0
            ? "partially_paid"
            : inv.status;
    inv.payments = [
      {
        id: crypto.randomUUID(),
        purchaseInvoiceId: inv.id,
        companyId: inv.companyId,
        amount: input.amount,
        currency: inv.currency,
        paymentMethod: input.paymentMethod || "bank_transfer",
        bankAccountCode: input.bankAccountCode?.trim() || null,
        referenceNo: input.referenceNo?.trim() || null,
        paidAt: input.paidAt || new Date().toISOString().slice(0, 10),
        notes: input.notes?.trim() || null,
        recordedByUserId: input.recordedByUserId ?? null,
        createdAt: new Date(),
      },
      ...(inv.payments ?? []),
    ];
    inv.updatedAt = new Date();
    const po = inv.purchaseOrderId ? this.purchaseOrdersById.get(inv.purchaseOrderId) : null;
    if (po) {
      po.upfrontPaid = nextPaid;
      po.remainingAmount = nextRemaining;
    }
    this.saveToDisk();
    return inv;
  }

  async convertPurchaseOrderToInvoice(
    input: import("./contracts/purchasing.ts").ConvertPoToInvoiceInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord> {
    const po = this.purchaseOrdersById.get(input.purchaseOrderId);
    if (!po || po.companyId !== input.companyId) {
      throw new Error("Purchase order not found");
    }
    if (this.purchaseInvoicesByPoId.has(po.id)) {
      throw new Error("INVOICE_ALREADY_EXISTS");
    }
    const subtotalAmount = po.totalAmount;
    const discountType = input.discountType === "percent" ? "percent" : "fixed";
    const discountValue = Math.max(0, Number(input.discountValue ?? 0));
    const discountAmount = Number(
      (
        discountType === "percent"
          ? (subtotalAmount * Math.min(100, discountValue)) / 100
          : Math.min(subtotalAmount, discountValue)
      ).toFixed(2),
    );
    const taxableBase = Math.max(0, subtotalAmount - discountAmount);
    const taxRate = Math.max(0, Math.min(100, Number(input.taxRate ?? 0)));
    const taxAmount = Number(((taxableBase * taxRate) / 100).toFixed(2));
    const adjustmentAmount = Number(Number(input.adjustmentAmount ?? 0).toFixed(2));
    const totalAmount = Math.max(
      0,
      Number((taxableBase + taxAmount + adjustmentAmount).toFixed(2)),
    );
    const paidAmount = input.saveAsDraft
      ? 0
      : input.markAsPaid
        ? totalAmount
        : Math.min(
            totalAmount,
            Math.max(0, Number(input.upfrontPaid ?? po.upfrontPaid ?? 0)),
          );
    const remainingAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));
    const issueDate = input.issueDate || new Date().toISOString().slice(0, 10);
    const dueDate =
      input.dueDate ??
      (() => {
        const d = new Date(issueDate);
        d.setDate(d.getDate() + 30);
        return d.toISOString().slice(0, 10);
      })();
    const invId = crypto.randomUUID();
    const inv: import("./contracts/purchasing.ts").PurchaseInvoiceRecord = {
      id: invId,
      companyId: po.companyId,
      branchId: po.branchId,
      purchaseOrderId: po.id,
      poNumber: po.poNumber,
      poStatus: po.status,
      vendorId: po.vendorId,
      vendorName: this.vendorsById.get(po.vendorId)?.name,
      branchName: po.branchId ? this.branchesById.get(po.branchId)?.name ?? null : null,
      invoiceNumber: `PINV-${po.poNumber.replace(/^PO-/i, "")}`,
      vendorInvoiceRef: input.vendorInvoiceRef?.trim() || null,
      subject: input.subject?.trim() || null,
      issueDate,
      dueDate,
      currency: po.currency,
      subtotalAmount,
      discountType,
      discountValue,
      discountAmount,
      taxRate,
      taxAmount,
      adjustmentAmount,
      adjustmentLabel: input.adjustmentLabel?.trim() || null,
      totalAmount,
      paidAmount,
      remainingAmount,
      paymentTermsSummary: input.paymentTermsSummary?.trim() || null,
      status: input.saveAsDraft
        ? "draft"
        : remainingAmount <= 0 && totalAmount > 0
          ? "paid"
          : paidAmount > 0
            ? "partially_paid"
            : "unpaid",
      notes: input.notes?.trim() || po.notes,
      termsAndConditions: input.termsAndConditions?.trim() || null,
      attachmentName: input.attachmentName?.trim() || null,
      attachmentDataUrl: input.attachmentDataUrl || null,
      payableAccountCode: input.payableAccountCode?.trim() || null,
      expenseAccountCode: input.expenseAccountCode?.trim() || null,
      adjustmentAccountCode: input.adjustmentAccountCode?.trim() || null,
      createdByUserId: input.createdByUserId ?? po.createdByUserId,
      payments:
        paidAmount > 0 && !input.saveAsDraft
          ? [
              {
                id: crypto.randomUUID(),
                purchaseInvoiceId: invId,
                companyId: po.companyId,
                amount: paidAmount,
                currency: po.currency,
                paymentMethod: input.paymentMethod || "bank_transfer",
                bankAccountCode: input.bankAccountCode?.trim() || null,
                referenceNo: input.paymentReferenceNo?.trim() || null,
                paidAt: issueDate,
                notes: input.markAsPaid
                  ? "Full payment recorded on invoice issuance"
                  : "Initial payment recorded on invoice conversion",
                recordedByUserId: input.createdByUserId ?? null,
                createdAt: new Date(),
              },
            ]
          : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.purchaseInvoicesByPoId.set(po.id, inv);
    po.upfrontPaid = paidAmount;
    po.remainingAmount = remainingAmount;
    if (input.installmentsCount) po.installmentsCount = input.installmentsCount;
    this.saveToDisk();
    return inv;
  }

  async createPurchaseInvoice(
    input: import("./contracts/purchasing.ts").CreateStandalonePurchaseInvoiceInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord> {
    const subtotalAmount = Math.max(0, Number(input.subtotalAmount || 0));
    const discountType = input.discountType === "percent" ? "percent" : "fixed";
    const discountValue = Math.max(0, Number(input.discountValue ?? 0));
    const discountAmount = Number(
      (
        discountType === "percent"
          ? (subtotalAmount * Math.min(100, discountValue)) / 100
          : Math.min(subtotalAmount, discountValue)
      ).toFixed(2),
    );
    const taxableBase = Math.max(0, subtotalAmount - discountAmount);
    const taxRate = Math.max(0, Math.min(100, Number(input.taxRate ?? 0)));
    const taxAmount = Number(((taxableBase * taxRate) / 100).toFixed(2));
    const adjustmentAmount = Number(Number(input.adjustmentAmount ?? 0).toFixed(2));
    const totalAmount = Math.max(
      0,
      Number((taxableBase + taxAmount + adjustmentAmount).toFixed(2)),
    );
    const paidAmount = input.saveAsDraft
      ? 0
      : input.markAsPaid
        ? totalAmount
        : Math.min(totalAmount, Math.max(0, Number(input.upfrontPaid ?? 0)));
    const remainingAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));
    const issueDate = input.issueDate || new Date().toISOString().slice(0, 10);
    const dueDate =
      input.dueDate ??
      (() => {
        const d = new Date(issueDate);
        d.setDate(d.getDate() + 30);
        return d.toISOString().slice(0, 10);
      })();
    const invId = crypto.randomUUID();
    const year = issueDate.slice(0, 4);
    const seq =
      Array.from(this.purchaseInvoicesByPoId.values()).filter(
        (i) => i.companyId === input.companyId,
      ).length + 1;
    const currency = input.currency || "EGP";
    const inv: import("./contracts/purchasing.ts").PurchaseInvoiceRecord = {
      id: invId,
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      purchaseOrderId: null,
      vendorId: input.vendorId,
      vendorName: this.vendorsById.get(input.vendorId)?.name,
      branchName: input.branchId ? this.branchesById.get(input.branchId)?.name ?? null : null,
      invoiceNumber: `PINV-${year}-${String(seq).padStart(4, "0")}`,
      vendorInvoiceRef: input.vendorInvoiceRef?.trim() || null,
      subject: input.subject?.trim() || null,
      issueDate,
      dueDate,
      currency,
      subtotalAmount,
      discountType,
      discountValue,
      discountAmount,
      taxRate,
      taxAmount,
      adjustmentAmount,
      adjustmentLabel: input.adjustmentLabel?.trim() || null,
      totalAmount,
      paidAmount,
      remainingAmount,
      paymentTermsSummary: input.paymentTermsSummary?.trim() || null,
      status: input.saveAsDraft
        ? "draft"
        : remainingAmount <= 0 && totalAmount > 0
          ? "paid"
          : paidAmount > 0
            ? "partially_paid"
            : "unpaid",
      notes: input.notes?.trim() || null,
      termsAndConditions: input.termsAndConditions?.trim() || null,
      attachmentName: input.attachmentName?.trim() || null,
      attachmentDataUrl: input.attachmentDataUrl || null,
      payableAccountCode: input.payableAccountCode?.trim() || null,
      expenseAccountCode: input.expenseAccountCode?.trim() || null,
      adjustmentAccountCode: input.adjustmentAccountCode?.trim() || null,
      createdByUserId: input.createdByUserId ?? null,
      payments:
        paidAmount > 0 && !input.saveAsDraft
          ? [
              {
                id: crypto.randomUUID(),
                purchaseInvoiceId: invId,
                companyId: input.companyId,
                amount: paidAmount,
                currency,
                paymentMethod: input.paymentMethod || "bank_transfer",
                bankAccountCode: input.bankAccountCode?.trim() || null,
                referenceNo: input.paymentReferenceNo?.trim() || null,
                paidAt: issueDate,
                notes: input.markAsPaid
                  ? "Full payment recorded on invoice issuance"
                  : "Initial payment recorded on invoice creation",
                recordedByUserId: input.createdByUserId ?? null,
                createdAt: new Date(),
              },
            ]
          : [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.purchaseInvoicesByPoId.set(invId, inv);
    this.saveToDisk();
    return inv;
  }

  async issuePurchaseInvoice(
    invoiceId: string,
    companyId: string,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const inv = Array.from(this.purchaseInvoicesByPoId.values()).find(
      (i) => i.id === invoiceId && i.companyId === companyId,
    );
    if (!inv) return null;
    if (inv.status === "draft") {
      inv.status =
        inv.remainingAmount <= 0 && inv.totalAmount > 0
          ? "paid"
          : inv.paidAmount > 0
            ? "partially_paid"
            : "unpaid";
      inv.updatedAt = new Date();
      this.saveToDisk();
    }
    return inv;
  }

  private bankAccountsById = new Map<string, import("./contracts/banking.ts").FinanceBankAccountRecord>();

  async listBankAccounts(
    companyId: string,
    filter?: { accountType?: "bank" | "credit_card"; activeOnly?: boolean },
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord[]> {
    return Array.from(this.bankAccountsById.values())
      .filter((a) => {
        if (a.companyId !== companyId) return false;
        if (filter?.accountType && a.accountType !== filter.accountType) return false;
        if (filter?.activeOnly && !a.isActive) return false;
        return true;
      })
      .sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary) || b.createdAt.localeCompare(a.createdAt));
  }

  async createBankAccount(
    input: import("./contracts/banking.ts").CreateFinanceBankAccountInput,
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord> {
    const isPrimary = input.accountType === "bank" ? Boolean(input.isPrimary) : false;
    if (isPrimary) {
      for (const acc of this.bankAccountsById.values()) {
        if (acc.companyId === input.companyId && acc.isPrimary) {
          acc.isPrimary = false;
        }
      }
    }
    const now = new Date().toISOString();
    const record: import("./contracts/banking.ts").FinanceBankAccountRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      branchId: input.branchId ?? null,
      accountType: input.accountType,
      accountName: input.accountName,
      accountCode: input.accountCode ?? null,
      currency: input.currency,
      accountNumber: input.accountType === "bank" ? (input.accountNumber ?? null) : null,
      bankName: input.bankName ?? null,
      bankIdentifierCode: input.accountType === "bank" ? (input.bankIdentifierCode ?? null) : null,
      description: input.description ?? null,
      isPrimary,
      isActive: true,
      createdByUserId: input.createdByUserId ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.bankAccountsById.set(record.id, record);
    return record;
  }

  async updateBankAccount(
    companyId: string,
    accountId: string,
    input: import("./contracts/banking.ts").UpdateFinanceBankAccountInput,
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord | null> {
    const existing = this.bankAccountsById.get(accountId);
    if (!existing || existing.companyId !== companyId) return null;
    const nextType = input.accountType ?? existing.accountType;
    const nextPrimary = nextType === "credit_card" ? false : (input.isPrimary ?? existing.isPrimary);
    if (nextPrimary) {
      for (const acc of this.bankAccountsById.values()) {
        if (acc.companyId === companyId && acc.id !== accountId && acc.isPrimary) {
          acc.isPrimary = false;
        }
      }
    }
    const updated: import("./contracts/banking.ts").FinanceBankAccountRecord = {
      ...existing,
      accountType: nextType,
      accountName: input.accountName ?? existing.accountName,
      accountCode: input.accountCode !== undefined ? input.accountCode : existing.accountCode,
      currency: input.currency ?? existing.currency,
      accountNumber: nextType === "bank" ? (input.accountNumber !== undefined ? input.accountNumber : existing.accountNumber) : null,
      bankName: input.bankName !== undefined ? input.bankName : existing.bankName,
      bankIdentifierCode: nextType === "bank" ? (input.bankIdentifierCode !== undefined ? input.bankIdentifierCode : existing.bankIdentifierCode) : null,
      description: input.description !== undefined ? input.description : existing.description,
      isPrimary: nextPrimary,
      isActive: input.isActive ?? existing.isActive,
      updatedAt: new Date().toISOString(),
    };
    this.bankAccountsById.set(accountId, updated);
    return updated;
  }

  async deleteBankAccount(companyId: string, accountId: string): Promise<boolean> {
    const existing = this.bankAccountsById.get(accountId);
    if (!existing || existing.companyId !== companyId) return false;
    return this.bankAccountsById.delete(accountId);
  }

  async getBankingOverview(
    _companyId: string,
    options?: { days?: number; accountId?: string },
  ): Promise<import("./contracts/banking.ts").BankingOverviewResult> {
    const days = Math.min(365, Math.max(7, Number(options?.days ?? 30)));
    const endDate = new Date();
    endDate.setUTCHours(0, 0, 0, 0);
    const startDate = new Date(endDate);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
    const series: import("./contracts/banking.ts").BankingOverviewPoint[] = [];
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);
      series.push({
        date: d.toISOString().slice(0, 10),
        cashInHand: 0,
        bankBalance: 0,
      });
    }
    return {
      currency: "EGP",
      cashInHand: 0,
      bankBalance: 0,
      days,
      series,
    };
  }

  private chartAccountsById = new Map<string, import("./contracts/coa.ts").FinanceChartAccountRecord>();

  async listChartAccounts(
    companyId: string,
    filter?: { category?: import("./contracts/coa.ts").ChartAccountCategory; activeOnly?: boolean },
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord[]> {
    return Array.from(this.chartAccountsById.values()).filter((c) => {
      if (c.companyId !== companyId) return false;
      if (filter?.category && c.accountCategory !== filter.category) return false;
      if (filter?.activeOnly && !c.isActive) return false;
      return true;
    });
  }

  async createChartAccount(
    input: import("./contracts/coa.ts").CreateFinanceChartAccountInput,
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord> {
    const now = new Date().toISOString();
    const isSub = Boolean(input.isSubAccount && input.parentAccountId);
    const parent = isSub && input.parentAccountId ? this.chartAccountsById.get(input.parentAccountId) : null;
    const record: import("./contracts/coa.ts").FinanceChartAccountRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      accountCategory: input.accountCategory,
      accountType: input.accountType,
      accountName: input.accountName,
      accountCode: input.accountCode ?? null,
      parentAccountId: isSub ? (input.parentAccountId ?? null) : null,
      parentAccountName: parent?.accountName ?? null,
      description: input.description ?? null,
      isSubAccount: isSub,
      isWatchlist: Boolean(input.isWatchlist),
      isSystem: false,
      isActive: true,
      createdByUserId: input.createdByUserId ?? null,
      createdAt: now,
      updatedAt: now,
    };
    this.chartAccountsById.set(record.id, record);
    return record;
  }

  async updateChartAccount(
    companyId: string,
    accountId: string,
    input: import("./contracts/coa.ts").UpdateFinanceChartAccountInput,
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord | null> {
    const existing = this.chartAccountsById.get(accountId);
    if (!existing || existing.companyId !== companyId) return null;
    const nextIsSub = input.isSubAccount ?? existing.isSubAccount;
    const nextParentId = nextIsSub ? (input.parentAccountId !== undefined ? input.parentAccountId : existing.parentAccountId) : null;
    const parent = nextParentId ? this.chartAccountsById.get(nextParentId) : null;
    const updated: import("./contracts/coa.ts").FinanceChartAccountRecord = {
      ...existing,
      accountCategory: input.accountCategory ?? existing.accountCategory,
      accountType: input.accountType ?? existing.accountType,
      accountName: input.accountName ?? existing.accountName,
      accountCode: input.accountCode !== undefined ? input.accountCode : existing.accountCode,
      parentAccountId: nextParentId,
      parentAccountName: parent?.accountName ?? null,
      description: input.description !== undefined ? input.description : existing.description,
      isSubAccount: Boolean(nextIsSub && nextParentId),
      isWatchlist: input.isWatchlist ?? existing.isWatchlist,
      isActive: input.isActive ?? existing.isActive,
      updatedAt: new Date().toISOString(),
    };
    this.chartAccountsById.set(accountId, updated);
    return updated;
  }

  async deleteChartAccount(companyId: string, accountId: string): Promise<boolean> {
    const existing = this.chartAccountsById.get(accountId);
    if (!existing || existing.companyId !== companyId || existing.isSystem) return false;
    return this.chartAccountsById.delete(accountId);
  }

  async getChartAccountDetail(
    companyId: string,
    accountId: string,
  ): Promise<import("./contracts/coa.ts").ChartAccountDetailResult | null> {
    const account = this.chartAccountsById.get(accountId);
    if (!account || account.companyId !== companyId) return null;
    return {
      account,
      currency: "EGP",
      closingBalance: 0,
      balanceSide:
        account.accountCategory === "asset" || account.accountCategory === "expense"
          ? "Dr"
          : "Cr",
      totalDebit: 0,
      totalCredit: 0,
      transactions: [],
    };
  }

  async signPurchaseOrder(
    poId: string,
    signatureDataUrl: string,
    signedByName: string,
  ): Promise<PurchaseOrderRecord | null> {
    const existing = this.purchaseOrdersById.get(poId);
    if (!existing || existing.signedAt || existing.signatureDataUrl) return null;
    const updated: PurchaseOrderRecord = {
      ...existing,
      signatureDataUrl,
      signedByName,
      signedAt: new Date(),
      updatedAt: new Date(),
    };
    this.purchaseOrdersById.set(poId, updated);
    this.saveToDisk();
    return updated;
  }

  private vehicleMakesById = new Map<
    string,
    {
      id: string;
      companyId: string;
      name: string;
      models: Array<{ id: string; makeId: string; name: string }>;
    }
  >();

  async listVehicleMakes(companyId: string) {
    return Array.from(this.vehicleMakesById.values())
      .filter((m) => m.companyId === companyId)
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async createVehicleMake(companyId: string, name: string) {
    const clean = name.trim();
    const existing = Array.from(this.vehicleMakesById.values()).find(
      (m) => m.companyId === companyId && m.name.toLowerCase() === clean.toLowerCase(),
    );
    if (existing) return existing;
    const created = {
      id: crypto.randomUUID(),
      companyId,
      name: clean,
      models: [] as Array<{ id: string; makeId: string; name: string }>,
    };
    this.vehicleMakesById.set(created.id, created);
    return created;
  }

  async createVehicleModel(companyId: string, makeId: string, name: string) {
    const clean = name.trim();
    const make = this.vehicleMakesById.get(makeId);
    if (!make || make.companyId !== companyId) {
      throw new Error("Vehicle make not found");
    }
    const existing = make.models.find(
      (m) => m.name.toLowerCase() === clean.toLowerCase(),
    );
    if (existing) return existing;
    const created = { id: crypto.randomUUID(), makeId, name: clean };
    make.models.push(created);
    return created;
  }

  private insuranceCompaniesById = new Map<string, any>();
  private vehiclePoliciesByVehicleId = new Map<string, any[]>();
  private vehicleOdometerByVehicleId = new Map<string, any[]>();
  private vehicleMaintByVehicleId = new Map<string, any[]>();
  private vehicleInspectionsByVehicleId = new Map<string, any[]>();

  async listInsuranceCompanies(companyId: string) {
    return Array.from(this.insuranceCompaniesById.values()).filter(
      (c) => c.companyId === companyId,
    );
  }

  async listInsurancePoliciesByInsuranceCompany(
    companyId: string,
    insuranceCompanyId: string,
  ) {
    const insCompany = this.insuranceCompaniesById.get(insuranceCompanyId);
    const targetName = insCompany?.name?.trim().toLowerCase() ?? "";
    const out: Array<{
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
    }> = [];
    for (const [vehicleId, policies] of this.vehiclePoliciesByVehicleId.entries()) {
      const vh = this.vehiclesById.get(vehicleId);
      if (!vh || vh.companyId !== companyId) continue;
      const variant = this.variantsById.get(vh.variantId);
      const branch = vh.branchId ? this.branchesById.get(vh.branchId) : null;
      const vehicleTitle = variant
        ? `${variant.make} ${variant.model}${variant.trim ? ` ${variant.trim}` : ""} ${variant.modelYear}`
        : vh.licensePlate;
      for (const p of policies) {
        if (
          p.insuranceCompanyId === insuranceCompanyId ||
          (targetName && String(p.providerName || "").trim().toLowerCase() === targetName)
        ) {
          out.push({
            id: p.id,
            vehicleId,
            vehicleTitle,
            licensePlate: vh.licensePlate,
            vin: vh.vin,
            branchName: branch?.name ?? null,
            providerName: p.providerName,
            policyNumber: p.policyNumber,
            coverageType: p.coverageType,
            premiumAmount: Number(p.premiumAmount) || 0,
            deductibleAmount: Number(p.deductibleAmount) || 0,
            startDate: p.startDate,
            expiryDate: p.expiryDate,
            status: p.status || "active",
          });
        }
      }
    }
    return out;
  }

  async createInsuranceCompany(input: any) {
    const created = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      name: input.name,
      contactPerson: input.contactPerson ?? null,
      phone: input.phone ?? null,
      email: input.email ?? null,
      address: input.address ?? null,
      createdAt: new Date(),
    };
    this.insuranceCompaniesById.set(created.id, created);
    return created;
  }

  async deleteInsuranceCompany(_companyId: string, id: string) {
    return this.insuranceCompaniesById.delete(id);
  }

  async getVehicleLifecycleProfile(_companyId: string, vehicleId: string) {
    const inspections = this.vehicleInspectionsByVehicleId.get(vehicleId) ?? [];
    return {
      insurancePolicies: this.vehiclePoliciesByVehicleId.get(vehicleId) ?? [],
      odometerLogs: this.vehicleOdometerByVehicleId.get(vehicleId) ?? [],
      maintenanceLogs: this.vehicleMaintByVehicleId.get(vehicleId) ?? [],
      inspections,
      damagePoints: inspections.flatMap((i: any) => i.damagePoints ?? []),
    };
  }

  async upsertVehicleInsurancePolicy(input: any) {
    const created = { ...input, id: crypto.randomUUID(), status: "active", createdAt: new Date() };
    const list = this.vehiclePoliciesByVehicleId.get(input.vehicleId) ?? [];
    this.vehiclePoliciesByVehicleId.set(input.vehicleId, [created, ...list]);
    return created;
  }

  async updateVehiclePricingTiers(_companyId: string, vehicleId: string, input: any) {
    const v = await this.findFleetVehicleById(vehicleId);
    if (!v) return null;
    return { ...v, ...input, updatedAt: new Date() };
  }

  async addVehicleMaintenanceLog(input: any) {
    const created = { ...input, id: crypto.randomUUID(), createdAt: new Date() };
    const list = this.vehicleMaintByVehicleId.get(input.vehicleId) ?? [];
    this.vehicleMaintByVehicleId.set(input.vehicleId, [created, ...list]);
    return created;
  }

  async addVehicleInspection(input: any) {
    const inspId = crypto.randomUUID();
    const damagePoints = (input.damagePoints ?? []).map((dp: any) => ({
      ...dp,
      id: crypto.randomUUID(),
      inspectionId: inspId,
      vehicleId: input.vehicleId,
      repairCost: dp.repairCost ?? 0,
      isResolved: false,
      createdAt: new Date(),
    }));
    const created = { ...input, id: inspId, inspectedAt: new Date(), damagePoints };
    const list = this.vehicleInspectionsByVehicleId.get(input.vehicleId) ?? [];
    this.vehicleInspectionsByVehicleId.set(input.vehicleId, [created, ...list]);
    return created;
  }

  private customersById = new Map<string, any>();
  private contractsById = new Map<string, any>();

  async toggleFleetVehicleBookable(companyId: string, vehicleId: string, isBookable: boolean) {
    const v = this.vehiclesById.get(vehicleId);
    if (!v || v.companyId !== companyId) return null;
    v.isBookable = isBookable;
    v.publishedToFleetAt = isBookable ? new Date() : null;
    v.updatedAt = new Date();
    return this.findFleetVehicleById(vehicleId);
  }

  async listCustomers(companyId: string) {
    return Array.from(this.customersById.values()).filter((c) => c.companyId === companyId);
  }

  async createCustomer(input: any) {
    let maxSeq = 0;
    for (const c of this.customersById.values()) {
      if (c.companyId === input.companyId && c.customerCode) {
        const m = /^(?:CUS-)?(\d+)$/.exec(c.customerCode);
        if (m) maxSeq = Math.max(maxSeq, Number(m[1]));
      }
    }
    const rec = {
      ...input,
      id: crypto.randomUUID(),
      customerCode: String(maxSeq + 1).padStart(4, "0"),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.customersById.set(rec.id, rec);
    return rec;
  }

  async updateCustomer(companyId: string, customerId: string, input: any) {
    const existing = this.customersById.get(customerId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = { ...existing, ...input, updatedAt: new Date() };
    this.customersById.set(customerId, updated);
    return updated;
  }

  async deleteCustomer(companyId: string, customerId: string) {
    const existing = this.customersById.get(customerId);
    if (!existing || existing.companyId !== companyId) return false;
    return this.customersById.delete(customerId);
  }

  async listRentalContracts(companyId: string) {
    return Array.from(this.contractsById.values()).filter((c) => c.companyId === companyId);
  }

  async createRentalContract(input: any) {
    const rec = {
      ...input,
      id: crypto.randomUUID(),
      contractNumber: `RC-${String(this.contractsById.size + 1).padStart(4, "0")}`,
      status: "active",
      returnOdometer: null,
      discount: input.discount ?? 0,
      insuranceFee: input.insuranceFee ?? 0,
      extraCharges: input.extraCharges ?? 0,
      paidAmount: input.paidAmount ?? 0,
      depositAmount: input.depositAmount ?? 0,
      customerSignatureDataUrl: input.customerSignatureDataUrl ?? null,
      signedAt: input.customerSignatureDataUrl ? new Date() : null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.contractsById.set(rec.id, rec);
    return rec;
  }

  async listReservations(companyId: string, _options?: { includeNetwork?: boolean }) {
    return Array.from(this.reservationsById.values()).filter((r) => r.companyId === companyId);
  }

  async findReservationById(companyId: string, reservationId: string) {
    const r = this.reservationsById.get(reservationId);
    return r && r.companyId === companyId ? r : null;
  }

  async createReservation(input: any) {
    const rec = {
      ...input,
      id: crypto.randomUUID(),
      reservationNumber: `RSV-${new Date().getFullYear()}-${String(this.reservationsById.size + 1).padStart(4, "0")}`,
      convertedContractId: null,
      assignedVehicleId: null,
      cancelledByUserId: null,
      cancelledAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.reservationsById.set(rec.id, rec);
    return rec;
  }

  async updateReservationStatus(
    companyId: string,
    reservationId: string,
    status: string,
    cancelledByUserId?: string | null,
  ) {
    const existing = this.reservationsById.get(reservationId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = {
      ...existing,
      status,
      cancelledByUserId: status === "cancelled" ? cancelledByUserId ?? existing.cancelledByUserId : existing.cancelledByUserId,
      cancelledAt: status === "cancelled" ? new Date() : existing.cancelledAt,
      updatedAt: new Date(),
    };
    this.reservationsById.set(reservationId, updated);
    return updated;
  }

  async markReservationConverted(
    companyId: string,
    reservationId: string,
    contractId: string,
    vehicleId: string,
  ) {
    const existing = this.reservationsById.get(reservationId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = {
      ...existing,
      status: "converted",
      convertedContractId: contractId,
      assignedVehicleId: vehicleId,
      updatedAt: new Date(),
    };
    this.reservationsById.set(reservationId, updated);
    return updated;
  }

  async signRentalContract(companyId: string, contractId: string, signatureDataUrl: string) {
    const existing = this.contractsById.get(contractId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = {
      ...existing,
      customerSignatureDataUrl: signatureDataUrl,
      signedAt: new Date(),
      updatedAt: new Date(),
    };
    this.contractsById.set(contractId, updated);
    const cust = this.customersById.get(existing.customerId);
    if (cust && cust.companyId === companyId) {
      this.customersById.set(existing.customerId, {
        ...cust,
        signatureDataUrl,
        updatedAt: new Date(),
      });
    }
    return updated;
  }

  async completeRentalContract(companyId: string, contractId: string, input: any) {
    const existing = this.contractsById.get(contractId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = { ...existing, ...input, status: "completed", updatedAt: new Date() };
    this.contractsById.set(contractId, updated);
    return updated;
  }

  async cancelRentalContract(companyId: string, contractId: string, cancelledByUserId?: string | null) {
    const existing = this.contractsById.get(contractId);
    if (!existing || existing.companyId !== companyId) return null;
    const updated = {
      ...existing,
      status: "cancelled",
      cancelledByUserId: cancelledByUserId ?? null,
      cancelledAt: new Date(),
      updatedAt: new Date(),
    };
    this.contractsById.set(contractId, updated);
    return updated;
  }

  async extendRentalContract(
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
  ) {
    const existing = this.contractsById.get(contractId);
    if (!existing || existing.companyId !== companyId || existing.status !== "active") return null;
    const prevEnd = input.startDate || existing.endDate;
    const updated = {
      ...existing,
      endDate: input.endDate,
      dailyRate: input.dailyRate ?? existing.dailyRate,
      totalDays: input.totalDays,
      subtotal: input.subtotal,
      totalAmount: input.totalAmount,
      notes: input.notes !== undefined ? input.notes : existing.notes,
      updatedAt: new Date(),
    };
    this.contractsById.set(contractId, updated);
    const exts = (this.contractsById as unknown as { __exts?: Map<string, any[]> }).__exts ?? new Map<string, any[]>();
    (this.contractsById as unknown as { __exts?: Map<string, any[]> }).__exts = exts;
    const list = exts.get(contractId) ?? [];
    list.push({
      id: crypto.randomUUID(),
      companyId,
      contractId,
      extensionNumber: list.length + 1,
      startDate: prevEnd,
      addedDays: input.addedDays ?? 1,
      endDate: input.endDate,
      dailyRate: input.dailyRate ?? existing.dailyRate,
      extensionCost: input.extensionCost ?? 0,
      notes: input.notes ?? null,
      createdByUserId: input.createdByUserId ?? null,
      createdByUserName: null,
      createdAt: new Date(),
    });
    exts.set(contractId, list);
    return updated;
  }

  async listContractExtensions(companyId: string, contractId: string) {
    const exts = (this.contractsById as unknown as { __exts?: Map<string, any[]> }).__exts;
    return (exts?.get(contractId) ?? []).filter((e) => e.companyId === companyId);
  }

  async listContractVouchers(
    companyId: string,
    contractId: string,
  ): Promise<ContractVoucherRecord[]> {
    return Array.from(this.contractVouchersById.values())
      .filter((v) => v.companyId === companyId && v.contractId === contractId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createContractVoucher(input: {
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
  }): Promise<ContractVoucherRecord> {
    const prefix =
      input.voucherType === "receipt"
        ? "RV"
        : input.voucherType === "payment"
          ? "PV"
          : "RF";
    const sameTypeCount = Array.from(this.contractVouchersById.values()).filter(
      (v) => v.companyId === input.companyId && v.voucherType === input.voucherType,
    ).length;
    const voucherNumber = `${prefix}-${String(sameTypeCount + 1).padStart(4, "0")}`;
    const contract = this.contractsById.get(input.contractId);
    const creator = input.createdByUserId ? this.usersById.get(input.createdByUserId) : undefined;
    const record: ContractVoucherRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      branchId: input.branchId,
      contractId: input.contractId,
      contractNumber: contract?.contractNumber,
      customerName: contract?.customerName,
      voucherNumber,
      voucherType: input.voucherType,
      amount: input.amount,
      currencyCode: input.currencyCode,
      paymentMethod: input.paymentMethod,
      paymentDate: input.paymentDate,
      referenceNo: input.referenceNo ?? null,
      bankName: input.bankName ?? null,
      description: input.description ?? null,
      createdByUserId: input.createdByUserId ?? null,
      createdByUserName: creator?.fullName ?? null,
      createdByUserSignatureDataUrl: creator?.signatureDataUrl ?? null,
      createdAt: new Date(),
    };
    this.contractVouchersById.set(record.id, record);
    return record;
  }

  async updateVariantPricingTiers(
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
  ) {
    let updatedCount = 0;
    const hasBranchFilter = Array.isArray(input.branchIds) && input.branchIds.length > 0;
    for (const [id, v] of this.vehiclesById.entries()) {
      const branchMatch = input.unassignedOnly
        ? !v.branchId
        : !hasBranchFilter || (Boolean(v.branchId) && input.branchIds!.includes(v.branchId!));
      if (v.companyId === companyId && v.variantId === variantId && branchMatch) {
        this.vehiclesById.set(id, {
          ...v,
          dailyRate1to2: input.dailyRate1to2,
          dailyRate3to7: input.dailyRate3to7,
          dailyRate8Plus: input.dailyRate8Plus,
          damageExcess: input.damageExcess,
          securityDeposit: input.securityDeposit ?? v.securityDeposit,
          mileagePolicy: input.mileagePolicy ?? v.mileagePolicy,
          dailyKmLimit: input.dailyKmLimit ?? v.dailyKmLimit,
          extraKmRate: input.extraKmRate ?? v.extraKmRate,
          updatedAt: new Date(),
        });
        updatedCount += 1;
      }
    }
    return { updatedCount };
  }

  async applyVariantListingSetup(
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
  ) {
    let updatedCount = 0;
    const hasBranchFilter = Array.isArray(input.branchIds) && input.branchIds.length > 0;
    for (const [id, v] of this.vehiclesById.entries()) {
      if (
        v.companyId === companyId &&
        v.variantId === variantId &&
        (!hasBranchFilter || (v.branchId && input.branchIds!.includes(v.branchId)))
      ) {
        this.vehiclesById.set(id, {
          ...v,
          photoUrl: input.photoUrl !== undefined ? input.photoUrl : v.photoUrl,
          locationType: input.locationType ?? v.locationType,
          fuelPolicy: input.fuelPolicy ?? v.fuelPolicy,
          instantConfirmation: input.instantConfirmation ?? v.instantConfirmation,
          description: input.description !== undefined ? input.description : v.description,
          deliveryPolicy: input.deliveryPolicy !== undefined ? input.deliveryPolicy : v.deliveryPolicy,
          dailyRate1to2: input.dailyRate1to2 ?? v.dailyRate1to2,
          dailyRate3to7: input.dailyRate3to7 ?? v.dailyRate3to7,
          dailyRate8Plus: input.dailyRate8Plus ?? v.dailyRate8Plus,
          damageExcess: input.damageExcess ?? v.damageExcess,
          mileagePolicy: input.mileagePolicy ?? v.mileagePolicy,
          dailyKmLimit: input.dailyKmLimit ?? v.dailyKmLimit,
          extraKmRate: input.extraKmRate ?? v.extraKmRate,
          inclusions: input.inclusions ?? v.inclusions,
          seats: input.seats ?? v.seats,
          doors: input.doors ?? v.doors,
          airConditioning: input.airConditioning ?? v.airConditioning,
          fuelType: input.fuelType ?? v.fuelType,
          luggageCapacity: input.luggageCapacity ?? v.luggageCapacity,
          transmission: input.transmission ?? v.transmission,
          isBookable: input.publishToFleet ? true : v.isBookable,
          updatedAt: new Date(),
        });
        updatedCount += 1;
      }
    }
    return { updatedCount };
  }

  async listDrivers() { return []; }
  async createDriver(input: any) { return { ...input, id: crypto.randomUUID(), status: input.status ?? "active", createdAt: new Date(), updatedAt: new Date() }; }
  async updateDriver() { return null; }
  async deleteDriver() { return false; }
  async listVehicleMovements() { return []; }
  async dispatchVehicleMovement(input: any) { return { ...input, id: crypto.randomUUID(), movementNumber: "MV-0001", status: "in_transit", dispatchedAt: new Date(), receivedAt: null, arrivalOdometerKm: null, createdAt: new Date(), updatedAt: new Date() }; }
  async receiveVehicleMovement() { return null; }
  async cancelVehicleMovement() { return null; }

  async deleteVehicleMake(_companyId: string, _makeId: string) {
    return true;
  }

  async deleteVehicleModel(_companyId: string, _modelId: string) {
    return true;
  }

  async listVehicleColors(companyId: string): Promise<VehicleColorRecord[]> {
    return Array.from(this.vehicleColorsById.values())
      .filter((c) => c.companyId === companyId)
      .sort((a, b) => a.nameEn.localeCompare(b.nameEn));
  }

  async createVehicleColor(input: CreateVehicleColorInput): Promise<VehicleColorRecord> {
    const rec: VehicleColorRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      colorType: input.colorType?.trim() || "exterior",
      nameEn: input.nameEn.trim(),
      nameAr: input.nameAr.trim(),
      createdAt: new Date(),
    };
    this.vehicleColorsById.set(rec.id, rec);
    return { ...rec };
  }

  async deleteVehicleColor(companyId: string, colorId: string): Promise<boolean> {
    const ex = this.vehicleColorsById.get(colorId);
    if (!ex || ex.companyId !== companyId) return false;
    this.vehicleColorsById.delete(colorId);
    return true;
  }

  async listVehicleBodyStyles(companyId: string): Promise<VehicleBodyStyleRecord[]> {
    return Array.from(this.vehicleBodyStylesById.values())
      .filter((s) => s.companyId === companyId)
      .sort((a, b) => a.nameEn.localeCompare(b.nameEn));
  }

  async createVehicleBodyStyle(input: CreateVehicleBodyStyleInput): Promise<VehicleBodyStyleRecord> {
    const rec: VehicleBodyStyleRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      code: input.code.trim().toLowerCase(),
      nameEn: input.nameEn.trim(),
      nameAr: input.nameAr.trim(),
      createdAt: new Date(),
    };
    this.vehicleBodyStylesById.set(rec.id, rec);
    return { ...rec };
  }

  async deleteVehicleBodyStyle(companyId: string, styleId: string): Promise<boolean> {
    const ex = this.vehicleBodyStylesById.get(styleId);
    if (!ex || ex.companyId !== companyId) return false;
    this.vehicleBodyStylesById.delete(styleId);
    return true;
  }

  async listFleetPriceLists(companyId: string): Promise<FleetPriceListRecord[]> {
    return Array.from(this.fleetPriceListsById.values())
      .filter((p) => p.companyId === companyId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createFleetPriceList(input: CreateFleetPriceListInput): Promise<FleetPriceListRecord> {
    const now = new Date();
    const rec: FleetPriceListRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      name: input.name.trim(),
      priceListType: input.priceListType?.trim() || "spot",
      currencyCode: input.currencyCode.trim().toUpperCase(),
      effectiveFrom: input.effectiveFrom || null,
      effectiveTo: input.effectiveTo || null,
      priceType: input.priceType?.trim() || "daily_bands",
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    this.fleetPriceListsById.set(rec.id, rec);
    return { ...rec };
  }

  async updateFleetPriceList(
    companyId: string,
    priceListId: string,
    input: UpdateFleetPriceListInput,
  ): Promise<FleetPriceListRecord | null> {
    const ex = this.fleetPriceListsById.get(priceListId);
    if (!ex || ex.companyId !== companyId) return null;
    const updated: FleetPriceListRecord = {
      ...ex,
      name: input.name !== undefined ? input.name.trim() : ex.name,
      priceListType: input.priceListType !== undefined ? input.priceListType.trim() : ex.priceListType,
      currencyCode: input.currencyCode !== undefined ? input.currencyCode.trim().toUpperCase() : ex.currencyCode,
      effectiveFrom: input.effectiveFrom !== undefined ? input.effectiveFrom : ex.effectiveFrom,
      effectiveTo: input.effectiveTo !== undefined ? input.effectiveTo : ex.effectiveTo,
      priceType: input.priceType !== undefined ? input.priceType.trim() : ex.priceType,
      isActive: input.isActive !== undefined ? input.isActive : ex.isActive,
      updatedAt: new Date(),
    };
    this.fleetPriceListsById.set(priceListId, updated);
    return { ...updated };
  }

  async deleteFleetPriceList(companyId: string, priceListId: string): Promise<boolean> {
    const ex = this.fleetPriceListsById.get(priceListId);
    if (!ex || ex.companyId !== companyId) return false;
    this.fleetPriceListsById.delete(priceListId);
    return true;
  }

  private partnerApiKeysById = new Map<string, import("./contracts/workspace.ts").PartnerApiKeyRecord>();

  async ensureCompanyPartnerSlug(companyId: string): Promise<string> {
    const company = this.companiesById.get(companyId);
    if (!company) return `company-${companyId.slice(0, 8)}`;
    if (company.partnerSlug) return company.partnerSlug;
    const base =
      company.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `company-${company.id.slice(0, 8)}`;
    let candidate = base;
    let i = 2;
    while (
      Array.from(this.companiesById.values()).some(
        (c) => c.id !== companyId && c.partnerSlug === candidate,
      )
    ) {
      candidate = `${base}-${i++}`;
    }
    company.partnerSlug = candidate;
    return candidate;
  }

  async findCompanyByPartnerSlug(slug: string) {
    const normalized = slug.trim().toLowerCase();
    for (const c of this.companiesById.values()) {
      if (c.partnerSlug === normalized) return c;
    }
    return null;
  }

  async listPartnerApiKeys(companyId: string) {
    return Array.from(this.partnerApiKeysById.values())
      .filter((k) => k.companyId === companyId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createPartnerApiKey(input: {
    companyId: string;
    partnerName: string;
    partnerWebsiteUrl: string;
    partnerEmail?: string | null;
    keyPrefix: string;
    keyHash: string;
    scopes?: string[];
    createdByUserId?: string | null;
  }) {
    const rec: import("./contracts/workspace.ts").PartnerApiKeyRecord = {
      id: crypto.randomUUID(),
      companyId: input.companyId,
      partnerName: input.partnerName.trim(),
      partnerWebsiteUrl: input.partnerWebsiteUrl.trim(),
      partnerEmail: input.partnerEmail?.trim() || null,
      environment: "production",
      keyPrefix: input.keyPrefix,
      keyHash: input.keyHash,
      scopes: input.scopes ?? ["read", "book", "cancel"],
      status: "active",
      lastUsedAt: null,
      requestCount: 0,
      createdByUserId: input.createdByUserId ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.partnerApiKeysById.set(rec.id, rec);
    return rec;
  }

  async findPartnerApiKeyByHash(keyHash: string) {
    for (const k of this.partnerApiKeysById.values()) {
      if (k.keyHash === keyHash) return k;
    }
    return null;
  }

  async updatePartnerApiKeyStatus(
    companyId: string,
    keyId: string,
    status: import("./contracts/workspace.ts").PartnerApiKeyStatus,
  ) {
    const ex = this.partnerApiKeysById.get(keyId);
    if (!ex || ex.companyId !== companyId) return null;
    const updated = { ...ex, status, updatedAt: new Date() };
    this.partnerApiKeysById.set(keyId, updated);
    return updated;
  }

  async recordPartnerApiKeyUsage(keyId: string) {
    const ex = this.partnerApiKeysById.get(keyId);
    if (!ex) return;
    this.partnerApiKeysById.set(keyId, {
      ...ex,
      lastUsedAt: new Date(),
      requestCount: ex.requestCount + 1,
    });
  }

  private platformPayments: import("./contracts/workspace.ts").PlatformCompanyPaymentRecord[] = [];
  private platformInvoices: import("./contracts/workspace.ts").PlatformInvoiceRecord[] = [];
  private companyLimitsById = new Map<string, import("./contracts/workspace.ts").CompanyResourceLimitsRecord>();

  async listPlatformCompanies(_uploadsDir?: string): Promise<
    import("./contracts/workspace.ts").PlatformCompanyOverviewRow[]
  > {
    const rows: import("./contracts/workspace.ts").PlatformCompanyOverviewRow[] = [];
    for (const company of this.companiesById.values()) {
      const owner = this.usersById.get(company.ownerUserId);
      let branchCount = 0;
      for (const b of this.branchesById.values()) {
        if (b.companyId === company.id) branchCount++;
      }
      let vehicleCount = 0;
      for (const v of this.vehiclesById.values()) {
        if (v.companyId === company.id) vehicleCount++;
      }
      let contractCount = 0;
      for (const c of this.contractsById.values()) {
        if (c.companyId === company.id) contractCount++;
      }
      let memberCount = 0;
      for (const m of this.membershipsById.values()) {
        if (m.companyId === company.id && m.status === "active") memberCount++;
      }
      let localPartnerCount = 0;
      for (const c of this.companiesById.values()) {
        if (c.parentCompanyId === company.id) localPartnerCount++;
      }
      const totalPaidAmount = this.platformPayments
        .filter((p) => p.companyId === company.id)
        .reduce((acc, p) => acc + p.amount, 0);
      rows.push({
        company,
        ownerName: owner?.fullName || "",
        ownerEmail: owner?.email || "",
        resolvedParentCompanyId: company.parentCompanyId ?? null,
        branchCount,
        vehicleCount,
        contractCount,
        memberCount,
        localPartnerCount,
        totalPaidAmount,
        storageTotalBytes: 0,
        dbRecordCount: branchCount + vehicleCount + contractCount + memberCount,
        partnerApiRequestsTotal: 0,
        limits: this.companyLimitsById.get(company.id) ?? null,
      });
    }
    return rows.sort((a, b) => b.company.createdAt.getTime() - a.company.createdAt.getTime());
  }

  async getPlatformCompanyDetail(companyId: string, _uploadsDir: string) {
    const all = await this.listPlatformCompanies();
    const overview = all.find((c) => c.company.id === companyId);
    if (!overview) return null;
    const buildM = (row: import("./contracts/workspace.ts").PlatformCompanyOverviewRow) => ({
      branchesTotal: row.branchCount,
      branchesActive: row.branchCount,
      vehiclesTotal: row.vehicleCount,
      vehiclesAvailable: row.vehicleCount,
      vehiclesOnRent: 0,
      vehiclesMaintenance: 0,
      contractsTotal: row.contractCount,
      contractsActive: row.contractCount,
      contractsCompleted: 0,
      reservationsTotal: 0,
      customersTotal: 0,
      driversTotal: 0,
      membersActive: row.memberCount,
      membersInvited: 0,
      partnerKeysTotal: 0,
      partnerKeysActive: 0,
      partnerApiRequestsTotal: 0,
      partnerApiLastUsedAt: null,
      storageDiskBytes: 0,
      storageInlineBytes: 0,
      storageTotalBytes: 0,
      dbRecordCount:
        row.branchCount + row.vehicleCount + row.contractCount + row.memberCount,
    });
    const metrics = buildM(overview);
    const localCompanies = all
      .filter((c) => c.company.parentCompanyId === companyId)
      .map((c) => ({ ...c, metrics: buildM(c) }));
    const parent = overview.company.parentCompanyId
      ? this.companiesById.get(overview.company.parentCompanyId)
      : null;
    const limits = this.companyLimitsById.get(companyId) ?? {
      companyId,
      maxBranches: null,
      maxVehicles: null,
      maxUsers: null,
      maxStorageMb: null,
      maxApiRequestsMonthly: null,
      notes: null,
      updatedAt: new Date(),
    };
    return {
      overview,
      metrics,
      treeMetrics: localCompanies.length > 0 ? metrics : null,
      localCompanies,
      parentCompany: parent ? { id: parent.id, name: parent.name } : null,
      limits,
    };
  }

  async getPlatformServerTelemetry(
    _uploadsDir: string,
  ): Promise<import("./contracts/workspace.ts").PlatformServerTelemetry> {
    const mem = process.memoryUsage();
    return {
      allocationMode: "process_heap",
      cpuCores: 2,
      hostCpuCores: 2,
      cpuModel: "vCPU",
      processCpuPercent: 2.5,
      loadAvg1m: 0.2,
      eventLoopMeanMs: 0.5,
      eventLoopP99Ms: 1.8,
      ramTotalBytes: 2 * 1024 * 1024 * 1024,
      ramUsedBytes: mem.rss,
      processRssBytes: mem.rss,
      heapUsedBytes: mem.heapUsed,
      heapTotalBytes: mem.heapTotal,
      heapLimitBytes: 2 * 1024 * 1024 * 1024,
      externalBytes: (mem.external || 0) + (mem.arrayBuffers || 0),
      hostRamTotalBytes: 8 * 1024 * 1024 * 1024,
      hostRamUsedBytes: 2 * 1024 * 1024 * 1024,
      dbSizeBytes: 0,
      dbActiveConnections: 1,
      dbMaxConnections: 100,
      uploadsDiskBytes: 0,
      totalTenantStorageBytes: 0,
      totalDbRecords: 0,
      uptimeSeconds: Math.floor(process.uptime()),
      history: [],
    };
  }

  async listPlatformUsers(): Promise<
    import("./contracts/workspace.ts").PlatformUserOverviewRow[]
  > {
    const allPayments = await this.listPlatformCompanyPayments();
    const allInvoices = await this.listPlatformInvoices();
    return Array.from(this.usersById.values()).map((u) => {
      const userMemberships = Array.from(this.membershipsById.values()).filter(
        (m) => m.userId === u.id,
      );
      const companies = userMemberships
        .map((m) => {
          const c = this.companiesById.get(m.companyId);
          if (!c) return null;
          const role = this.rolesById.get(m.roleId);
          return {
            companyId: c.id,
            companyName: c.name,
            operatingMode: c.operatingMode,
            billingStatus: c.billingStatus ?? ("trial" as const),
            roleName: role?.nameEn ?? role?.nameAr ?? "Member",
            isOwner: c.ownerUserId === u.id,
            membershipStatus: m.status,
            branchCount: Array.from(this.branchesById.values()).filter((b) => b.companyId === c.id).length,
            vehicleCount: Array.from(this.vehiclesById.values()).filter((v) => v.companyId === c.id).length,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      const companyIds = new Set(companies.map((c) => c.companyId));
      const userPayments = allPayments.filter((p) => companyIds.has(p.companyId));
      const userInvoices = allInvoices.filter((i) => companyIds.has(i.companyId));
      const methodsSet = new Set<import("./contracts/workspace.ts").PlatformPaymentMethod>();
      const totalPaidByCurrency: Record<string, number> = {};
      for (const p of userPayments) {
        methodsSet.add(p.paymentMethod);
        const curr = p.currency.toUpperCase();
        totalPaidByCurrency[curr] = (totalPaidByCurrency[curr] ?? 0) + p.amount;
      }

      return {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        status: u.status,
        emailVerifiedAt: u.emailVerifiedAt,
        isPlatformAdmin: Boolean(u.isPlatformAdmin),
        createdAt: u.createdAt,
        companies,
        paymentMethodsUsed: Array.from(methodsSet),
        totalPaidByCurrency,
        paymentsCount: userPayments.length,
        invoicesCount: userInvoices.length,
      };
    });
  }

  async getPlatformUserDetail(
    userId: string,
  ): Promise<import("./contracts/workspace.ts").PlatformUserDetail | null> {
    const u = this.usersById.get(userId);
    if (!u) return null;
    const all = await this.listPlatformUsers();
    const summary = all.find((x) => x.id === userId);
    const companies = summary?.companies ?? [];
    const companyIds = new Set(companies.map((c) => c.companyId));
    const allPayments = await this.listPlatformCompanyPayments();
    const payments = allPayments.filter((p) => companyIds.has(p.companyId));
    const invoices = this.platformInvoices.filter((i) => companyIds.has(i.companyId));

    const methodMap = new Map<
      import("./contracts/workspace.ts").PlatformPaymentMethod,
      import("./contracts/workspace.ts").PlatformUserPaymentMethodSummary
    >();
    for (const p of payments) {
      const existing = methodMap.get(p.paymentMethod) ?? {
        paymentMethod: p.paymentMethod,
        paymentsCount: 0,
        totalByCurrency: {},
        lastPaidAt: null,
        lastReferenceNo: null,
      };
      existing.paymentsCount += 1;
      const curr = p.currency.toUpperCase();
      existing.totalByCurrency[curr] = (existing.totalByCurrency[curr] ?? 0) + p.amount;
      if (!existing.lastPaidAt || p.paidAt > existing.lastPaidAt) {
        existing.lastPaidAt = p.paidAt;
        existing.lastReferenceNo = p.referenceNo;
      }
      methodMap.set(p.paymentMethod, existing);
    }

    return {
      user: {
        id: u.id,
        fullName: u.fullName,
        email: u.email,
        status: u.status,
        emailVerifiedAt: u.emailVerifiedAt,
        isPlatformAdmin: Boolean(u.isPlatformAdmin),
        hasSignature: Boolean(u.signatureDataUrl),
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      },
      activeSessionsCount: 0,
      companies,
      paymentMethodsSummary: Array.from(methodMap.values()),
      payments,
      invoices,
    };
  }

  async listPlatformInvoices(companyId?: string) {
    return companyId
      ? this.platformInvoices.filter((i) => i.companyId === companyId)
      : [...this.platformInvoices];
  }

  async createPlatformInvoice(input: {
    id: string;
    companyId: string;
    amount: number;
    currency: string;
    periodMonths: number;
    dueDate: string;
    notes?: string | null;
    createdByUserId?: string | null;
  }) {
    const comp = this.companiesById.get(input.companyId);
    if (!comp) return null;
    const inv: import("./contracts/workspace.ts").PlatformInvoiceRecord = {
      id: input.id,
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(this.platformInvoices.length + 1).padStart(4, "0")}`,
      companyId: input.companyId,
      companyName: comp.name,
      amount: input.amount,
      currency: input.currency,
      periodMonths: input.periodMonths,
      status: "pending",
      dueDate: input.dueDate,
      paidAt: null,
      paymentId: null,
      notes: input.notes ?? null,
      createdByUserId: input.createdByUserId ?? null,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.platformInvoices.unshift(inv);
    return inv;
  }

  async markPlatformInvoicePaid(input: {
    invoiceId: string;
    paymentMethod: import("./contracts/workspace.ts").PlatformPaymentMethod;
    referenceNo?: string | null;
    notes?: string | null;
    recordedByUserId?: string | null;
  }) {
    const idx = this.platformInvoices.findIndex((i) => i.id === input.invoiceId);
    if (idx === -1) return null;
    const inv = this.platformInvoices[idx]!;
    const payRes = await this.recordPlatformCompanyPayment({
      id: `pay-${Date.now()}`,
      companyId: inv.companyId,
      amount: inv.amount,
      currency: inv.currency,
      paymentMethod: input.paymentMethod,
      referenceNo: input.referenceNo ?? null,
      periodMonths: inv.periodMonths,
      paidAt: new Date(),
      notes: input.notes ?? inv.notes,
      recordedByUserId: input.recordedByUserId ?? null,
    });
    if (!payRes) return null;
    const updated: import("./contracts/workspace.ts").PlatformInvoiceRecord = {
      ...inv,
      status: "paid",
      paidAt: new Date(),
      paymentId: payRes.payment.id,
      updatedAt: new Date(),
    };
    this.platformInvoices[idx] = updated;
    return { invoice: updated, payment: payRes.payment };
  }

  async updatePlatformInvoiceStatus(
    invoiceId: string,
    status: import("./contracts/workspace.ts").PlatformInvoiceStatus,
  ) {
    const idx = this.platformInvoices.findIndex((i) => i.id === invoiceId);
    if (idx === -1) return null;
    const updated = { ...this.platformInvoices[idx]!, status, updatedAt: new Date() };
    this.platformInvoices[idx] = updated;
    return updated;
  }

  async upsertCompanyResourceLimits(
    companyId: string,
    limits: {
      maxBranches?: number | null;
      maxVehicles?: number | null;
      maxUsers?: number | null;
      maxStorageMb?: number | null;
      maxApiRequestsMonthly?: number | null;
      notes?: string | null;
    },
  ) {
    if (!this.companiesById.has(companyId)) return null;
    const rec: import("./contracts/workspace.ts").CompanyResourceLimitsRecord = {
      companyId,
      maxBranches: limits.maxBranches ?? null,
      maxVehicles: limits.maxVehicles ?? null,
      maxUsers: limits.maxUsers ?? null,
      maxStorageMb: limits.maxStorageMb ?? null,
      maxApiRequestsMonthly: limits.maxApiRequestsMonthly ?? null,
      notes: limits.notes ?? null,
      updatedAt: new Date(),
    };
    this.companyLimitsById.set(companyId, rec);
    return rec;
  }

  async updateCompanyBillingStatus(
    companyId: string,
    patch: {
      billingStatus?: import("./contracts/workspace.ts").CompanyBillingStatus;
      trialEndsAt?: Date | null;
      paidUntil?: Date | null;
      billingNotes?: string | null;
    },
  ) {
    const ex = this.companiesById.get(companyId);
    if (!ex) return null;
    const updated = {
      ...ex,
      billingStatus: patch.billingStatus ?? ex.billingStatus ?? "trial",
      trialEndsAt: patch.trialEndsAt !== undefined ? patch.trialEndsAt : (ex.trialEndsAt ?? null),
      paidUntil: patch.paidUntil !== undefined ? patch.paidUntil : (ex.paidUntil ?? null),
      billingNotes: patch.billingNotes !== undefined ? patch.billingNotes : (ex.billingNotes ?? null),
      updatedAt: new Date(),
    };
    this.companiesById.set(companyId, updated);
    return updated;
  }

  async recordPlatformCompanyPayment(
    input: import("./contracts/workspace.ts").RecordPlatformPaymentInput,
  ) {
    const ex = this.companiesById.get(input.companyId);
    if (!ex) return null;
    const payment: import("./contracts/workspace.ts").PlatformCompanyPaymentRecord = {
      id: input.id,
      companyId: input.companyId,
      companyName: ex.name,
      amount: input.amount,
      currency: input.currency,
      paymentMethod: input.paymentMethod,
      referenceNo: input.referenceNo ?? null,
      periodMonths: input.periodMonths,
      paidAt: input.paidAt,
      notes: input.notes ?? null,
      recordedByUserId: input.recordedByUserId ?? null,
      createdAt: new Date(),
    };
    this.platformPayments.unshift(payment);

    const baseDate =
      ex.paidUntil && ex.paidUntil.getTime() > input.paidAt.getTime()
        ? new Date(ex.paidUntil)
        : new Date(input.paidAt);
    baseDate.setMonth(baseDate.getMonth() + Math.max(1, input.periodMonths));

    const updated = {
      ...ex,
      billingStatus: "paid" as const,
      paidUntil: baseDate,
      lastPaidAmount: input.amount,
      lastPaidCurrency: input.currency,
      lastPaidAt: input.paidAt,
      updatedAt: new Date(),
    };
    this.companiesById.set(input.companyId, updated);
    return { company: updated, payment };
  }

  async listPlatformCompanyPayments(companyId?: string) {
    return companyId
      ? this.platformPayments.filter((p) => p.companyId === companyId)
      : [...this.platformPayments];
  }

  private companyWebsitesByCompanyId = new Map<string, import("./contracts/storefront.ts").CompanyWebsiteRecord>();
  private storefrontCustomersById = new Map<string, import("./contracts/storefront.ts").StorefrontCustomerRecord>();
  private storefrontSessionsByHash = new Map<string, import("./contracts/storefront.ts").StorefrontCustomerSessionRecord>();
  private storefrontExtrasById = new Map<string, import("./contracts/storefront.ts").StorefrontExtraRecord>();

  async getCompanyWebsite(companyId: string) {
    return this.companyWebsitesByCompanyId.get(companyId) ?? null;
  }

  async upsertCompanyWebsite(companyId: string, input: import("./contracts/storefront.ts").UpsertCompanyWebsiteInput) {
    const existing = this.companyWebsitesByCompanyId.get(companyId);
    const now = new Date();
    const record: import("./contracts/storefront.ts").CompanyWebsiteRecord = {
      id: existing?.id ?? crypto.randomUUID(),
      companyId,
      siteSlug: input.siteSlug.trim().toLowerCase(),
      customDomain: input.customDomain?.trim().toLowerCase() || null,
      isEnabled: input.isEnabled,
      heroTitleAr: input.heroTitleAr?.trim() || null,
      heroTitleEn: input.heroTitleEn?.trim() || null,
      heroSubtitleAr: input.heroSubtitleAr?.trim() || null,
      heroSubtitleEn: input.heroSubtitleEn?.trim() || null,
      heroBackgroundUrl: input.heroBackgroundUrl?.trim() || null,
      whatsappPhone: input.whatsappPhone?.trim() || null,
      supportEmail: input.supportEmail?.trim().toLowerCase() || null,
      bookingNotificationEmail:
        input.bookingNotificationEmail === undefined
          ? existing?.bookingNotificationEmail ?? null
          : input.bookingNotificationEmail?.trim().toLowerCase() || null,
      whatsappNotificationsEnabled: input.whatsappNotificationsEnabled ?? existing?.whatsappNotificationsEnabled ?? true,
      profitMarginType: input.profitMarginType ?? existing?.profitMarginType ?? "none",
      profitMarginValue:
        input.profitMarginValue !== undefined ? Math.max(0, Number(input.profitMarginValue)) : existing?.profitMarginValue ?? 0,
      applyProfitToOwnFleet: input.applyProfitToOwnFleet ?? existing?.applyProfitToOwnFleet ?? true,
      applyProfitToLocalPartners: input.applyProfitToLocalPartners ?? existing?.applyProfitToLocalPartners ?? true,
      socialInstagram: input.socialInstagram?.trim() || null,
      socialFacebook: input.socialFacebook?.trim() || null,
      socialX: input.socialX?.trim() || null,
      defaultLocale: input.defaultLocale,
      includeLocalPartners: input.includeLocalPartners,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    };
    this.companyWebsitesByCompanyId.set(companyId, record);
    return record;
  }

  async findEnabledWebsiteBySlug(slug: string) {
    const n = slug.trim().toLowerCase();
    for (const w of this.companyWebsitesByCompanyId.values()) {
      if (w.isEnabled && w.siteSlug.toLowerCase() === n) return w;
    }
    return null;
  }

  async findEnabledWebsiteByDomain(domain: string) {
    const n = domain.trim().toLowerCase();
    for (const w of this.companyWebsitesByCompanyId.values()) {
      if (w.isEnabled && w.customDomain?.toLowerCase() === n) return w;
    }
    return null;
  }

  async findStorefrontCustomerByEmail(websiteId: string, email: string) {
    const n = email.trim().toLowerCase();
    for (const c of this.storefrontCustomersById.values()) {
      if (c.websiteId === websiteId && c.email.toLowerCase() === n) return c;
    }
    return null;
  }

  async findStorefrontCustomerById(websiteId: string, customerId: string) {
    const c = this.storefrontCustomersById.get(customerId);
    return c && c.websiteId === websiteId ? c : null;
  }

  async createStorefrontCustomer(input: {
    websiteId: string;
    fullName: string;
    email: string;
    phone?: string | null;
    passwordHash: string;
  }) {
    const now = new Date();
    const record: import("./contracts/storefront.ts").StorefrontCustomerRecord = {
      id: crypto.randomUUID(),
      websiteId: input.websiteId,
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      phone: input.phone?.trim() || null,
      passwordHash: input.passwordHash,
      status: "active",
      createdAt: now,
      updatedAt: now,
    };
    this.storefrontCustomersById.set(record.id, record);
    return record;
  }

  async createStorefrontCustomerSession(input: {
    customerId: string;
    websiteId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    const record: import("./contracts/storefront.ts").StorefrontCustomerSessionRecord = {
      id: crypto.randomUUID(),
      customerId: input.customerId,
      websiteId: input.websiteId,
      tokenHash: input.tokenHash,
      expiresAt: input.expiresAt,
      revokedAt: null,
      createdAt: new Date(),
    };
    this.storefrontSessionsByHash.set(input.tokenHash, record);
    return record;
  }

  async findActiveStorefrontCustomerSessionByTokenHash(tokenHash: string, now: Date) {
    const s = this.storefrontSessionsByHash.get(tokenHash);
    return s && !s.revokedAt && s.expiresAt > now ? s : null;
  }

  async revokeStorefrontCustomerSessionByTokenHash(tokenHash: string, revokedAt: Date) {
    const s = this.storefrontSessionsByHash.get(tokenHash);
    if (s) s.revokedAt = revokedAt;
  }

  async listStorefrontExtras(websiteId: string, options?: { activeOnly?: boolean }) {
    const list: import("./contracts/storefront.ts").StorefrontExtraRecord[] = [];
    for (const extra of this.storefrontExtrasById.values()) {
      if (extra.websiteId !== websiteId) continue;
      if (options?.activeOnly && !extra.isActive) continue;
      list.push(extra);
    }
    return list.sort((a, b) => a.sortOrder - b.sortOrder || a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createStorefrontExtra(input: import("./contracts/storefront.ts").CreateStorefrontExtraInput) {
    const now = new Date();
    const record: import("./contracts/storefront.ts").StorefrontExtraRecord = {
      id: crypto.randomUUID(),
      websiteId: input.websiteId,
      companyId: input.companyId,
      nameAr: input.nameAr.trim(),
      nameEn: input.nameEn.trim(),
      descriptionAr: input.descriptionAr?.trim() || null,
      descriptionEn: input.descriptionEn?.trim() || null,
      pricingType: input.pricingType,
      price: Math.max(0, Number(input.price)),
      maxQuantity: Math.min(20, Math.max(1, Number(input.maxQuantity ?? 1))),
      isActive: input.isActive ?? true,
      sortOrder: Number(input.sortOrder ?? 0),
      createdAt: now,
      updatedAt: now,
    };
    this.storefrontExtrasById.set(record.id, record);
    return record;
  }

  async updateStorefrontExtra(
    websiteId: string,
    extraId: string,
    input: import("./contracts/storefront.ts").UpdateStorefrontExtraInput,
  ) {
    const existing = this.storefrontExtrasById.get(extraId);
    if (!existing || existing.websiteId !== websiteId) return null;
    const updated: import("./contracts/storefront.ts").StorefrontExtraRecord = {
      ...existing,
      nameAr: input.nameAr !== undefined ? input.nameAr.trim() : existing.nameAr,
      nameEn: input.nameEn !== undefined ? input.nameEn.trim() : existing.nameEn,
      descriptionAr: input.descriptionAr !== undefined ? input.descriptionAr?.trim() || null : existing.descriptionAr,
      descriptionEn: input.descriptionEn !== undefined ? input.descriptionEn?.trim() || null : existing.descriptionEn,
      pricingType: input.pricingType ?? existing.pricingType,
      price: input.price !== undefined ? Math.max(0, Number(input.price)) : existing.price,
      maxQuantity: input.maxQuantity !== undefined ? Math.min(20, Math.max(1, Number(input.maxQuantity))) : existing.maxQuantity,
      isActive: input.isActive ?? existing.isActive,
      sortOrder: input.sortOrder ?? existing.sortOrder,
      updatedAt: new Date(),
    };
    this.storefrontExtrasById.set(extraId, updated);
    return updated;
  }

  async deleteStorefrontExtra(websiteId: string, extraId: string) {
    const existing = this.storefrontExtrasById.get(extraId);
    return existing && existing.websiteId === websiteId ? this.storefrontExtrasById.delete(extraId) : false;
  }
}
