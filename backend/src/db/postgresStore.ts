import { mapCompanyRoleRow, mapCompanyMembershipRow, mapEmployeeInvitationRow, mapNetworkLinkRow, mapPermittedBranchRow, mapNetworkInvitationRow, mapVehicleVariantRow, mapVendorRow, mapPurchaseOrderRow, mapPurchaseOrderItemRow, mapFleetVehicleRow, mapVehiclePhotoRow, mapRentalInclusionRow, mapUserRow, mapSessionRow, mapActionTokenRow, mapCompanyRow, mapBranchRow, type DbUserRow, type DbSessionRow, type DbActionTokenRow, type DbCompanyRow, type DbBranchRow, type DbCompanyRoleRow, type DbCompanyMembershipRow, type DbEmployeeInvitationRow, type DbNetworkLinkRow, type DbPermittedBranchRow, type DbNetworkInvitationRow, type DbVehicleVariantRow, type DbVendorRow, type DbPurchaseOrderRow, type DbPurchaseOrderItemRow, type DbFleetVehicleRow, type DbVehiclePhotoRow, type DbRentalInclusionRow } from "./postgres/rowMappers.ts";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import pg from "pg";
import { serverTelemetryMonitor } from "../modules/platformAdmin/serverTelemetryMonitor.ts";
import type { ContractVoucherRecord, ContractVoucherType, ReservationRecord, ReservationSource, ReservationStatus, VoucherPaymentMethod } from "./contracts/rentals.ts";
import type { ActionTokenRecord, ActionTokenType, AuditLogInput, AuditLogRecord, AuthDataStore, BranchRecord, CompanyMembershipRecord, CompanyNetworkInvitationRecord, CompanyNetworkLinkRecord, CompanyOperatingMode, CompanyRecord, CompanyRoleRecord, CreateBranchInput, CreateCompanyInput, CreateCompanyMembershipInput, CreateCompanyRoleInput, CreateEmployeeInvitationInput, CreateFleetPriceListInput, CreateFleetVehicleInput, CreateNetworkInvitationInput, CreateNetworkLinkInput, CreatePurchaseOrderInput, CreateRentalInclusionInput, CreateVehicleBodyStyleInput, CreateVehicleColorInput, CreateVehiclePhotoInput, CreateVehicleVariantInput, CreateVendorInput, CustomerRecord, DriverRecord, EmployeeInvitationRecord, FleetPriceListRecord, FleetVehicleFilterOptions, FleetVehicleRecord, FleetVehicleStatus, NetworkInvitationStatus, NetworkLinkStatus, NetworkPermittedBranchRecord, PartnerApiKeyRecord, PartnerApiKeyStatus, PurchaseOrderItemRecord, PurchaseOrderRecord, PurchaseOrderStatus, ReceiveVehicleFromPoInput, RentalContractRecord, RentalContractStatus, RentalInclusionRecord, SessionRecord, UpdateBranchInput, UpdateCompanyInput, UpdateCompanyMembershipInput, UpdateCompanyRoleInput, UpdateFleetPriceListInput, UpdateFleetVehicleInput, UpdateRentalInclusionInput, UpdateVehicleVariantInput, UpdateVendorInput, UserRecord, UserStatus, VehicleBodyStyleRecord, VehicleCategory, VehicleColorRecord, VehicleMovementRecord, VehiclePhotoRecord, VehicleVariantRecord, VendorCategory, VendorRecord } from "./store.ts";













































































export class PostgresAuthDataStore implements AuthDataStore {
  private readonly pool: pg.Pool;

  constructor(pool: pg.Pool) {
    this.pool = pool;
  }

  async findUserByEmail(email: string): Promise<UserRecord | null> {
    const normalized = email.trim().toLowerCase();
    const res = await this.pool.query<DbUserRow>(
      `SELECT id, full_name, email, password_hash, email_verified_at, status, signature_data_url, is_platform_admin, created_at, updated_at
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [normalized],
    );
    const row = res.rows[0];
    return row ? mapUserRow(row) : null;
  }

  async findUserById(userId: string): Promise<UserRecord | null> {
    const res = await this.pool.query<DbUserRow>(
      `SELECT id, full_name, email, password_hash, email_verified_at, status, signature_data_url, is_platform_admin, created_at, updated_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId],
    );
    const row = res.rows[0];
    return row ? mapUserRow(row) : null;
  }

  async createUser(input: {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
  }): Promise<UserRecord> {
    const normalizedEmail = input.email.trim().toLowerCase();
    const res = await this.pool.query<DbUserRow>(
      `INSERT INTO users (id, full_name, email, password_hash, status)
       VALUES ($1, $2, $3, $4, 'active')
       RETURNING id, full_name, email, password_hash, email_verified_at, status, created_at, updated_at`,
      [input.id, input.fullName.trim(), normalizedEmail, input.passwordHash],
    );
    return mapUserRow(res.rows[0]);
  }

  async markUserEmailVerified(userId: string, verifiedAt: Date): Promise<void> {
    await this.pool.query(
      `UPDATE users
       SET email_verified_at = COALESCE(email_verified_at, $2),
           updated_at = $2
       WHERE id = $1`,
      [userId, verifiedAt],
    );
  }

  async updateUserPassword(
    userId: string,
    newPasswordHash: string,
    updatedAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE users
       SET password_hash = $2,
           updated_at = $3
       WHERE id = $1`,
      [userId, newPasswordHash, updatedAt],
    );
  }

  async updateUserStatus(userId: string, status: UserStatus): Promise<void> {
    await this.pool.query(
      `UPDATE users
       SET status = $2,
           updated_at = NOW()
       WHERE id = $1`,
      [userId, status],
    );
  }

  async updateUserSignature(
    userId: string,
    signatureDataUrl: string | null,
  ): Promise<UserRecord | null> {
    const res = await this.pool.query<DbUserRow>(
      `UPDATE users
       SET signature_data_url = $2,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [userId, signatureDataUrl],
    );
    const row = res.rows[0];
    return row ? mapUserRow(row) : null;
  }

  async createSession(input: {
    id: string;
    userId: string;
    tokenHash: string;
    ipAddress: string | null;
    userAgent: string | null;
    expiresAt: Date;
  }): Promise<SessionRecord> {
    const res = await this.pool.query<DbSessionRow>(
      `INSERT INTO user_sessions (id, user_id, token_hash, ip_address, user_agent, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, user_id, token_hash, ip_address, user_agent, expires_at, revoked_at, created_at`,
      [
        input.id,
        input.userId,
        input.tokenHash,
        input.ipAddress,
        input.userAgent,
        input.expiresAt,
      ],
    );
    return mapSessionRow(res.rows[0]);
  }

  async findActiveSessionByTokenHash(
    tokenHash: string,
    now: Date,
  ): Promise<SessionRecord | null> {
    const res = await this.pool.query<DbSessionRow>(
      `SELECT id, user_id, token_hash, ip_address, user_agent, expires_at, revoked_at, created_at
       FROM user_sessions
       WHERE token_hash = $1
         AND revoked_at IS NULL
         AND expires_at > $2
       LIMIT 1`,
      [tokenHash, now],
    );
    const row = res.rows[0];
    return row ? mapSessionRow(row) : null;
  }

  async revokeSessionByTokenHash(
    tokenHash: string,
    revokedAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE user_sessions
       SET revoked_at = COALESCE(revoked_at, $2)
       WHERE token_hash = $1`,
      [tokenHash, revokedAt],
    );
  }

  async revokeAllUserSessions(userId: string, revokedAt: Date): Promise<void> {
    await this.pool.query(
      `UPDATE user_sessions
       SET revoked_at = COALESCE(revoked_at, $2)
       WHERE user_id = $1 AND revoked_at IS NULL`,
      [userId, revokedAt],
    );
  }

  async createActionToken(input: {
    id: string;
    userId: string;
    tokenType: ActionTokenType;
    tokenHash: string;
    expiresAt: Date;
  }): Promise<ActionTokenRecord> {
    const res = await this.pool.query<DbActionTokenRow>(
      `INSERT INTO auth_action_tokens (id, user_id, token_type, token_hash, expires_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, user_id, token_type, token_hash, expires_at, consumed_at, created_at`,
      [
        input.id,
        input.userId,
        input.tokenType,
        input.tokenHash,
        input.expiresAt,
      ],
    );
    return mapActionTokenRow(res.rows[0]);
  }

  async invalidateUnusedActionTokens(
    userId: string,
    tokenType: ActionTokenType,
    consumedAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE auth_action_tokens
       SET consumed_at = $3
       WHERE user_id = $1
         AND token_type = $2
         AND consumed_at IS NULL`,
      [userId, tokenType, consumedAt],
    );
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
    const existingRes = await this.pool.query<DbActionTokenRow>(
      `SELECT id, user_id, token_type, token_hash, expires_at, consumed_at, created_at
       FROM auth_action_tokens
       WHERE token_hash = $1 AND token_type = $2
       LIMIT 1`,
      [tokenHash, tokenType],
    );

    const existing = existingRes.rows[0];
    if (!existing || existing.consumed_at !== null) {
      return { status: "invalid" };
    }

    if (new Date(existing.expires_at).getTime() <= now.getTime()) {
      return { status: "expired" };
    }

    const updatedRes = await this.pool.query<DbActionTokenRow>(
      `UPDATE auth_action_tokens
       SET consumed_at = $2
       WHERE id = $1 AND consumed_at IS NULL
       RETURNING id, user_id, token_type, token_hash, expires_at, consumed_at, created_at`,
      [existing.id, now],
    );

    const updated = updatedRes.rows[0];
    if (!updated) {
      return { status: "invalid" };
    }

    return {
      status: "consumed",
      token: mapActionTokenRow(updated),
    };
  }

  async findCompanyByOwnerUserId(
    userId: string,
  ): Promise<CompanyRecord | null> {
    const res = await this.pool.query<DbCompanyRow>(
      `SELECT * FROM companies WHERE owner_user_id = $1 LIMIT 1`,
      [userId],
    );
    const row = res.rows[0];
    return row ? mapCompanyRow(row) : null;
  }

  async findCompanyById(companyId: string): Promise<CompanyRecord | null> {
    const res = await this.pool.query<DbCompanyRow>(
      `SELECT * FROM companies WHERE id = $1 LIMIT 1`,
      [companyId],
    );
    const row = res.rows[0];
    return row ? mapCompanyRow(row) : null;
  }

  async createCompany(input: CreateCompanyInput): Promise<CompanyRecord> {
    const res = await this.pool.query<DbCompanyRow>(
      `INSERT INTO companies (
        id, owner_user_id, name, legal_name, logo_url, brand_color,
        phone, email, country_code, city, address, postal_code,
        base_currency, timezone, business_reg_number, tax_reg_number,
        operating_mode, parent_company_id
      ) VALUES (
        $1, $2, $3, $4, $5, $6,
        $7, $8, $9, $10, $11, $12,
        $13, $14, $15, $16,
        $17, $18
      ) RETURNING *`,
      [
        input.id,
        input.ownerUserId,
        input.name.trim(),
        input.legalName.trim(),
        input.logoUrl?.trim() || null,
        input.brandColor.trim(),
        input.phone.trim(),
        input.email.trim().toLowerCase(),
        input.countryCode.trim().toUpperCase(),
        input.city.trim(),
        input.address.trim(),
        input.postalCode.trim(),
        input.baseCurrency.trim().toUpperCase(),
        input.timezone.trim(),
        input.businessRegNumber.trim(),
        input.taxRegNumber.trim(),
        input.operatingMode,
        input.parentCompanyId ?? null,
      ],
    );
    return mapCompanyRow(res.rows[0]);
  }

  async updateCompany(
    companyId: string,
    input: UpdateCompanyInput,
  ): Promise<CompanyRecord | null> {
    const res = await this.pool.query<DbCompanyRow>(
      `UPDATE companies SET
        name = $2,
        legal_name = $3,
        logo_url = $4,
        brand_color = $5,
        phone = $6,
        email = $7,
        country_code = $8,
        city = $9,
        address = $10,
        postal_code = $11,
        base_currency = $12,
        timezone = $13,
        business_reg_number = $14,
        tax_reg_number = $15,
        operating_mode = $16,
        contract_terms_ar = $17,
        contract_terms_en = $18,
        contract_language = COALESCE($19, contract_language),
        updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
      [
        companyId,
        input.name.trim(),
        input.legalName.trim(),
        input.logoUrl?.trim() || null,
        input.brandColor.trim(),
        input.phone.trim(),
        input.email.trim().toLowerCase(),
        input.countryCode.trim().toUpperCase(),
        input.city.trim(),
        input.address.trim(),
        input.postalCode.trim(),
        input.baseCurrency.trim().toUpperCase(),
        input.timezone.trim(),
        input.businessRegNumber.trim(),
        input.taxRegNumber.trim(),
        input.operatingMode,
        input.contractTermsAr?.trim() || null,
        input.contractTermsEn?.trim() || null,
        input.contractLanguage ?? null,
      ],
    );
    const row = res.rows[0];
    return row ? mapCompanyRow(row) : null;
  }

  async updateCompanyOperatingMode(
    companyId: string,
    operatingMode: CompanyOperatingMode,
    parentCompanyId?: string | null,
  ): Promise<CompanyRecord | null> {
    const res = await this.pool.query<DbCompanyRow>(
      `UPDATE companies SET
        operating_mode = $2,
        parent_company_id = $3,
        updated_at = NOW()
      WHERE id = $1
      RETURNING *`,
      [companyId, operatingMode, parentCompanyId ?? null],
    );
    const row = res.rows[0];
    return row ? mapCompanyRow(row) : null;
  }

  async listBranchesByCompanyId(companyId: string): Promise<BranchRecord[]> {
    const res = await this.pool.query<DbBranchRow>(
      `SELECT * FROM branches WHERE company_id = $1 ORDER BY created_at ASC`,
      [companyId],
    );
    return res.rows.map(mapBranchRow);
  }

  async findBranchById(branchId: string): Promise<BranchRecord | null> {
    const res = await this.pool.query<DbBranchRow>(
      `SELECT * FROM branches WHERE id = $1 LIMIT 1`,
      [branchId],
    );
    const row = res.rows[0];
    return row ? mapBranchRow(row) : null;
  }

  async createBranch(input: CreateBranchInput): Promise<BranchRecord> {
    const res = await this.pool.query<DbBranchRow>(
      `INSERT INTO branches (
        id, company_id, name, code, country_code, city, address,
        phone, email, currency_code, timezone, working_days, working_hours
      ) VALUES (
        $1, $2, $3, $4, $5, $6, $7,
        $8, $9, $10, $11, $12, $13
      ) RETURNING *`,
      [
        input.id,
        input.companyId,
        input.name.trim(),
        input.code.trim().toUpperCase(),
        input.countryCode.trim().toUpperCase(),
        input.city.trim(),
        input.address.trim(),
        input.phone.trim(),
        input.email.trim().toLowerCase(),
        input.currencyCode.trim().toUpperCase(),
        input.timezone.trim(),
        input.workingDays.trim(),
        input.workingHours.trim(),
      ],
    );
    return mapBranchRow(res.rows[0]);
  }

  async updateBranch(
    branchId: string,
    companyId: string,
    input: UpdateBranchInput,
  ): Promise<BranchRecord | null> {
    const res = await this.pool.query<DbBranchRow>(
      `UPDATE branches SET
        name = $3,
        code = $4,
        country_code = $5,
        city = $6,
        address = $7,
        phone = $8,
        email = $9,
        currency_code = $10,
        timezone = $11,
        working_days = $12,
        working_hours = $13,
        is_active = $14,
        updated_at = NOW()
      WHERE id = $1 AND company_id = $2
      RETURNING *`,
      [
        branchId,
        companyId,
        input.name.trim(),
        input.code.trim().toUpperCase(),
        input.countryCode.trim().toUpperCase(),
        input.city.trim(),
        input.address.trim(),
        input.phone.trim(),
        input.email.trim().toLowerCase(),
        input.currencyCode.trim().toUpperCase(),
        input.timezone.trim(),
        input.workingDays.trim(),
        input.workingHours.trim(),
        input.isActive,
      ],
    );
    const row = res.rows[0];
    if (row) {
      // Bug 15: keep all branches in the same country on a single unified currency
      await this.pool.query(
        `UPDATE branches
         SET currency_code = $1,
             updated_at = NOW()
         WHERE company_id = $2 AND UPPER(country_code) = $3 AND id <> $4`,
        [
          input.currencyCode.trim().toUpperCase(),
          companyId,
          input.countryCode.trim().toUpperCase(),
          branchId,
        ],
      );
    }
    return row ? mapBranchRow(row) : null;
  }

  // Phase 3: Team Roles, Memberships, Branch Scopes & Invitations
  async listCompanyRoles(companyId: string): Promise<CompanyRoleRecord[]> {
    const res = await this.pool.query<DbCompanyRoleRow>(
      `SELECT * FROM company_roles WHERE company_id = $1 ORDER BY created_at ASC`,
      [companyId],
    );
    return res.rows.map(mapCompanyRoleRow);
  }

  async findCompanyRoleById(roleId: string): Promise<CompanyRoleRecord | null> {
    const res = await this.pool.query<DbCompanyRoleRow>(
      `SELECT * FROM company_roles WHERE id = $1 LIMIT 1`,
      [roleId],
    );
    const row = res.rows[0];
    return row ? mapCompanyRoleRow(row) : null;
  }

  async findCompanyRoleByCode(
    companyId: string,
    code: string,
  ): Promise<CompanyRoleRecord | null> {
    const res = await this.pool.query<DbCompanyRoleRow>(
      `SELECT * FROM company_roles WHERE company_id = $1 AND LOWER(code) = LOWER($2) LIMIT 1`,
      [companyId, code.trim()],
    );
    const row = res.rows[0];
    return row ? mapCompanyRoleRow(row) : null;
  }

  async createCompanyRole(
    input: CreateCompanyRoleInput,
  ): Promise<CompanyRoleRecord> {
    const res = await this.pool.query<DbCompanyRoleRow>(
      `INSERT INTO company_roles (
        id, company_id, code, name_en, name_ar, description_en, description_ar,
        scope_type, permissions, is_system
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::jsonb, $10)
      RETURNING *`,
      [
        input.id,
        input.companyId,
        input.code.trim().toLowerCase(),
        input.nameEn.trim(),
        input.nameAr.trim(),
        input.descriptionEn.trim(),
        input.descriptionAr.trim(),
        input.scopeType,
        JSON.stringify(input.permissions ?? {}),
        input.isSystem,
      ],
    );
    return mapCompanyRoleRow(res.rows[0]);
  }

  async updateCompanyRole(
    roleId: string,
    companyId: string,
    input: UpdateCompanyRoleInput,
  ): Promise<CompanyRoleRecord | null> {
    const res = await this.pool.query<DbCompanyRoleRow>(
      `UPDATE company_roles SET
        name_en = COALESCE($3, name_en),
        name_ar = COALESCE($4, name_ar),
        description_en = COALESCE($5, description_en),
        description_ar = COALESCE($6, description_ar),
        scope_type = $7,
        permissions = $8::jsonb,
        updated_at = NOW()
      WHERE id = $1 AND company_id = $2
      RETURNING *`,
      [
        roleId,
        companyId,
        input.nameEn?.trim() ?? null,
        input.nameAr?.trim() ?? null,
        input.descriptionEn?.trim() ?? null,
        input.descriptionAr?.trim() ?? null,
        input.scopeType,
        JSON.stringify(input.permissions ?? {}),
      ],
    );
    const row = res.rows[0];
    return row ? mapCompanyRoleRow(row) : null;
  }

  async deleteCompanyRole(roleId: string, companyId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM company_roles WHERE id = $1 AND company_id = $2 AND is_system = false`,
      [roleId, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async findMembershipByUserId(
    userId: string,
  ): Promise<CompanyMembershipRecord | null> {
    const res = await this.pool.query<DbCompanyMembershipRow>(
      `SELECT m.*,
        COALESCE(
          (SELECT array_agg(s.branch_id ORDER BY s.created_at ASC)
           FROM member_branch_scopes s
           WHERE s.membership_id = m.id),
          ARRAY[]::uuid[]
        ) AS branch_ids
       FROM company_memberships m
       WHERE m.user_id = $1
       LIMIT 1`,
      [userId],
    );
    const row = res.rows[0];
    return row ? mapCompanyMembershipRow(row) : null;
  }

  async findMembershipById(
    membershipId: string,
  ): Promise<CompanyMembershipRecord | null> {
    const res = await this.pool.query<DbCompanyMembershipRow>(
      `SELECT m.*,
        COALESCE(
          (SELECT array_agg(s.branch_id ORDER BY s.created_at ASC)
           FROM member_branch_scopes s
           WHERE s.membership_id = m.id),
          ARRAY[]::uuid[]
        ) AS branch_ids
       FROM company_memberships m
       WHERE m.id = $1
       LIMIT 1`,
      [membershipId],
    );
    const row = res.rows[0];
    return row ? mapCompanyMembershipRow(row) : null;
  }

  async listCompanyMemberships(
    companyId: string,
  ): Promise<CompanyMembershipRecord[]> {
    const res = await this.pool.query<DbCompanyMembershipRow>(
      `SELECT m.*,
        COALESCE(
          (SELECT array_agg(s.branch_id ORDER BY s.created_at ASC)
           FROM member_branch_scopes s
           WHERE s.membership_id = m.id),
          ARRAY[]::uuid[]
        ) AS branch_ids
       FROM company_memberships m
       WHERE m.company_id = $1
       ORDER BY m.created_at ASC`,
      [companyId],
    );
    return res.rows.map(mapCompanyMembershipRow);
  }

  async createCompanyMembership(
    input: CreateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query<DbCompanyMembershipRow>(
        `INSERT INTO company_memberships (id, user_id, company_id, role_id, phone, status)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          input.id,
          input.userId,
          input.companyId,
          input.roleId,
          input.phone.trim(),
          input.status ?? "active",
        ],
      );

      const uniqueBranches = Array.from(new Set(input.branchIds));
      for (const branchId of uniqueBranches) {
        await client.query(
          `INSERT INTO member_branch_scopes (membership_id, branch_id)
           VALUES ($1, $2)
           ON CONFLICT (membership_id, branch_id) DO NOTHING`,
          [input.id, branchId],
        );
      }

      await client.query("COMMIT");
      return mapCompanyMembershipRow({
        ...res.rows[0],
        branch_ids: uniqueBranches,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async updateCompanyMembership(
    membershipId: string,
    companyId: string,
    input: UpdateCompanyMembershipInput,
  ): Promise<CompanyMembershipRecord | null> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const res = await client.query<DbCompanyMembershipRow>(
        `UPDATE company_memberships SET
          role_id = $3,
          phone = $4,
          status = $5,
          updated_at = NOW()
         WHERE id = $1 AND company_id = $2
         RETURNING *`,
        [
          membershipId,
          companyId,
          input.roleId,
          input.phone.trim(),
          input.status,
        ],
      );
      const row = res.rows[0];
      if (!row) {
        await client.query("ROLLBACK");
        return null;
      }

      await client.query(
        `DELETE FROM member_branch_scopes WHERE membership_id = $1`,
        [membershipId],
      );

      const uniqueBranches = Array.from(new Set(input.branchIds));
      for (const branchId of uniqueBranches) {
        await client.query(
          `INSERT INTO member_branch_scopes (membership_id, branch_id)
           VALUES ($1, $2)
           ON CONFLICT (membership_id, branch_id) DO NOTHING`,
          [membershipId, branchId],
        );
      }

      await client.query("COMMIT");
      return mapCompanyMembershipRow({
        ...row,
        branch_ids: uniqueBranches,
      });
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async createEmployeeInvitation(
    input: CreateEmployeeInvitationInput,
  ): Promise<EmployeeInvitationRecord> {
    const res = await this.pool.query<DbEmployeeInvitationRow>(
      `INSERT INTO employee_invitations (
        id, company_id, email, full_name, phone, role_id, branch_ids,
        token_hash, invited_by_user_id, expires_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, $9, $10)
      RETURNING *`,
      [
        input.id,
        input.companyId,
        input.email.trim().toLowerCase(),
        input.fullName.trim(),
        input.phone.trim(),
        input.roleId,
        JSON.stringify(Array.from(new Set(input.branchIds))),
        input.tokenHash,
        input.invitedByUserId,
        input.expiresAt,
      ],
    );
    return mapEmployeeInvitationRow(res.rows[0]);
  }

  async findInvitationById(
    invitationId: string,
  ): Promise<EmployeeInvitationRecord | null> {
    const res = await this.pool.query<DbEmployeeInvitationRow>(
      `SELECT * FROM employee_invitations WHERE id = $1 LIMIT 1`,
      [invitationId],
    );
    const row = res.rows[0];
    return row ? mapEmployeeInvitationRow(row) : null;
  }

  async findInvitationByTokenHash(
    tokenHash: string,
  ): Promise<EmployeeInvitationRecord | null> {
    const res = await this.pool.query<DbEmployeeInvitationRow>(
      `SELECT * FROM employee_invitations WHERE token_hash = $1 LIMIT 1`,
      [tokenHash],
    );
    const row = res.rows[0];
    return row ? mapEmployeeInvitationRow(row) : null;
  }

  async listCompanyInvitations(
    companyId: string,
  ): Promise<EmployeeInvitationRecord[]> {
    const res = await this.pool.query<DbEmployeeInvitationRow>(
      `SELECT * FROM employee_invitations WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map(mapEmployeeInvitationRow);
  }

  async revokePendingInvitationsForEmail(
    companyId: string,
    email: string,
    revokedAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE employee_invitations
       SET revoked_at = $3
       WHERE company_id = $1
         AND LOWER(email) = LOWER($2)
         AND accepted_at IS NULL
         AND revoked_at IS NULL`,
      [companyId, email.trim(), revokedAt],
    );
  }

  async revokeInvitationById(
    invitationId: string,
    companyId: string,
    revokedAt: Date,
  ): Promise<EmployeeInvitationRecord | null> {
    const res = await this.pool.query<DbEmployeeInvitationRow>(
      `UPDATE employee_invitations
       SET revoked_at = COALESCE(revoked_at, $3)
       WHERE id = $1 AND company_id = $2
       RETURNING *`,
      [invitationId, companyId, revokedAt],
    );
    const row = res.rows[0];
    return row ? mapEmployeeInvitationRow(row) : null;
  }

  async markInvitationAccepted(
    invitationId: string,
    acceptedAt: Date,
  ): Promise<void> {
    await this.pool.query(
      `UPDATE employee_invitations
       SET accepted_at = $2
       WHERE id = $1`,
      [invitationId, acceptedAt],
    );
  }

  // Phase 4: Company Network Implementation
  async createNetworkLink(
    input: CreateNetworkLinkInput,
  ): Promise<CompanyNetworkLinkRecord> {
    const id = input.id ?? crypto.randomUUID();
    const res = await this.pool.query<DbNetworkLinkRow>(
      `INSERT INTO company_network_links (
        id, main_company_id, local_company_id, status, permitted_countries, notes, created_by_user_id
      ) VALUES ($1, $2, $3, $4, $5::jsonb, $6, $7)
      RETURNING *`,
      [
        id,
        input.mainCompanyId,
        input.localCompanyId,
        input.status ?? "active",
        JSON.stringify(input.permittedCountries ?? []),
        input.notes ?? null,
        input.createdByUserId ?? null,
      ],
    );
    return mapNetworkLinkRow(res.rows[0]);
  }

  async findNetworkLinkById(
    linkId: string,
  ): Promise<CompanyNetworkLinkRecord | null> {
    const res = await this.pool.query<DbNetworkLinkRow>(
      `SELECT * FROM company_network_links WHERE id = $1 LIMIT 1`,
      [linkId],
    );
    const row = res.rows[0];
    return row ? mapNetworkLinkRow(row) : null;
  }

  async findNetworkLink(
    mainCompanyId: string,
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord | null> {
    const res = await this.pool.query<DbNetworkLinkRow>(
      `SELECT * FROM company_network_links
       WHERE main_company_id = $1 AND local_company_id = $2
       LIMIT 1`,
      [mainCompanyId, localCompanyId],
    );
    const row = res.rows[0];
    return row ? mapNetworkLinkRow(row) : null;
  }

  async listNetworkLinksForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]> {
    const res = await this.pool.query<DbNetworkLinkRow>(
      `SELECT * FROM company_network_links
       WHERE main_company_id = $1
       ORDER BY created_at DESC`,
      [mainCompanyId],
    );
    return res.rows.map(mapNetworkLinkRow);
  }

  async listNetworkLinksForLocal(
    localCompanyId: string,
  ): Promise<CompanyNetworkLinkRecord[]> {
    const res = await this.pool.query<DbNetworkLinkRow>(
      `SELECT * FROM company_network_links
       WHERE local_company_id = $1
       ORDER BY created_at DESC`,
      [localCompanyId],
    );
    return res.rows.map(mapNetworkLinkRow);
  }

  async updateNetworkLinkStatus(
    linkId: string,
    status: NetworkLinkStatus,
  ): Promise<CompanyNetworkLinkRecord | null> {
    const res = await this.pool.query<DbNetworkLinkRow>(
      `UPDATE company_network_links
       SET status = $2, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [linkId, status],
    );
    const row = res.rows[0];
    return row ? mapNetworkLinkRow(row) : null;
  }

  async deleteNetworkLink(linkId: string): Promise<void> {
    await this.pool.query(`DELETE FROM company_network_links WHERE id = $1`, [
      linkId,
    ]);
  }

  async setNetworkPermittedBranches(
    linkId: string,
    localCompanyId: string,
    branchIds: string[],
  ): Promise<NetworkPermittedBranchRecord[]> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `DELETE FROM network_permitted_branches WHERE link_id = $1`,
        [linkId],
      );

      const uniqueBranchIds = Array.from(new Set(branchIds));
      const records: NetworkPermittedBranchRecord[] = [];
      for (const branchId of uniqueBranchIds) {
        const res = await client.query<DbPermittedBranchRow>(
          `INSERT INTO network_permitted_branches (id, link_id, local_company_id, branch_id)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [crypto.randomUUID(), linkId, localCompanyId, branchId],
        );
        records.push(mapPermittedBranchRow(res.rows[0]));
      }

      await client.query("COMMIT");
      return records;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async listNetworkPermittedBranches(
    linkId: string,
  ): Promise<NetworkPermittedBranchRecord[]> {
    const res = await this.pool.query<DbPermittedBranchRow>(
      `SELECT * FROM network_permitted_branches WHERE link_id = $1 ORDER BY created_at ASC`,
      [linkId],
    );
    return res.rows.map(mapPermittedBranchRow);
  }

  async createNetworkInvitation(
    input: CreateNetworkInvitationInput,
  ): Promise<CompanyNetworkInvitationRecord> {
    const id = input.id ?? crypto.randomUUID();
    const res = await this.pool.query<DbNetworkInvitationRow>(
      `INSERT INTO company_network_invitations (
        id, main_company_id, invitee_email, local_company_name, contact_name, contact_phone, logo_url, token_hash, expires_at, invited_by_user_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING *`,
      [
        id,
        input.mainCompanyId,
        input.inviteeEmail.trim().toLowerCase(),
        input.localCompanyName.trim(),
        input.contactName?.trim() || null,
        input.contactPhone?.trim() || null,
        input.logoUrl ?? null,
        input.tokenHash,
        input.expiresAt,
        input.invitedByUserId ?? null,
      ],
    );
    return mapNetworkInvitationRow(res.rows[0]);
  }

  async findNetworkInvitationById(
    invitationId: string,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const res = await this.pool.query<DbNetworkInvitationRow>(
      `SELECT * FROM company_network_invitations WHERE id = $1 LIMIT 1`,
      [invitationId],
    );
    const row = res.rows[0];
    return row ? mapNetworkInvitationRow(row) : null;
  }

  async findNetworkInvitationByTokenHash(
    tokenHash: string,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const res = await this.pool.query<DbNetworkInvitationRow>(
      `SELECT * FROM company_network_invitations WHERE token_hash = $1 LIMIT 1`,
      [tokenHash],
    );
    const row = res.rows[0];
    return row ? mapNetworkInvitationRow(row) : null;
  }

  async listNetworkInvitationsForMain(
    mainCompanyId: string,
  ): Promise<CompanyNetworkInvitationRecord[]> {
    const res = await this.pool.query<DbNetworkInvitationRow>(
      `SELECT * FROM company_network_invitations WHERE main_company_id = $1 ORDER BY created_at DESC`,
      [mainCompanyId],
    );
    return res.rows.map(mapNetworkInvitationRow);
  }

  async updateNetworkInvitationStatus(
    invitationId: string,
    status: NetworkInvitationStatus,
    acceptedAt?: Date,
  ): Promise<CompanyNetworkInvitationRecord | null> {
    const res = await this.pool.query<DbNetworkInvitationRow>(
      `UPDATE company_network_invitations
       SET status = $2, accepted_at = COALESCE($3, accepted_at)
       WHERE id = $1
       RETURNING *`,
      [invitationId, status, acceptedAt ?? null],
    );
    const row = res.rows[0];
    return row ? mapNetworkInvitationRow(row) : null;
  }

  async recordAuditLog(input: AuditLogInput): Promise<void> {
    await this.pool.query(
      `INSERT INTO audit_logs (id, company_id, branch_id, actor_user_id, action, entity_type, entity_id, metadata)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8::jsonb)`,
      [
        crypto.randomUUID(),
        input.companyId ?? null,
        input.branchId ?? null,
        input.actorUserId ?? null,
        input.action,
        input.entityType,
        input.entityId ?? null,
        JSON.stringify(input.metadata ?? {}),
      ],
    );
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
    let query = `
      SELECT al.*, COALESCE(u.full_name, u.email) AS actor_name, u.email AS actor_email
      FROM audit_logs al
      LEFT JOIN users u ON u.id = al.actor_user_id
      WHERE al.company_id = $1
    `;
    const params: unknown[] = [companyId];

    if (filter?.entityType) {
      params.push(filter.entityType);
      query += ` AND al.entity_type = $${params.length}`;
    }
    if (filter?.entityId) {
      params.push(filter.entityId);
      query += ` AND al.entity_id = $${params.length}`;
    }
    if (filter?.actorUserId) {
      params.push(filter.actorUserId);
      query += ` AND al.actor_user_id = $${params.length}`;
    }

    const limit = Math.min(Math.max(Number(filter?.limit ?? 100), 1), 300);
    params.push(limit);
    query += ` ORDER BY al.created_at DESC LIMIT $${params.length}`;

    const res = await this.pool.query(query, params);
    return res.rows.map((r) => ({
      id: r.id,
      companyId: r.company_id ?? null,
      branchId: r.branch_id ?? null,
      actorUserId: r.actor_user_id ?? null,
      actorName: r.actor_name ?? null,
      actorEmail: r.actor_email ?? null,
      action: r.action,
      entityType: r.entity_type,
      entityId: r.entity_id ?? null,
      metadata: (r.metadata ?? {}) as Record<string, unknown>,
      createdAt: new Date(r.created_at),
    }));
  }

  // --- Phase 5: Vehicle Variants ---
  async createVehicleVariant(
    input: CreateVehicleVariantInput,
  ): Promise<VehicleVariantRecord> {
    const id = input.id ?? crypto.randomUUID();
    const variantCode = `V${Math.floor(100 + Math.random() * 900)}`;
    const res = await this.pool.query<DbVehicleVariantRow>(
      `INSERT INTO vehicle_variants
        (id, variant_code, company_id, make, model, model_year, trim, category, transmission, fuel_type,
         seating_capacity, sipp_code)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        id,
        variantCode,
        input.companyId,
        input.make.trim(),
        input.model.trim(),
        input.modelYear,
        input.trim?.trim() || "Standard",
        input.category,
        input.transmission ?? "automatic",
        input.fuelType ?? "petrol",
        input.seatingCapacity ?? 5,
        input.sippCode?.trim() || "ICAR",
      ],
    );
    return mapVehicleVariantRow(res.rows[0]!);
  }

  async findVehicleVariantById(
    variantId: string,
  ): Promise<VehicleVariantRecord | null> {
    const res = await this.pool.query<DbVehicleVariantRow>(
      `SELECT * FROM vehicle_variants WHERE id = $1`,
      [variantId],
    );
    const row = res.rows[0];
    return row ? mapVehicleVariantRow(row) : null;
  }

  async listVehicleVariants(
    companyId: string,
    filter?: { category?: VehicleCategory; search?: string },
  ): Promise<VehicleVariantRecord[]> {
    let query = `SELECT * FROM vehicle_variants WHERE company_id = $1`;
    const params: unknown[] = [companyId];

    if (filter?.category) {
      params.push(filter.category);
      query += ` AND category = $${params.length}`;
    }

    if (filter?.search) {
      params.push(`%${filter.search.trim()}%`);
      query += ` AND (make ILIKE $${params.length} OR model ILIKE $${params.length} OR trim ILIKE $${params.length} OR sipp_code ILIKE $${params.length})`;
    }

    query += ` ORDER BY created_at DESC`;
    const res = await this.pool.query<DbVehicleVariantRow>(query, params);
    return res.rows.map(mapVehicleVariantRow);
  }

  async updateVehicleVariant(
    variantId: string,
    input: UpdateVehicleVariantInput,
  ): Promise<VehicleVariantRecord | null> {
    const existing = await this.findVehicleVariantById(variantId);
    if (!existing) return null;

    const res = await this.pool.query<DbVehicleVariantRow>(
      `UPDATE vehicle_variants
       SET make = COALESCE($2, make),
           model = COALESCE($3, model),
           model_year = COALESCE($4, model_year),
           trim = COALESCE($5, trim),
           category = COALESCE($6, category),
           transmission = COALESCE($7, transmission),
           fuel_type = COALESCE($8, fuel_type),
           seating_capacity = COALESCE($9, seating_capacity),
           sipp_code = COALESCE($10, sipp_code),
           status = COALESCE($11, status),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        variantId,
        input.make?.trim() ?? null,
        input.model?.trim() ?? null,
        input.modelYear ?? null,
        input.trim?.trim() ?? null,
        input.category ?? null,
        input.transmission ?? null,
        input.fuelType ?? null,
        input.seatingCapacity ?? null,
        input.sippCode?.trim() ?? null,
        input.status ?? null,
      ],
    );
    const row = res.rows[0];
    return row ? mapVehicleVariantRow(row) : null;
  }

  async deleteVehicleVariant(variantId: string): Promise<boolean> {
    const res = await this.pool.query(
      `UPDATE vehicle_variants SET status = 'archived', updated_at = NOW() WHERE id = $1`,
      [variantId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  // --- Phase 5: Vendors Directory ---
  async createVendor(input: CreateVendorInput): Promise<VendorRecord> {
    const id = input.id ?? crypto.randomUUID();
    const res = await this.pool.query<DbVendorRow>(
      `INSERT INTO vendors
        (id, company_id, name, legal_name, category, contact_person, phone, email, country_code,
         city, address, tax_number, commercial_register, bank_name, iban, payment_terms_days,
         payment_terms_type, payment_terms_config)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18)
       RETURNING *`,
      [
        id,
        input.companyId,
        input.name.trim(),
        input.legalName?.trim() || null,
        input.category ?? "dealership",
        input.contactPerson.trim(),
        input.phone.trim(),
        input.email?.trim().toLowerCase() || null,
        input.countryCode.trim().toUpperCase(),
        input.city.trim(),
        input.address?.trim() || null,
        input.taxNumber?.trim() || null,
        input.commercialRegister?.trim() || null,
        input.bankName?.trim() || null,
        input.iban?.trim() || null,
        input.paymentTermsDays ?? 30,
        input.paymentTermsType ?? (input.paymentTermsDays === 0 ? "cash" : "net_terms"),
        input.paymentTermsConfig?.trim() || null,
      ],
    );
    return mapVendorRow(res.rows[0]!);
  }

  async findVendorById(vendorId: string): Promise<VendorRecord | null> {
    const res = await this.pool.query<DbVendorRow>(
      `SELECT * FROM vendors WHERE id = $1`,
      [vendorId],
    );
    const row = res.rows[0];
    return row ? mapVendorRow(row) : null;
  }

  async listVendors(
    companyId: string,
    filter?: { category?: VendorCategory; search?: string },
  ): Promise<VendorRecord[]> {
    let query = `SELECT * FROM vendors WHERE company_id = $1`;
    const params: unknown[] = [companyId];

    if (filter?.category) {
      params.push(filter.category);
      query += ` AND category = $${params.length}`;
    }

    if (filter?.search) {
      params.push(`%${filter.search.trim()}%`);
      query += ` AND (name ILIKE $${params.length} OR legal_name ILIKE $${params.length} OR contact_person ILIKE $${params.length} OR phone ILIKE $${params.length})`;
    }

    query += ` ORDER BY created_at DESC`;
    const res = await this.pool.query<DbVendorRow>(query, params);
    return res.rows.map(mapVendorRow);
  }

  async updateVendor(
    vendorId: string,
    input: UpdateVendorInput,
  ): Promise<VendorRecord | null> {
    const res = await this.pool.query<DbVendorRow>(
      `UPDATE vendors
       SET name = COALESCE($2, name),
           legal_name = COALESCE($3, legal_name),
           category = COALESCE($4, category),
           contact_person = COALESCE($5, contact_person),
           phone = COALESCE($6, phone),
           email = COALESCE($7, email),
           country_code = COALESCE($8, country_code),
           city = COALESCE($9, city),
           address = COALESCE($10, address),
           tax_number = COALESCE($11, tax_number),
           commercial_register = COALESCE($12, commercial_register),
           bank_name = COALESCE($13, bank_name),
           iban = COALESCE($14, iban),
           payment_terms_days = COALESCE($15, payment_terms_days),
           payment_terms_type = COALESCE($16, payment_terms_type),
           payment_terms_config = COALESCE($17, payment_terms_config),
           status = COALESCE($18, status),
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [
        vendorId,
        input.name?.trim() ?? null,
        input.legalName !== undefined ? input.legalName?.trim() || null : null,
        input.category ?? null,
        input.contactPerson?.trim() ?? null,
        input.phone?.trim() ?? null,
        input.email !== undefined ? input.email?.trim().toLowerCase() || null : null,
        input.countryCode?.trim().toUpperCase() ?? null,
        input.city?.trim() ?? null,
        input.address !== undefined ? input.address?.trim() || null : null,
        input.taxNumber !== undefined ? input.taxNumber?.trim() || null : null,
        input.commercialRegister !== undefined ? input.commercialRegister?.trim() || null : null,
        input.bankName !== undefined ? input.bankName?.trim() || null : null,
        input.iban !== undefined ? input.iban?.trim() || null : null,
        input.paymentTermsDays ?? null,
        input.paymentTermsType ?? null,
        input.paymentTermsConfig !== undefined ? input.paymentTermsConfig?.trim() || null : null,
        input.status ?? null,
      ],
    );
    const row = res.rows[0];
    return row ? mapVendorRow(row) : null;
  }

  // --- Phase 5: Purchase Orders (PO) ---
  async createPurchaseOrder(
    input: CreatePurchaseOrderInput,
  ): Promise<PurchaseOrderRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const totalAmount =
        input.totalAmount ??
        input.items.reduce((sum, it) => sum + it.quantity * it.unitPrice, 0);
      const upfrontPaid = input.upfrontPaid ?? 0;
      const remainingAmount = Math.max(0, totalAmount - upfrontPaid);

      // Serialize numbering within a company, including concurrent requests.
      await client.query("SELECT pg_advisory_xact_lock(hashtext($1))", [input.companyId]);
      const year = (input.orderDate || new Date().toISOString()).slice(0, 4);
      const prefix = `PO-${year}-`;
      const sequence = await client.query<{ next: string }>(
        `SELECT COALESCE(MAX(substring(po_number from 9)::bigint), 0) + 1 AS next
         FROM purchase_orders WHERE company_id = $1 AND po_number ~ $2`,
        [input.companyId, `^PO-${year}-[0-9]+$`],
      );
      const poNumber = prefix + String(sequence.rows[0].next).padStart(4, "0");

      const id = input.id ?? crypto.randomUUID();
      const poRes = await client.query<DbPurchaseOrderRow>(
        `INSERT INTO purchase_orders
          (id, company_id, branch_id, vendor_id, po_number, status, order_date,
           expected_delivery_date, currency, total_amount, upfront_paid, remaining_amount,
           installments_count, notes, created_by_user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
         RETURNING *`,
        [
          id,
          input.companyId,
          input.branchId ?? null,
          input.vendorId,
          poNumber,
          "draft",
          input.orderDate ?? new Date().toISOString().slice(0, 10),
          input.expectedDeliveryDate ?? null,
          input.currency ?? "EGP",
          totalAmount,
          upfrontPaid,
          remainingAmount,
          input.installmentsCount ?? 1,
          input.notes?.trim() || null,
          input.createdByUserId ?? null,
        ],
      );

      let nextAssetSeq = await this.getMaxCompanyAssetSeq(client, input.companyId);

      const items: PurchaseOrderItemRecord[] = [];
      for (const item of input.items) {
        const unitCount = Math.max(1, Math.floor(Number(item.quantity) || 1));
        for (let u = 0; u < unitCount; u++) {
          nextAssetSeq += 1;
          const itemAssetCode =
            unitCount === 1 && item.assetCode?.trim()
              ? item.assetCode.trim()
              : String(nextAssetSeq).padStart(4, "0");

          const itemRes = await client.query<DbPurchaseOrderItemRow>(
            `INSERT INTO purchase_order_items
              (id, asset_code, purchase_order_id, variant_id, quantity, unit_price, received_count, vin, color, notes)
             VALUES ($1, $2, $3, $4, 1, $5, 0, $6, $7, $8)
             RETURNING *`,
            [
              crypto.randomUUID(),
              itemAssetCode,
              id,
              item.variantId,
              item.unitPrice,
              item.vin?.trim() || null,
              item.color?.trim() || null,
              item.notes?.trim() || null,
            ],
          );
          items.push(mapPurchaseOrderItemRow(itemRes.rows[0]!));
        }
      }

      await client.query("COMMIT");

      const record = mapPurchaseOrderRow(poRes.rows[0]!);
      record.items = items;
      record.invoice = null;
      return record;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  private async getMaxCompanyAssetSeq(
    queryable: { query: pg.Pool["query"] },
    companyId: string,
  ): Promise<number> {
    const res = await queryable.query<{ max_seq: number }>(
      `SELECT GREATEST(
         COALESCE((
           SELECT MAX(CAST(SUBSTRING(asset_code FROM '^(?:VEH-)?([0-9]+)$') AS INTEGER))
           FROM fleet_vehicles
           WHERE company_id = $1
         ), 0),
         COALESCE((
           SELECT MAX(CAST(SUBSTRING(poi.asset_code FROM '^(?:VEH-)?([0-9]+)$') AS INTEGER))
           FROM purchase_order_items poi
           JOIN purchase_orders po ON po.id = poi.purchase_order_id
           WHERE po.company_id = $1
         ), 0)
       )::int AS max_seq`,
      [companyId],
    );
    return Number(res.rows[0]?.max_seq ?? 0);
  }

  async findPurchaseOrderById(poId: string): Promise<PurchaseOrderRecord | null> {
    const poRes = await this.pool.query<DbPurchaseOrderRow>(
      `SELECT po.*, v.name as vendor_name, b.name as branch_name, c.name as company_name,
              c.logo_url as company_logo_url, c.timezone as company_timezone, c.country_code as company_country_code,
              pc.name as parent_company_name, pc.logo_url as parent_company_logo_url,
              COALESCE(cu.full_name, cu.email) as created_by_user_name,
              COALESCE(au.full_name, au.email) as approved_by_user_name
       FROM purchase_orders po
       LEFT JOIN vendors v ON v.id = po.vendor_id
       LEFT JOIN branches b ON b.id = po.branch_id
       LEFT JOIN companies c ON c.id = po.company_id
       LEFT JOIN companies pc ON pc.id = c.parent_company_id
       LEFT JOIN users cu ON cu.id = po.created_by_user_id
       LEFT JOIN users au ON au.id = po.approved_by_user_id
       WHERE po.id = $1`,
      [poId],
    );
    const poRow = poRes.rows[0];
    if (!poRow) return null;

    const itemsRes = await this.pool.query<DbPurchaseOrderItemRow>(
      `SELECT * FROM purchase_order_items WHERE purchase_order_id = $1 ORDER BY COALESCE(asset_code, ''), created_at ASC`,
      [poId],
    );

    const record = mapPurchaseOrderRow(poRow);
    record.items = itemsRes.rows.map(mapPurchaseOrderItemRow);
    record.invoice = await this.findPurchaseInvoiceByPoId(poId);
    return record;
  }

  async listPurchaseOrders(
    companyId: string,
    filter?: {
      branchId?: string;
      vendorId?: string;
      status?: PurchaseOrderStatus;
    },
  ): Promise<PurchaseOrderRecord[]> {
    let query = `
      SELECT po.*, v.name as vendor_name, b.name as branch_name, c.name as company_name,
             c.logo_url as company_logo_url, c.timezone as company_timezone, c.country_code as company_country_code,
             pc.name as parent_company_name, pc.logo_url as parent_company_logo_url,
             COALESCE(cu.full_name, cu.email) as created_by_user_name,
             COALESCE(au.full_name, au.email) as approved_by_user_name
      FROM purchase_orders po
      LEFT JOIN vendors v ON v.id = po.vendor_id
      LEFT JOIN branches b ON b.id = po.branch_id
      LEFT JOIN companies c ON c.id = po.company_id
      LEFT JOIN companies pc ON pc.id = c.parent_company_id
      LEFT JOIN users cu ON cu.id = po.created_by_user_id
      LEFT JOIN users au ON au.id = po.approved_by_user_id
      WHERE po.company_id = $1
    `;
    const params: unknown[] = [companyId];

    if (filter?.branchId) {
      params.push(filter.branchId);
      query += ` AND po.branch_id = $${params.length}`;
    }
    if (filter?.vendorId) {
      params.push(filter.vendorId);
      query += ` AND po.vendor_id = $${params.length}`;
    }
    if (filter?.status) {
      params.push(filter.status);
      query += ` AND po.status = $${params.length}`;
    }

    query += ` ORDER BY po.created_at DESC`;
    const res = await this.pool.query<DbPurchaseOrderRow>(query, params);

    // Fetch items for all listed POs
    const poIds = res.rows.map((r) => r.id);
    let itemsByPoId = new Map<string, PurchaseOrderItemRecord[]>();
    if (poIds.length > 0) {
      const itemsRes = await this.pool.query<DbPurchaseOrderItemRow>(
        `SELECT * FROM purchase_order_items WHERE purchase_order_id = ANY($1::uuid[]) ORDER BY COALESCE(asset_code, ''), created_at ASC`,
        [poIds],
      );
      for (const row of itemsRes.rows) {
        const list = itemsByPoId.get(row.purchase_order_id) ?? [];
        list.push(mapPurchaseOrderItemRow(row));
        itemsByPoId.set(row.purchase_order_id, list);
      }
    }

    const invoicesByPoId = new Map<string, import("./contracts/purchasing.ts").PurchaseInvoiceRecord>();
    if (poIds.length > 0) {
      const invRes = await this.pool.query<Record<string, unknown>>(
        `SELECT pi.*, v.name AS vendor_name, b.name AS branch_name,
                po.po_number, po.status AS po_status,
                COALESCE(cu.full_name, cu.email) AS created_by_user_name
         FROM purchase_invoices pi
         LEFT JOIN purchase_orders po ON po.id = pi.purchase_order_id
         LEFT JOIN vendors v ON v.id = pi.vendor_id
         LEFT JOIN branches b ON b.id = pi.branch_id
         LEFT JOIN users cu ON cu.id = pi.created_by_user_id
         WHERE pi.purchase_order_id = ANY($1::uuid[])`,
        [poIds],
      );
      for (const r of invRes.rows) {
        const mapped = this.mapPurchaseInvoiceRow(r);
        if (mapped.purchaseOrderId) {
          invoicesByPoId.set(mapped.purchaseOrderId, mapped);
        }
      }
    }

    return res.rows.map((row) => {
      const record = mapPurchaseOrderRow(row);
      record.items = itemsByPoId.get(row.id) ?? [];
      record.invoice = invoicesByPoId.get(row.id) ?? null;
      return record;
    });
  }

  private mapPurchaseInvoiceRow(
    r: Record<string, unknown>,
  ): import("./contracts/purchasing.ts").PurchaseInvoiceRecord {
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      branchId: r.branch_id ? String(r.branch_id) : null,
      purchaseOrderId: r.purchase_order_id ? String(r.purchase_order_id) : null,
      poNumber: r.po_number ? String(r.po_number) : undefined,
      poStatus: r.po_status as PurchaseOrderStatus | undefined,
      vendorId: String(r.vendor_id),
      vendorName: r.vendor_name ? String(r.vendor_name) : undefined,
      branchName: r.branch_name ? String(r.branch_name) : null,
      invoiceNumber: String(r.invoice_number),
      vendorInvoiceRef: r.vendor_invoice_ref ? String(r.vendor_invoice_ref) : null,
      subject: r.subject ? String(r.subject) : null,
      issueDate: this.formatPgDate(r.issue_date),
      dueDate: r.due_date ? this.formatPgDate(r.due_date) : null,
      currency: String(r.currency),
      subtotalAmount: Number(r.subtotal_amount ?? r.total_amount ?? 0),
      discountType: (r.discount_type === "percent" ? "percent" : "fixed") as import("./contracts/purchasing.ts").InvoiceDiscountType,
      discountValue: Number(r.discount_value || 0),
      discountAmount: Number(r.discount_amount || 0),
      taxRate: Number(r.tax_rate || 0),
      taxAmount: Number(r.tax_amount || 0),
      adjustmentAmount: Number(r.adjustment_amount || 0),
      adjustmentLabel: r.adjustment_label ? String(r.adjustment_label) : null,
      totalAmount: Number(r.total_amount || 0),
      paidAmount: Number(r.paid_amount || 0),
      remainingAmount: Number(r.remaining_amount || 0),
      paymentTermsSummary: r.payment_terms_summary ? String(r.payment_terms_summary) : null,
      status: r.status as import("./contracts/purchasing.ts").PurchaseInvoiceStatus,
      notes: r.notes ? String(r.notes) : null,
      termsAndConditions: r.terms_and_conditions ? String(r.terms_and_conditions) : null,
      attachmentName: r.attachment_name ? String(r.attachment_name) : null,
      attachmentDataUrl: r.attachment_data_url ? String(r.attachment_data_url) : null,
      payableAccountCode: r.payable_account_code ? String(r.payable_account_code) : null,
      expenseAccountCode: r.expense_account_code ? String(r.expense_account_code) : null,
      adjustmentAccountCode: r.adjustment_account_code ? String(r.adjustment_account_code) : null,
      createdByUserId: r.created_by_user_id ? String(r.created_by_user_id) : null,
      createdByUserName: r.created_by_user_name ? String(r.created_by_user_name) : null,
      createdAt: new Date(r.created_at as string | Date),
      updatedAt: new Date(r.updated_at as string | Date),
    };
  }

  async findPurchaseInvoiceById(
    invoiceId: string,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT pi.*, v.name AS vendor_name, b.name AS branch_name,
              po.po_number, po.status AS po_status,
              COALESCE(cu.full_name, cu.email) AS created_by_user_name
       FROM purchase_invoices pi
       LEFT JOIN purchase_orders po ON po.id = pi.purchase_order_id
       LEFT JOIN vendors v ON v.id = pi.vendor_id
       LEFT JOIN branches b ON b.id = pi.branch_id
       LEFT JOIN users cu ON cu.id = pi.created_by_user_id
       WHERE pi.id = $1
       LIMIT 1`,
      [invoiceId],
    );
    const row = res.rows[0];
    if (!row) return null;
    const inv = this.mapPurchaseInvoiceRow(row);
    const payRes = await this.pool.query<Record<string, unknown>>(
      `SELECT * FROM purchase_invoice_payments
       WHERE purchase_invoice_id = $1
       ORDER BY paid_at DESC, created_at DESC`,
      [inv.id],
    );
    inv.payments = payRes.rows.map((p) => ({
      id: String(p.id),
      purchaseInvoiceId: String(p.purchase_invoice_id),
      companyId: String(p.company_id),
      amount: Number(p.amount || 0),
      currency: String(p.currency),
      paymentMethod: String(p.payment_method),
      bankAccountCode: p.bank_account_code ? String(p.bank_account_code) : null,
      referenceNo: p.reference_no ? String(p.reference_no) : null,
      paidAt: this.formatPgDate(p.paid_at),
      notes: p.notes ? String(p.notes) : null,
      recordedByUserId: p.recorded_by_user_id ? String(p.recorded_by_user_id) : null,
      createdAt: new Date(p.created_at as string | Date),
    }));
    return inv;
  }

  async findPurchaseInvoiceByPoId(
    poId: string,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const res = await this.pool.query<{ id: string }>(
      `SELECT id FROM purchase_invoices WHERE purchase_order_id = $1 LIMIT 1`,
      [poId],
    );
    const row = res.rows[0];
    if (!row) return null;
    return this.findPurchaseInvoiceById(String(row.id));
  }

  async listPurchaseInvoices(
    companyId: string,
    filter?: { branchId?: string; vendorId?: string; status?: string },
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord[]> {
    let sql = `
      SELECT pi.*, v.name AS vendor_name, b.name AS branch_name,
             po.po_number, po.status AS po_status,
             COALESCE(cu.full_name, cu.email) AS created_by_user_name
      FROM purchase_invoices pi
      LEFT JOIN purchase_orders po ON po.id = pi.purchase_order_id
      LEFT JOIN vendors v ON v.id = pi.vendor_id
      LEFT JOIN branches b ON b.id = pi.branch_id
      LEFT JOIN users cu ON cu.id = pi.created_by_user_id
      WHERE pi.company_id = $1
    `;
    const params: unknown[] = [companyId];
    if (filter?.branchId) {
      params.push(filter.branchId);
      sql += ` AND pi.branch_id = $${params.length}`;
    }
    if (filter?.vendorId) {
      params.push(filter.vendorId);
      sql += ` AND pi.vendor_id = $${params.length}`;
    }
    if (filter?.status) {
      params.push(filter.status);
      sql += ` AND pi.status = $${params.length}`;
    }
    sql += ` ORDER BY pi.created_at DESC`;

    const res = await this.pool.query<Record<string, unknown>>(sql, params);
    const invoices = res.rows.map((r) => this.mapPurchaseInvoiceRow(r));
    if (invoices.length > 0) {
      const ids = invoices.map((i) => i.id);
      const payRes = await this.pool.query<Record<string, unknown>>(
        `SELECT * FROM purchase_invoice_payments
         WHERE purchase_invoice_id = ANY($1::uuid[])
         ORDER BY paid_at DESC, created_at DESC`,
        [ids],
      );
      const paymentsByInv = new Map<string, import("./contracts/purchasing.ts").PurchaseInvoicePaymentRecord[]>();
      for (const p of payRes.rows) {
        const invId = String(p.purchase_invoice_id);
        const arr = paymentsByInv.get(invId) ?? [];
        arr.push({
          id: String(p.id),
          purchaseInvoiceId: invId,
          companyId: String(p.company_id),
          amount: Number(p.amount || 0),
          currency: String(p.currency),
          paymentMethod: String(p.payment_method),
          bankAccountCode: p.bank_account_code ? String(p.bank_account_code) : null,
          referenceNo: p.reference_no ? String(p.reference_no) : null,
          paidAt: this.formatPgDate(p.paid_at),
          notes: p.notes ? String(p.notes) : null,
          recordedByUserId: p.recorded_by_user_id ? String(p.recorded_by_user_id) : null,
          createdAt: new Date(p.created_at as string | Date),
        });
        paymentsByInv.set(invId, arr);
      }
      for (const inv of invoices) {
        inv.payments = paymentsByInv.get(inv.id) ?? [];
      }
    }
    return invoices;
  }

  async recordPurchaseInvoicePayment(
    input: import("./contracts/purchasing.ts").RecordPurchaseInvoicePaymentInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const invRes = await client.query<Record<string, unknown>>(
        `SELECT * FROM purchase_invoices WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [input.invoiceId, input.companyId],
      );
      const inv = invRes.rows[0];
      if (!inv) {
        await client.query("ROLLBACK");
        return null;
      }

      const poId = inv.purchase_order_id ? String(inv.purchase_order_id) : null;
      const currency = String(inv.currency || "EGP");
      const totalAmount = Number(inv.total_amount || 0);
      const currentPaid = Number(inv.paid_amount || 0);
      const nextPaid = Math.min(totalAmount, Number((currentPaid + input.amount).toFixed(2)));
      const nextRemaining = Math.max(0, Number((totalAmount - nextPaid).toFixed(2)));
      const nextStatus =
        String(inv.status) === "cancelled"
          ? "cancelled"
          : nextRemaining <= 0 && totalAmount > 0
            ? "paid"
            : nextPaid > 0
              ? "partially_paid"
              : String(inv.status);

      await client.query(
        `INSERT INTO purchase_invoice_payments
          (id, purchase_invoice_id, company_id, amount, currency, payment_method, bank_account_code, reference_no, paid_at, notes, recorded_by_user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, COALESCE($9::date, CURRENT_DATE), $10, $11)`,
        [
          crypto.randomUUID(),
          input.invoiceId,
          input.companyId,
          input.amount,
          currency,
          input.paymentMethod || "bank_transfer",
          input.bankAccountCode?.trim() || null,
          input.referenceNo?.trim() || null,
          input.paidAt || null,
          input.notes?.trim() || null,
          input.recordedByUserId ?? null,
        ],
      );

      await client.query(
        `UPDATE purchase_invoices
         SET paid_amount = $2,
             remaining_amount = $3,
             status = $4,
             updated_at = NOW()
         WHERE id = $1`,
        [input.invoiceId, nextPaid, nextRemaining, nextStatus],
      );

      if (poId) {
        await client.query(
          `UPDATE purchase_orders
           SET upfront_paid = $2,
               remaining_amount = $3,
               updated_at = NOW()
           WHERE id = $1`,
          [poId, nextPaid, nextRemaining],
        );
      }

      await client.query("COMMIT");
      return this.findPurchaseInvoiceById(input.invoiceId);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async convertPurchaseOrderToInvoice(
    input: import("./contracts/purchasing.ts").ConvertPoToInvoiceInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const poRes = await client.query<DbPurchaseOrderRow>(
        `SELECT * FROM purchase_orders WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [input.purchaseOrderId, input.companyId],
      );
      const poRow = poRes.rows[0];
      if (!poRow) throw new Error("Purchase order not found");

      const existingRes = await client.query<{ id: string }>(
        `SELECT id FROM purchase_invoices WHERE purchase_order_id = $1 LIMIT 1`,
        [input.purchaseOrderId],
      );
      if (existingRes.rows.length > 0) {
        throw new Error("INVOICE_ALREADY_EXISTS");
      }

      const subtotalAmount = Number(poRow.total_amount || 0);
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
              Math.max(0, Number(input.upfrontPaid ?? poRow.upfront_paid ?? 0)),
            );
      const remainingAmount = Math.max(0, Number((totalAmount - paidAmount).toFixed(2)));
      const installmentsCount = input.installmentsCount ?? Number(poRow.installments_count || 1);
      const issueDate = input.issueDate || new Date().toISOString().slice(0, 10);
      const defaultDue = (() => {
        const d = new Date(issueDate);
        d.setDate(d.getDate() + 30);
        return d.toISOString().slice(0, 10);
      })();
      const dueDate = input.dueDate ?? defaultDue;
      const invoiceId = crypto.randomUUID();
      const invoiceNumber = `PINV-${String(poRow.po_number).replace(/^PO-/i, "")}`;
      const status =
        poRow.status === "cancelled"
          ? "cancelled"
          : input.saveAsDraft
            ? "draft"
            : remainingAmount <= 0 && totalAmount > 0
              ? "paid"
              : paidAmount > 0
                ? "partially_paid"
                : "unpaid";

      await client.query(
        `INSERT INTO purchase_invoices
          (id, company_id, branch_id, purchase_order_id, vendor_id, invoice_number,
           vendor_invoice_ref, subject, issue_date, due_date, currency,
           subtotal_amount, discount_type, discount_value, discount_amount,
           tax_rate, tax_amount, adjustment_amount, adjustment_label,
           total_amount, paid_amount, remaining_amount, payment_terms_summary,
           status, notes, terms_and_conditions, attachment_name, attachment_data_url,
           payable_account_code, expense_account_code, adjustment_account_code, created_by_user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32)`,
        [
          invoiceId,
          input.companyId,
          poRow.branch_id ?? null,
          poRow.id,
          poRow.vendor_id,
          invoiceNumber,
          input.vendorInvoiceRef?.trim() || null,
          input.subject?.trim() || null,
          issueDate,
          dueDate,
          poRow.currency || "EGP",
          subtotalAmount,
          discountType,
          discountValue,
          discountAmount,
          taxRate,
          taxAmount,
          adjustmentAmount,
          input.adjustmentLabel?.trim() || null,
          totalAmount,
          paidAmount,
          remainingAmount,
          input.paymentTermsSummary?.trim() || null,
          status,
          input.notes?.trim() || poRow.notes || null,
          input.termsAndConditions?.trim() || null,
          input.attachmentName?.trim() || null,
          input.attachmentDataUrl || null,
          input.payableAccountCode?.trim() || null,
          input.expenseAccountCode?.trim() || null,
          input.adjustmentAccountCode?.trim() || null,
          input.createdByUserId ?? poRow.created_by_user_id ?? null,
        ],
      );

      if (paidAmount > 0 && !input.saveAsDraft) {
        await client.query(
          `INSERT INTO purchase_invoice_payments
            (id, purchase_invoice_id, company_id, amount, currency, payment_method, bank_account_code, reference_no, paid_at, notes, recorded_by_user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date, $10, $11)`,
          [
            crypto.randomUUID(),
            invoiceId,
            input.companyId,
            paidAmount,
            poRow.currency || "EGP",
            input.paymentMethod || "bank_transfer",
            input.bankAccountCode?.trim() || null,
            input.paymentReferenceNo?.trim() || null,
            issueDate,
            input.markAsPaid
              ? "Full payment recorded on invoice issuance"
              : "Initial payment recorded on invoice conversion",
            input.createdByUserId ?? null,
          ],
        );
      }

      await client.query(
        `UPDATE purchase_orders
         SET upfront_paid = $2,
             remaining_amount = $3,
             installments_count = $4,
             updated_at = NOW()
         WHERE id = $1`,
        [poRow.id, paidAmount, remainingAmount, installmentsCount],
      );

      await client.query("COMMIT");
      const created = await this.findPurchaseInvoiceByPoId(poRow.id);
      return created!;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async createPurchaseInvoice(
    input: import("./contracts/purchasing.ts").CreateStandalonePurchaseInvoiceInput,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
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
      const defaultDue = (() => {
        const d = new Date(issueDate);
        d.setDate(d.getDate() + 30);
        return d.toISOString().slice(0, 10);
      })();
      const dueDate = input.dueDate ?? defaultDue;
      const invoiceId = crypto.randomUUID();
      const year = issueDate.slice(0, 4);
      const seqRes = await client.query<{ cnt: string }>(
        `SELECT COUNT(*)::text AS cnt FROM purchase_invoices WHERE company_id = $1`,
        [input.companyId],
      );
      const seq = Number(seqRes.rows[0]?.cnt || 0) + 1;
      const invoiceNumber = `PINV-${year}-${String(seq).padStart(4, "0")}`;
      const status = input.saveAsDraft
        ? "draft"
        : remainingAmount <= 0 && totalAmount > 0
          ? "paid"
          : paidAmount > 0
            ? "partially_paid"
            : "unpaid";

      await client.query(
        `INSERT INTO purchase_invoices
          (id, company_id, branch_id, purchase_order_id, vendor_id, invoice_number,
           vendor_invoice_ref, subject, issue_date, due_date, currency,
           subtotal_amount, discount_type, discount_value, discount_amount,
           tax_rate, tax_amount, adjustment_amount, adjustment_label,
           total_amount, paid_amount, remaining_amount, payment_terms_summary,
           status, notes, terms_and_conditions, attachment_name, attachment_data_url,
           payable_account_code, expense_account_code, adjustment_account_code, created_by_user_id)
         VALUES ($1, $2, $3, NULL, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31)`,
        [
          invoiceId,
          input.companyId,
          input.branchId ?? null,
          input.vendorId,
          invoiceNumber,
          input.vendorInvoiceRef?.trim() || null,
          input.subject?.trim() || null,
          issueDate,
          dueDate,
          input.currency || "EGP",
          subtotalAmount,
          discountType,
          discountValue,
          discountAmount,
          taxRate,
          taxAmount,
          adjustmentAmount,
          input.adjustmentLabel?.trim() || null,
          totalAmount,
          paidAmount,
          remainingAmount,
          input.paymentTermsSummary?.trim() || null,
          status,
          input.notes?.trim() || null,
          input.termsAndConditions?.trim() || null,
          input.attachmentName?.trim() || null,
          input.attachmentDataUrl || null,
          input.payableAccountCode?.trim() || null,
          input.expenseAccountCode?.trim() || null,
          input.adjustmentAccountCode?.trim() || null,
          input.createdByUserId ?? null,
        ],
      );

      if (paidAmount > 0 && !input.saveAsDraft) {
        await client.query(
          `INSERT INTO purchase_invoice_payments
            (id, purchase_invoice_id, company_id, amount, currency, payment_method, bank_account_code, reference_no, paid_at, notes, recorded_by_user_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9::date, $10, $11)`,
          [
            crypto.randomUUID(),
            invoiceId,
            input.companyId,
            paidAmount,
            input.currency || "EGP",
            input.paymentMethod || "bank_transfer",
            input.bankAccountCode?.trim() || null,
            input.paymentReferenceNo?.trim() || null,
            issueDate,
            input.markAsPaid
              ? "Full payment recorded on invoice issuance"
              : "Initial payment recorded on invoice creation",
            input.createdByUserId ?? null,
          ],
        );
      }

      await client.query("COMMIT");
      const created = await this.findPurchaseInvoiceById(invoiceId);
      return created!;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async issuePurchaseInvoice(
    invoiceId: string,
    companyId: string,
  ): Promise<import("./contracts/purchasing.ts").PurchaseInvoiceRecord | null> {
    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT * FROM purchase_invoices WHERE id = $1 AND company_id = $2`,
      [invoiceId, companyId],
    );
    const inv = res.rows[0];
    if (!inv) return null;
    if (String(inv.status) !== "draft") {
      return this.findPurchaseInvoiceById(invoiceId);
    }
    const total = Number(inv.total_amount || 0);
    const paid = Number(inv.paid_amount || 0);
    const rem = Math.max(0, Number((total - paid).toFixed(2)));
    const nextStatus =
      rem <= 0 && total > 0 ? "paid" : paid > 0 ? "partially_paid" : "unpaid";
    await this.pool.query(
      `UPDATE purchase_invoices SET status = $2, updated_at = NOW() WHERE id = $1`,
      [invoiceId, nextStatus],
    );
    return this.findPurchaseInvoiceById(invoiceId);
  }

  private mapBankAccountRow(
    row: Record<string, unknown>,
  ): import("./contracts/banking.ts").FinanceBankAccountRecord {
    return {
      id: String(row.id),
      companyId: String(row.company_id),
      branchId: row.branch_id ? String(row.branch_id) : null,
      accountType: row.account_type === "credit_card" ? "credit_card" : "bank",
      accountName: String(row.account_name),
      accountCode: row.account_code ? String(row.account_code) : null,
      currency: String(row.currency || "EGP"),
      accountNumber: row.account_number ? String(row.account_number) : null,
      bankName: row.bank_name ? String(row.bank_name) : null,
      bankIdentifierCode: row.bank_identifier_code ? String(row.bank_identifier_code) : null,
      description: row.description ? String(row.description) : null,
      isPrimary: Boolean(row.is_primary),
      isActive: row.is_active !== false,
      createdByUserId: row.created_by_user_id ? String(row.created_by_user_id) : null,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      updatedAt:
        row.updated_at instanceof Date
          ? row.updated_at.toISOString()
          : String(row.updated_at),
    };
  }

  async listBankAccounts(
    companyId: string,
    filter?: { accountType?: "bank" | "credit_card"; activeOnly?: boolean },
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord[]> {
    const conditions = ["company_id = $1"];
    const params: unknown[] = [companyId];
    if (filter?.accountType) {
      params.push(filter.accountType);
      conditions.push(`account_type = $${params.length}`);
    }
    if (filter?.activeOnly) {
      conditions.push(`is_active = TRUE`);
    }
    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT * FROM finance_bank_accounts WHERE ${conditions.join(" AND ")} ORDER BY is_primary DESC, created_at DESC`,
      params,
    );
    return res.rows.map((r) => this.mapBankAccountRow(r));
  }

  async createBankAccount(
    input: import("./contracts/banking.ts").CreateFinanceBankAccountInput,
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord> {
    const id = crypto.randomUUID();
    const isPrimary = input.accountType === "bank" ? Boolean(input.isPrimary) : false;
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      if (isPrimary) {
        await client.query(
          `UPDATE finance_bank_accounts SET is_primary = FALSE, updated_at = NOW() WHERE company_id = $1 AND is_primary = TRUE`,
          [input.companyId],
        );
      }
      const res = await client.query<Record<string, unknown>>(
        `INSERT INTO finance_bank_accounts (
          id, company_id, branch_id, account_type, account_name, account_code,
          currency, account_number, bank_name, bank_identifier_code, description,
          is_primary, is_active, created_by_user_id
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,TRUE,$13)
        RETURNING *`,
        [
          id,
          input.companyId,
          input.branchId ?? null,
          input.accountType,
          input.accountName,
          input.accountCode ?? null,
          input.currency,
          input.accountType === "bank" ? (input.accountNumber ?? null) : null,
          input.bankName ?? null,
          input.accountType === "bank" ? (input.bankIdentifierCode ?? null) : null,
          input.description ?? null,
          isPrimary,
          input.createdByUserId ?? null,
        ],
      );
      await client.query("COMMIT");
      return this.mapBankAccountRow(res.rows[0]!);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async updateBankAccount(
    companyId: string,
    accountId: string,
    input: import("./contracts/banking.ts").UpdateFinanceBankAccountInput,
  ): Promise<import("./contracts/banking.ts").FinanceBankAccountRecord | null> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const existingRes = await client.query<Record<string, unknown>>(
        `SELECT * FROM finance_bank_accounts WHERE id = $1 AND company_id = $2`,
        [accountId, companyId],
      );
      const existing = existingRes.rows[0];
      if (!existing) {
        await client.query("ROLLBACK");
        return null;
      }

      const nextType = input.accountType ?? (existing.account_type === "credit_card" ? "credit_card" : "bank");
      const nextPrimary =
        nextType === "credit_card"
          ? false
          : input.isPrimary !== undefined
            ? Boolean(input.isPrimary)
            : Boolean(existing.is_primary);

      if (nextPrimary) {
        await client.query(
          `UPDATE finance_bank_accounts SET is_primary = FALSE, updated_at = NOW() WHERE company_id = $1 AND id <> $2 AND is_primary = TRUE`,
          [companyId, accountId],
        );
      }

      const res = await client.query<Record<string, unknown>>(
        `UPDATE finance_bank_accounts
         SET account_type = $3,
             account_name = $4,
             account_code = $5,
             currency = $6,
             account_number = $7,
             bank_name = $8,
             bank_identifier_code = $9,
             description = $10,
             is_primary = $11,
             is_active = $12,
             updated_at = NOW()
         WHERE id = $1 AND company_id = $2
         RETURNING *`,
        [
          accountId,
          companyId,
          nextType,
          input.accountName ?? String(existing.account_name),
          input.accountCode !== undefined ? input.accountCode : (existing.account_code ? String(existing.account_code) : null),
          input.currency ?? String(existing.currency || "EGP"),
          nextType === "bank"
            ? (input.accountNumber !== undefined ? input.accountNumber : (existing.account_number ? String(existing.account_number) : null))
            : null,
          input.bankName !== undefined ? input.bankName : (existing.bank_name ? String(existing.bank_name) : null),
          nextType === "bank"
            ? (input.bankIdentifierCode !== undefined ? input.bankIdentifierCode : (existing.bank_identifier_code ? String(existing.bank_identifier_code) : null))
            : null,
          input.description !== undefined ? input.description : (existing.description ? String(existing.description) : null),
          nextPrimary,
          input.isActive !== undefined ? Boolean(input.isActive) : Boolean(existing.is_active !== false),
        ],
      );
      await client.query("COMMIT");
      return this.mapBankAccountRow(res.rows[0]!);
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async deleteBankAccount(companyId: string, accountId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM finance_bank_accounts WHERE id = $1 AND company_id = $2`,
      [accountId, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async getBankingOverview(
    companyId: string,
    options?: { days?: number; accountId?: string },
  ): Promise<import("./contracts/banking.ts").BankingOverviewResult> {
    const days = Math.min(365, Math.max(7, Number(options?.days ?? 30)));
    const companyRes = await this.pool.query<{ base_currency: string | null }>(
      `SELECT base_currency FROM companies WHERE id = $1`,
      [companyId],
    );
    let currency = companyRes.rows[0]?.base_currency || "EGP";

    let selectedAccountCode: string | null = null;
    let selectedBankName: string | null = null;
    let filterByAccount = false;

    if (options?.accountId && options.accountId !== "all") {
      const accRes = await this.pool.query<{
        currency: string;
        account_code: string | null;
        bank_name: string | null;
        account_name: string;
      }>(
        `SELECT currency, account_code, bank_name, account_name FROM finance_bank_accounts WHERE id = $1 AND company_id = $2`,
        [options.accountId, companyId],
      );
      if (accRes.rows[0]) {
        filterByAccount = true;
        currency = accRes.rows[0].currency || currency;
        selectedAccountCode = accRes.rows[0].account_code;
        selectedBankName = accRes.rows[0].bank_name || accRes.rows[0].account_name;
      }
    }

    const voucherRes = await this.pool.query<{
      payment_date: string | Date;
      voucher_type: string;
      payment_method: string;
      amount: string | number;
      bank_name: string | null;
    }>(
      `SELECT payment_date::text AS payment_date, voucher_type, payment_method, amount, bank_name
       FROM contract_vouchers
       WHERE company_id = $1`,
      [companyId],
    );

    const poPayRes = await this.pool.query<{
      paid_at: string | Date;
      payment_method: string;
      paid_from_account_code: string | null;
      amount: string | number;
    }>(
      `SELECT paid_at::text AS paid_at, payment_method, paid_from_account_code, amount
       FROM purchase_invoice_payments
       WHERE company_id = $1`,
      [companyId],
    );

    const endDate = new Date();
    endDate.setUTCHours(0, 0, 0, 0);
    const startDate = new Date(endDate);
    startDate.setUTCDate(startDate.getUTCDate() - (days - 1));
    const startYmd = startDate.toISOString().slice(0, 10);

    let baselineCash = 0;
    let baselineBank = 0;
    const dailyCashDelta = new Map<string, number>();
    const dailyBankDelta = new Map<string, number>();

    for (const row of voucherRes.rows) {
      const ymd = String(row.payment_date).slice(0, 10);
      const amt = Number(row.amount || 0);
      const signed = row.voucher_type === "receipt" ? amt : -amt;
      const isCash = row.payment_method === "cash";

      if (filterByAccount) {
        if (isCash) continue;
        const bName = (row.bank_name || "").trim().toLowerCase();
        if (!selectedBankName || !bName || !bName.includes(selectedBankName.trim().toLowerCase())) {
          continue;
        }
      }

      if (ymd < startYmd) {
        if (isCash) baselineCash += signed;
        else baselineBank += signed;
      } else {
        if (isCash) dailyCashDelta.set(ymd, (dailyCashDelta.get(ymd) ?? 0) + signed);
        else dailyBankDelta.set(ymd, (dailyBankDelta.get(ymd) ?? 0) + signed);
      }
    }

    for (const row of poPayRes.rows) {
      const ymd = String(row.paid_at).slice(0, 10);
      const amt = -Number(row.amount || 0);
      const isCash =
        row.payment_method === "cash" ||
        Boolean(row.paid_from_account_code && row.paid_from_account_code.startsWith("110"));

      if (filterByAccount) {
        if (isCash) continue;
        if (!selectedAccountCode || row.paid_from_account_code !== selectedAccountCode) {
          continue;
        }
      }

      if (ymd < startYmd) {
        if (isCash) baselineCash += amt;
        else baselineBank += amt;
      } else {
        if (isCash) dailyCashDelta.set(ymd, (dailyCashDelta.get(ymd) ?? 0) + amt);
        else dailyBankDelta.set(ymd, (dailyBankDelta.get(ymd) ?? 0) + amt);
      }
    }

    const series: import("./contracts/banking.ts").BankingOverviewPoint[] = [];
    let runningCash = baselineCash;
    let runningBank = baselineBank;

    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setUTCDate(startDate.getUTCDate() + i);
      const ymd = d.toISOString().slice(0, 10);
      runningCash = Number((runningCash + (dailyCashDelta.get(ymd) ?? 0)).toFixed(2));
      runningBank = Number((runningBank + (dailyBankDelta.get(ymd) ?? 0)).toFixed(2));
      series.push({
        date: ymd,
        cashInHand: runningCash,
        bankBalance: runningBank,
      });
    }

    return {
      currency,
      cashInHand: runningCash,
      bankBalance: runningBank,
      days,
      series,
    };
  }

  private mapChartAccountRow(
    row: Record<string, unknown>,
  ): import("./contracts/coa.ts").FinanceChartAccountRecord {
    return {
      id: String(row.id),
      companyId: String(row.company_id),
      accountCategory: String(row.account_category) as import("./contracts/coa.ts").ChartAccountCategory,
      accountType: String(row.account_type),
      accountName: String(row.account_name),
      accountCode: row.account_code ? String(row.account_code) : null,
      parentAccountId: row.parent_account_id ? String(row.parent_account_id) : null,
      parentAccountName: row.parent_account_name ? String(row.parent_account_name) : null,
      description: row.description ? String(row.description) : null,
      isSubAccount: Boolean(row.is_sub_account),
      isWatchlist: Boolean(row.is_watchlist),
      isSystem: Boolean(row.is_system),
      isActive: row.is_active !== false,
      createdByUserId: row.created_by_user_id ? String(row.created_by_user_id) : null,
      createdAt:
        row.created_at instanceof Date
          ? row.created_at.toISOString()
          : String(row.created_at),
      updatedAt:
        row.updated_at instanceof Date
          ? row.updated_at.toISOString()
          : String(row.updated_at),
    };
  }

  async listChartAccounts(
    companyId: string,
    filter?: { category?: import("./contracts/coa.ts").ChartAccountCategory; activeOnly?: boolean },
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord[]> {
    const existingRows = await this.pool.query<{ account_code: string | null; account_name: string }>(
      `SELECT account_code, account_name FROM finance_chart_of_accounts WHERE company_id = $1`,
      [companyId],
    );
    const existingCodes = new Set(existingRows.rows.map((r) => r.account_code).filter(Boolean));
    const existingNames = new Set(existingRows.rows.map((r) => r.account_name.toLowerCase()));

    const starter: Array<{
      cat: import("./contracts/coa.ts").ChartAccountCategory;
      type: string;
      name: string;
      code: string;
      sys: boolean;
    }> = [
      // Assets
      { cat: "asset", type: "cash", name: "Petty Cash", code: "1101", sys: true },
      { cat: "asset", type: "cash", name: "Undeposited Funds", code: "1105", sys: true },
      { cat: "asset", type: "bank", name: "Main Operating Bank", code: "1110", sys: false },
      { cat: "asset", type: "accounts_receivable", name: "Accounts Receivable", code: "1150", sys: true },
      { cat: "asset", type: "other_current_asset", name: "Advance Tax", code: "1210", sys: true },
      { cat: "asset", type: "other_current_asset", name: "Prepaid Expenses", code: "1220", sys: false },
      { cat: "asset", type: "other_current_asset", name: "Employee Advance", code: "1230", sys: true },
      { cat: "asset", type: "stock", name: "Inventory Asset", code: "1400", sys: true },
      { cat: "asset", type: "fixed_asset", name: "Fleet Vehicles (Fixed Asset)", code: "1510", sys: true },
      { cat: "asset", type: "fixed_asset", name: "Furniture and Equipment", code: "1520", sys: false },
      // Liabilities
      { cat: "liability", type: "accounts_payable", name: "Accounts Payable (Vendors)", code: "2110", sys: true },
      { cat: "liability", type: "other_current_liability", name: "Tax Payable", code: "2130", sys: true },
      { cat: "liability", type: "other_current_liability", name: "Employee Reimbursements", code: "2140", sys: true },
      { cat: "liability", type: "other_current_liability", name: "Unearned Revenue", code: "2150", sys: true },
      { cat: "liability", type: "other_current_liability", name: "Opening Balance Adjustments", code: "2190", sys: true },
      // Equity
      { cat: "equity", type: "equity", name: "Owner's Equity", code: "3100", sys: true },
      { cat: "equity", type: "equity", name: "Retained Earnings", code: "3200", sys: true },
      { cat: "equity", type: "equity", name: "Drawings", code: "3300", sys: true },
      { cat: "equity", type: "equity", name: "Opening Balance Offset", code: "3900", sys: true },
      // Income
      { cat: "income", type: "income", name: "Rental Revenue", code: "4100", sys: true },
      { cat: "income", type: "income", name: "General Income", code: "4110", sys: true },
      { cat: "income", type: "income", name: "Late Fee Income", code: "4120", sys: true },
      { cat: "income", type: "income", name: "Other Charges", code: "4130", sys: true },
      { cat: "income", type: "income", name: "Discount", code: "4190", sys: true },
      { cat: "income", type: "other_income", name: "Purchase Discounts & Rebates", code: "4290", sys: false },
      // Expenses
      { cat: "expense", type: "cost_of_goods_sold", name: "Vehicle Purchases", code: "5110", sys: true },
      { cat: "expense", type: "expense", name: "Fleet Operating & Maintenance", code: "5120", sys: false },
      { cat: "expense", type: "expense", name: "Repairs and Maintenance", code: "5125", sys: false },
      { cat: "expense", type: "expense", name: "Automobile Expense", code: "5130", sys: false },
      { cat: "expense", type: "expense", name: "Licensing & Insurance Fees", code: "5210", sys: false },
      { cat: "expense", type: "other_expense", name: "Admin, Freight & Adjustments", code: "5290", sys: false },
      { cat: "expense", type: "expense", name: "Salaries and Employee Wages", code: "5310", sys: false },
      { cat: "expense", type: "expense", name: "Rent Expense", code: "5320", sys: false },
      { cat: "expense", type: "expense", name: "Office Supplies", code: "5330", sys: false },
      { cat: "expense", type: "expense", name: "Advertising And Marketing", code: "5340", sys: false },
      { cat: "expense", type: "expense", name: "Bank Fees and Charges", code: "5410", sys: true },
      { cat: "expense", type: "expense", name: "Depreciation Expense", code: "5420", sys: false },
      { cat: "expense", type: "expense", name: "Bad Debt", code: "5430", sys: true },
      { cat: "expense", type: "other_expense", name: "Exchange Gain or Loss", code: "5490", sys: true },
    ];

    if (existingRows.rows.length === 0) {
      for (const s of starter) {
        await this.pool.query(
          `INSERT INTO finance_chart_of_accounts (
            id, company_id, account_category, account_type, account_name, account_code, is_system, is_active
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)`,
          [crypto.randomUUID(), companyId, s.cat, s.type, s.name, s.code, s.sys],
        );
      }
    } else {
      for (const s of starter) {
        if (!existingCodes.has(s.code) && !existingNames.has(s.name.toLowerCase())) {
          await this.pool.query(
            `INSERT INTO finance_chart_of_accounts (
              id, company_id, account_category, account_type, account_name, account_code, is_system, is_active
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,TRUE)`,
            [crypto.randomUUID(), companyId, s.cat, s.type, s.name, s.code, s.sys],
          );
        }
      }
    }

    const conditions = ["c.company_id = $1"];
    const params: unknown[] = [companyId];
    if (filter?.category) {
      params.push(filter.category);
      conditions.push(`c.account_category = $${params.length}`);
    }
    if (filter?.activeOnly) {
      conditions.push(`c.is_active = TRUE`);
    }

    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT c.*, p.account_name AS parent_account_name
       FROM finance_chart_of_accounts c
       LEFT JOIN finance_chart_of_accounts p ON p.id = c.parent_account_id
       WHERE ${conditions.join(" AND ")}
       ORDER BY
         CASE c.account_category
           WHEN 'asset' THEN 1
           WHEN 'liability' THEN 2
           WHEN 'equity' THEN 3
           WHEN 'income' THEN 4
           WHEN 'expense' THEN 5
           ELSE 6
         END,
         COALESCE(c.account_code, ''),
         c.account_name`,
      params,
    );
    return res.rows.map((r) => this.mapChartAccountRow(r));
  }

  async createChartAccount(
    input: import("./contracts/coa.ts").CreateFinanceChartAccountInput,
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord> {
    const id = crypto.randomUUID();
    const isSub = Boolean(input.isSubAccount && input.parentAccountId);
    await this.pool.query(
      `INSERT INTO finance_chart_of_accounts (
        id, company_id, account_category, account_type, account_name, account_code,
        parent_account_id, description, is_sub_account, is_watchlist, is_system, is_active, created_by_user_id
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,FALSE,TRUE,$11)`,
      [
        id,
        input.companyId,
        input.accountCategory,
        input.accountType,
        input.accountName,
        input.accountCode ?? null,
        isSub ? (input.parentAccountId ?? null) : null,
        input.description ?? null,
        isSub,
        Boolean(input.isWatchlist),
        input.createdByUserId ?? null,
      ],
    );
    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT c.*, p.account_name AS parent_account_name
       FROM finance_chart_of_accounts c
       LEFT JOIN finance_chart_of_accounts p ON p.id = c.parent_account_id
       WHERE c.id = $1`,
      [id],
    );
    return this.mapChartAccountRow(res.rows[0]!);
  }

  async updateChartAccount(
    companyId: string,
    accountId: string,
    input: import("./contracts/coa.ts").UpdateFinanceChartAccountInput,
  ): Promise<import("./contracts/coa.ts").FinanceChartAccountRecord | null> {
    const existingRes = await this.pool.query<Record<string, unknown>>(
      `SELECT * FROM finance_chart_of_accounts WHERE id = $1 AND company_id = $2`,
      [accountId, companyId],
    );
    const existing = existingRes.rows[0];
    if (!existing) return null;

    const nextIsSub =
      input.isSubAccount !== undefined ? Boolean(input.isSubAccount) : Boolean(existing.is_sub_account);
    const nextParentId = nextIsSub
      ? (input.parentAccountId !== undefined
          ? input.parentAccountId
          : existing.parent_account_id
            ? String(existing.parent_account_id)
            : null)
      : null;

    await this.pool.query(
      `UPDATE finance_chart_of_accounts
       SET account_category = $3,
           account_type = $4,
           account_name = $5,
           account_code = $6,
           parent_account_id = $7,
           description = $8,
           is_sub_account = $9,
           is_watchlist = $10,
           is_active = $11,
           updated_at = NOW()
       WHERE id = $1 AND company_id = $2`,
      [
        accountId,
        companyId,
        input.accountCategory ?? String(existing.account_category),
        input.accountType ?? String(existing.account_type),
        input.accountName ?? String(existing.account_name),
        input.accountCode !== undefined
          ? input.accountCode
          : existing.account_code
            ? String(existing.account_code)
            : null,
        nextParentId,
        input.description !== undefined
          ? input.description
          : existing.description
            ? String(existing.description)
            : null,
        Boolean(nextIsSub && nextParentId),
        input.isWatchlist !== undefined ? Boolean(input.isWatchlist) : Boolean(existing.is_watchlist),
        input.isActive !== undefined ? Boolean(input.isActive) : Boolean(existing.is_active !== false),
      ],
    );

    const res = await this.pool.query<Record<string, unknown>>(
      `SELECT c.*, p.account_name AS parent_account_name
       FROM finance_chart_of_accounts c
       LEFT JOIN finance_chart_of_accounts p ON p.id = c.parent_account_id
       WHERE c.id = $1`,
      [accountId],
    );
    return this.mapChartAccountRow(res.rows[0]!);
  }

  async deleteChartAccount(companyId: string, accountId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM finance_chart_of_accounts WHERE id = $1 AND company_id = $2 AND is_system = FALSE`,
      [accountId, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async getChartAccountDetail(
    companyId: string,
    accountId: string,
  ): Promise<import("./contracts/coa.ts").ChartAccountDetailResult | null> {
    const accRes = await this.pool.query<Record<string, unknown>>(
      `SELECT c.*, p.account_name AS parent_account_name
       FROM finance_chart_of_accounts c
       LEFT JOIN finance_chart_of_accounts p ON p.id = c.parent_account_id
       WHERE c.id = $1 AND c.company_id = $2`,
      [accountId, companyId],
    );
    const accRow = accRes.rows[0];
    if (!accRow) return null;
    const account = this.mapChartAccountRow(accRow);

    const companyRes = await this.pool.query<{ base_currency: string | null }>(
      `SELECT base_currency FROM companies WHERE id = $1`,
      [companyId],
    );
    const baseCurrency = companyRes.rows[0]?.base_currency || "EGP";

    const transactions: import("./contracts/coa.ts").ChartAccountTransactionRecord[] = [];
    const code = account.accountCode?.trim() || "";

    if (code) {
      const invRes = await this.pool.query<{
        id: string;
        invoice_number: string;
        issue_date: string | Date;
        currency: string;
        total_amount: string | number;
        adjustment_amount: string | number;
        status: string;
        subject: string | null;
        vendor_name: string | null;
        expense_account_code: string | null;
        payable_account_code: string | null;
        adjustment_account_code: string | null;
      }>(
        `SELECT pi.id, pi.invoice_number, pi.issue_date::text AS issue_date, pi.currency,
                pi.total_amount, pi.adjustment_amount, pi.status, pi.subject,
                v.name AS vendor_name,
                pi.expense_account_code, pi.payable_account_code, pi.adjustment_account_code
         FROM purchase_invoices pi
         LEFT JOIN vendors v ON v.id = pi.vendor_id
         WHERE pi.company_id = $1
           AND (
             pi.expense_account_code = $2
             OR pi.payable_account_code = $2
             OR pi.adjustment_account_code = $2
           )
         ORDER BY pi.issue_date DESC, pi.created_at DESC`,
        [companyId, code],
      );

      for (const inv of invRes.rows) {
        const ymd = String(inv.issue_date).slice(0, 10);
        const total = Number(inv.total_amount || 0);
        const adj = Number(inv.adjustment_amount || 0);
        const baseExp = Math.max(0, Number((total - adj).toFixed(2)));
        const cur = inv.currency || baseCurrency;

        if (inv.expense_account_code === code && baseExp > 0) {
          transactions.push({
            id: `${inv.id}-exp`,
            date: ymd,
            entryType: "purchase_invoice",
            referenceNumber: inv.invoice_number,
            partyName: inv.vendor_name,
            description: inv.subject,
            debit: baseExp,
            credit: 0,
            currency: cur,
            status: inv.status,
          });
        }
        if (inv.payable_account_code === code && total > 0) {
          transactions.push({
            id: `${inv.id}-pay`,
            date: ymd,
            entryType: "invoice_payable",
            referenceNumber: inv.invoice_number,
            partyName: inv.vendor_name,
            description: inv.subject,
            debit: 0,
            credit: total,
            currency: cur,
            status: inv.status,
          });
        }
        if (inv.adjustment_account_code === code && adj !== 0) {
          transactions.push({
            id: `${inv.id}-adj`,
            date: ymd,
            entryType: "invoice_adjustment",
            referenceNumber: inv.invoice_number,
            partyName: inv.vendor_name,
            description: inv.subject,
            debit: adj > 0 ? adj : 0,
            credit: adj < 0 ? Math.abs(adj) : 0,
            currency: cur,
            status: inv.status,
          });
        }
      }

      const payRes = await this.pool.query<{
        id: string;
        paid_at: string | Date;
        amount: string | number;
        currency: string;
        payment_method: string;
        reference_no: string | null;
        paid_from_account_code: string | null;
        invoice_number: string;
        vendor_name: string | null;
        payable_account_code: string | null;
      }>(
        `SELECT pip.id, pip.paid_at::text AS paid_at, pip.amount, pip.currency,
                pip.payment_method, pip.reference_no, pip.paid_from_account_code,
                pi.invoice_number, v.name AS vendor_name, pi.payable_account_code
         FROM purchase_invoice_payments pip
         JOIN purchase_invoices pi ON pi.id = pip.purchase_invoice_id
         LEFT JOIN vendors v ON v.id = pi.vendor_id
         WHERE pip.company_id = $1
           AND (
             pip.paid_from_account_code = $2
             OR pi.payable_account_code = $2
             OR ($2 = '1101' AND pip.payment_method = 'cash' AND pip.paid_from_account_code IS NULL)
           )
         ORDER BY pip.paid_at DESC, pip.created_at DESC`,
        [companyId, code],
      );

      for (const p of payRes.rows) {
        const ymd = String(p.paid_at).slice(0, 10);
        const amt = Number(p.amount || 0);
        const cur = p.currency || baseCurrency;
        const isPaidFrom =
          p.paid_from_account_code === code ||
          (code === "1101" && p.payment_method === "cash" && !p.paid_from_account_code);

        if (isPaidFrom && amt > 0) {
          transactions.push({
            id: `${p.id}-out`,
            date: ymd,
            entryType: "invoice_payment",
            referenceNumber: p.reference_no || p.invoice_number,
            partyName: p.vendor_name,
            description: `${p.invoice_number} (${p.payment_method})`,
            debit: 0,
            credit: amt,
            currency: cur,
            status: "paid",
          });
        }
        if (p.payable_account_code === code && amt > 0) {
          transactions.push({
            id: `${p.id}-settle`,
            date: ymd,
            entryType: "invoice_payment",
            referenceNumber: p.reference_no || p.invoice_number,
            partyName: p.vendor_name,
            description: `${p.invoice_number} (${p.payment_method})`,
            debit: amt,
            credit: 0,
            currency: cur,
            status: "paid",
          });
        }
      }
    }

    transactions.sort((a, b) => b.date.localeCompare(a.date));

    const totalDebit = Number(
      transactions.reduce((sum, t) => sum + t.debit, 0).toFixed(2),
    );
    const totalCredit = Number(
      transactions.reduce((sum, t) => sum + t.credit, 0).toFixed(2),
    );

    const net =
      account.accountCategory === "asset" || account.accountCategory === "expense"
        ? Number((totalDebit - totalCredit).toFixed(2))
        : Number((totalCredit - totalDebit).toFixed(2));
    const balanceSide: "Dr" | "Cr" =
      account.accountCategory === "asset" || account.accountCategory === "expense"
        ? net >= 0
          ? "Dr"
          : "Cr"
        : net >= 0
          ? "Cr"
          : "Dr";

    return {
      account,
      currency: baseCurrency,
      closingBalance: Math.abs(net),
      balanceSide,
      totalDebit,
      totalCredit,
      transactions,
    };
  }

  async updatePurchaseOrderStatus(
    poId: string,
    status: PurchaseOrderStatus,
    approvedByUserId?: string,
  ): Promise<PurchaseOrderRecord | null> {
    await this.pool.query(
      `UPDATE purchase_orders
       SET status = $2::varchar,
           approved_by_user_id = CASE WHEN $2::text = 'approved' THEN $3::uuid ELSE approved_by_user_id END,
           approved_at = CASE WHEN $2::text = 'approved' THEN NOW() ELSE approved_at END,
           updated_at = NOW()
       WHERE id = $1`,
      [poId, status, approvedByUserId ?? null],
    );
    await this.pool.query(
      `UPDATE purchase_invoices
       SET status = CASE
             WHEN $2::text = 'cancelled' THEN 'cancelled'
             WHEN $2::text IN ('draft', 'pending_approval') THEN 'pending_approval'
             WHEN remaining_amount <= 0 AND total_amount > 0 THEN 'paid'
             WHEN paid_amount > 0 THEN 'partially_paid'
             ELSE 'unpaid'
           END,
           updated_at = NOW()
       WHERE purchase_order_id = $1`,
      [poId, status],
    );
    return this.findPurchaseOrderById(poId);
  }

  async receiveVehicleFromPo(
    input: ReceiveVehicleFromPoInput,
  ): Promise<{ vehicle: FleetVehicleRecord; po: PurchaseOrderRecord }> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");

      const poRes = await client.query<DbPurchaseOrderRow>(
        `SELECT * FROM purchase_orders WHERE id = $1 FOR UPDATE`,
        [input.purchaseOrderId],
      );
      const poRow = poRes.rows[0];
      if (!poRow) throw new Error("Purchase order not found");

      const itemRes = await client.query<DbPurchaseOrderItemRow>(
        `SELECT * FROM purchase_order_items WHERE id = $1 AND purchase_order_id = $2 FOR UPDATE`,
        [input.itemId, input.purchaseOrderId],
      );
      const itemRow = itemRes.rows[0];
      if (!itemRow) throw new Error("Purchase order line item not found");
      if (itemRow.received_count >= itemRow.quantity) {
        throw new Error("All vehicles for this purchase line have already been received");
      }

      // Inherit existing variant-level pricing if new vehicle doesn't specify rates
      const existingVariantPriceRes = await client.query<{
        daily_rate_1_to_2: string | number;
        daily_rate_3_to_7: string | number;
        daily_rate_8_plus: string | number;
        damage_excess: string | number;
        mileage_policy: "unlimited" | "limited";
        daily_km_limit: number;
        extra_km_rate: string | number;
        photo_url: string | null;
        location_type: string | null;
        fuel_policy: string | null;
        instant_confirmation: boolean | null;
        description: string | null;
        delivery_policy: string | null;
        inclusions: string[] | null;
        seats: number | null;
        doors: number | null;
        air_conditioning: boolean | null;
        fuel_type: string | null;
        luggage_capacity: string | null;
        transmission: string | null;
      }>(
        `SELECT daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
                mileage_policy, daily_km_limit, extra_km_rate,
                photo_url, location_type, fuel_policy, instant_confirmation, description,
                delivery_policy, inclusions, seats, doors, air_conditioning, fuel_type,
                luggage_capacity, transmission
         FROM fleet_vehicles
         WHERE company_id = $1 AND variant_id = $2
         ORDER BY (daily_rate_1_to_2 > 0 OR daily_rate_3_to_7 > 0 OR daily_rate_8_plus > 0) DESC,
                  (photo_url IS NOT NULL OR COALESCE(array_length(inclusions, 1), 0) > 0) DESC,
                  (branch_id = $3) DESC NULLS LAST,
                  updated_at DESC
         LIMIT 1`,
        [poRow.company_id, itemRow.variant_id, input.branchId ?? null],
      );
      const inheritedPricing = existingVariantPriceRes.rows[0];
      const variantDefaultsRes = await client.query<{
        daily_rate_1_to_2: string | null;
        daily_rate_3_to_7: string | null;
        daily_rate_8_plus: string | null;
        damage_excess: string | null;
        mileage_policy: "unlimited" | "limited" | null;
        daily_km_limit: number | null;
        extra_km_rate: string | null;
        photo_url: string | null;
      }>(
        `SELECT daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
                mileage_policy, daily_km_limit, extra_km_rate, photo_url
         FROM vehicle_variants WHERE id = $1 AND company_id = $2`,
        [itemRow.variant_id, poRow.company_id],
      );
      const variantDefaults = variantDefaultsRes.rows[0];
      const mergedInherited = inheritedPricing
        ? {
            ...inheritedPricing,
            daily_rate_1_to_2:
              Number(inheritedPricing.daily_rate_1_to_2) > 0
                ? inheritedPricing.daily_rate_1_to_2
                : (variantDefaults?.daily_rate_1_to_2 ?? "0"),
            daily_rate_3_to_7:
              Number(inheritedPricing.daily_rate_3_to_7) > 0
                ? inheritedPricing.daily_rate_3_to_7
                : (variantDefaults?.daily_rate_3_to_7 ?? "0"),
            daily_rate_8_plus:
              Number(inheritedPricing.daily_rate_8_plus) > 0
                ? inheritedPricing.daily_rate_8_plus
                : (variantDefaults?.daily_rate_8_plus ?? "0"),
            damage_excess:
              Number(inheritedPricing.damage_excess) > 0
                ? inheritedPricing.damage_excess
                : (variantDefaults?.damage_excess ?? "0"),
            mileage_policy: inheritedPricing.mileage_policy ?? variantDefaults?.mileage_policy ?? "unlimited",
            daily_km_limit:
              inheritedPricing.daily_km_limit != null && Number(inheritedPricing.daily_km_limit) > 0
                ? inheritedPricing.daily_km_limit
                : (variantDefaults?.daily_km_limit ?? 0),
            extra_km_rate:
              Number(inheritedPricing.extra_km_rate) > 0
                ? inheritedPricing.extra_km_rate
                : (variantDefaults?.extra_km_rate ?? "0"),
            photo_url: inheritedPricing.photo_url ?? variantDefaults?.photo_url ?? null,
          }
        : variantDefaults
          ? {
              daily_rate_1_to_2: variantDefaults.daily_rate_1_to_2 ?? "0",
              daily_rate_3_to_7: variantDefaults.daily_rate_3_to_7 ?? "0",
              daily_rate_8_plus: variantDefaults.daily_rate_8_plus ?? "0",
              damage_excess: variantDefaults.damage_excess ?? "0",
              mileage_policy: variantDefaults.mileage_policy ?? "unlimited",
              daily_km_limit: variantDefaults.daily_km_limit ?? 0,
              extra_km_rate: variantDefaults.extra_km_rate ?? "0",
              photo_url: variantDefaults.photo_url ?? null,
              location_type: null,
              fuel_policy: null,
              instant_confirmation: null,
              description: null,
              delivery_policy: null,
              inclusions: null,
              seats: null,
              doors: null,
              air_conditioning: null,
              fuel_type: null,
              luggage_capacity: null,
              transmission: null,
            }
          : undefined;

      // Inherit the pre-assigned Asset ID from the PO Variant item (or allocate next sequential ID if missing)
      const vehicleId = crypto.randomUUID();
      let assetCode = itemRow.asset_code?.trim() || "";
      if (assetCode) {
        const collisionRes = await client.query<{ id: string }>(
          `SELECT id FROM fleet_vehicles WHERE company_id = $1 AND asset_code = $2 LIMIT 1`,
          [poRow.company_id, assetCode],
        );
        if (collisionRes.rows.length > 0) {
          assetCode = "";
        }
      }
      if (!assetCode) {
        const nextSeq = (await this.getMaxCompanyAssetSeq(client, poRow.company_id)) + 1;
        assetCode = String(nextSeq).padStart(4, "0");
      }
      const vehicleRes = await client.query<DbFleetVehicleRow>(
        `INSERT INTO fleet_vehicles
          (id, asset_code, company_id, branch_id, variant_id, purchase_order_id, vin, license_plate,
           key_number, color, mileage_odometer, status, notes,
           photo_url, location_type, fuel_policy, instant_confirmation, description, delivery_policy,
           daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
           mileage_policy, daily_km_limit, extra_km_rate, inclusions,
         seats, doors, air_conditioning, fuel_type, luggage_capacity, transmission,
         is_bookable, published_to_fleet_at, in_service_date, created_by_user_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'available', $12,
                 $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32,
                 $33, CASE WHEN $33 THEN NOW() ELSE NULL END, COALESCE($34::date, CURRENT_DATE), $35)
         RETURNING *`,
        [
          vehicleId,
          assetCode,
          poRow.company_id,
          input.branchId ?? null,
          itemRow.variant_id,
          poRow.id,
          input.vin.trim().toUpperCase(),
          input.licensePlate.trim().toUpperCase(),
          input.keyNumber?.trim() || null,
          input.color.trim(),
          input.mileageOdometer ?? 0,
          input.notes?.trim() || null,
          input.photoUrl?.trim() || inheritedPricing?.photo_url || null,
          input.locationType ?? inheritedPricing?.location_type ?? "airport_terminal",
          input.fuelPolicy ?? inheritedPricing?.fuel_policy ?? "full_to_full",
          input.instantConfirmation ?? inheritedPricing?.instant_confirmation ?? false,
          input.description?.trim() || inheritedPricing?.description || null,
          input.deliveryPolicy?.trim() || inheritedPricing?.delivery_policy || null,
          (input.dailyRate1to2 && input.dailyRate1to2 > 0)
            ? input.dailyRate1to2
            : (mergedInherited ? Number(mergedInherited.daily_rate_1_to_2) : 0),
          (input.dailyRate3to7 && input.dailyRate3to7 > 0)
            ? input.dailyRate3to7
            : (mergedInherited ? Number(mergedInherited.daily_rate_3_to_7) : 0),
          (input.dailyRate8Plus && input.dailyRate8Plus > 0)
            ? input.dailyRate8Plus
            : (mergedInherited ? Number(mergedInherited.daily_rate_8_plus) : 0),
          (input.damageExcess && input.damageExcess > 0)
            ? input.damageExcess
            : (mergedInherited ? Number(mergedInherited.damage_excess) : 0),
          input.mileagePolicy ?? mergedInherited?.mileage_policy ?? "unlimited",
          input.dailyKmLimit ?? mergedInherited?.daily_km_limit ?? 0,
          input.extraKmRate ?? (mergedInherited ? Number(mergedInherited.extra_km_rate) : 0),
          (input.inclusions && input.inclusions.length > 0)
            ? input.inclusions
            : (mergedInherited?.inclusions ?? []),
          input.seats ?? mergedInherited?.seats ?? 5,
          input.doors ?? mergedInherited?.doors ?? 4,
          input.airConditioning !== undefined
            ? input.airConditioning
            : (mergedInherited?.air_conditioning ?? true),
          input.fuelType ?? mergedInherited?.fuel_type ?? "petrol",
          input.luggageCapacity ?? mergedInherited?.luggage_capacity ?? "2 Bags",
          input.transmission ?? mergedInherited?.transmission ?? "automatic",
          Boolean(input.isBookable),
          input.inServiceDate ?? null,
          input.createdByUserId ?? null,
        ],
      );

      const resolvedInsProvider =
        input.insuranceProviderName?.trim() ||
        (input.insuranceCompanyId ? "Insurance Provider" : null);
      if (resolvedInsProvider && input.insuranceExpiry) {
        await client.query(
          `INSERT INTO vehicle_insurance_policies
            (company_id, vehicle_id, insurance_company_id, provider_name, policy_number,
             coverage_type, premium_amount, deductible_amount, start_date, expiry_date, status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, 0, COALESCE($8::date, CURRENT_DATE), $9::date, 'active')`,
          [
            poRow.company_id,
            vehicleId,
            input.insuranceCompanyId ?? null,
            resolvedInsProvider,
            input.insurancePolicyNumber?.trim() || `POL-${input.licensePlate.trim().toUpperCase()}`,
            input.insuranceCoverageType || "comprehensive",
            Number(input.insurancePremiumAmount ?? 0),
            input.insuranceStartDate ?? input.inServiceDate ?? null,
            input.insuranceExpiry,
          ],
        );
      }

      // Increment received_count
      await client.query(
        `UPDATE purchase_order_items SET received_count = received_count + 1 WHERE id = $1`,
        [input.itemId],
      );

      // Check total received
      const totalRes = await client.query(
        `SELECT SUM(quantity)::int as total_qty, SUM(received_count)::int as total_rcv
         FROM purchase_order_items WHERE purchase_order_id = $1`,
        [input.purchaseOrderId],
      );
      const totalQty = totalRes.rows[0]?.total_qty ?? 0;
      const totalRcv = totalRes.rows[0]?.total_rcv ?? 0;

      const nextStatus: PurchaseOrderStatus =
        totalRcv >= totalQty ? "completed" : "partially_received";

      await client.query(
        `UPDATE purchase_orders SET status = $2, updated_at = NOW() WHERE id = $1`,
        [input.purchaseOrderId, nextStatus],
      );

      await client.query("COMMIT");

      const vehicle = mapFleetVehicleRow(vehicleRes.rows[0]!);
      const po = await this.findPurchaseOrderById(input.purchaseOrderId);
      return { vehicle, po: po! };
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  // --- Phase 5: Fleet Vehicles Asset Register ---
  async createFleetVehicle(
    input: CreateFleetVehicleInput,
  ): Promise<FleetVehicleRecord> {
    const id = input.id ?? crypto.randomUUID();
    let assetCode = input.assetCode?.trim() || "";
    if (!assetCode) {
      const nextSeq = (await this.getMaxCompanyAssetSeq(this.pool, input.companyId)) + 1;
      assetCode = String(nextSeq).padStart(4, "0");
    }
    const hasExplicitPricing =
      (input.dailyRate1to2 ?? 0) > 0 ||
      (input.dailyRate3to7 ?? 0) > 0 ||
      (input.dailyRate8Plus ?? 0) > 0;
    const inheritedPricingRes = await this.pool.query<{
      daily_rate_1_to_2: string | number;
      daily_rate_3_to_7: string | number;
      daily_rate_8_plus: string | number;
      damage_excess: string | number;
      mileage_policy: "unlimited" | "limited";
      daily_km_limit: number;
      extra_km_rate: string | number;
      photo_url: string | null;
      location_type: string | null;
      fuel_policy: string | null;
      instant_confirmation: boolean | null;
      description: string | null;
      delivery_policy: string | null;
      inclusions: string[] | null;
      seats: number | null;
      doors: number | null;
      air_conditioning: boolean | null;
      fuel_type: string | null;
      luggage_capacity: string | null;
      transmission: string | null;
    }>(
      `SELECT daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
              mileage_policy, daily_km_limit, extra_km_rate,
              photo_url, location_type, fuel_policy, instant_confirmation, description,
              delivery_policy, inclusions, seats, doors, air_conditioning, fuel_type,
              luggage_capacity, transmission
       FROM fleet_vehicles
       WHERE company_id = $1 AND variant_id = $2
       ORDER BY (daily_rate_1_to_2 > 0 OR daily_rate_3_to_7 > 0 OR daily_rate_8_plus > 0) DESC,
                (photo_url IS NOT NULL OR COALESCE(array_length(inclusions, 1), 0) > 0) DESC,
                (branch_id = $3) DESC NULLS LAST,
                updated_at DESC
       LIMIT 1`,
      [input.companyId, input.variantId, input.branchId ?? null],
    );
    const inheritedPricing = inheritedPricingRes.rows[0];
    const variantDefaultsRes = await this.pool.query<{
      daily_rate_1_to_2: string | null;
      daily_rate_3_to_7: string | null;
      daily_rate_8_plus: string | null;
      damage_excess: string | null;
      mileage_policy: "unlimited" | "limited" | null;
      daily_km_limit: number | null;
      extra_km_rate: string | null;
      photo_url: string | null;
    }>(
      `SELECT daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
              mileage_policy, daily_km_limit, extra_km_rate, photo_url
       FROM vehicle_variants WHERE id = $1 AND company_id = $2`,
      [input.variantId, input.companyId],
    );
    const variantDefaults = variantDefaultsRes.rows[0];
    const mergedInherited = inheritedPricing
      ? {
          ...inheritedPricing,
          daily_rate_1_to_2:
            Number(inheritedPricing.daily_rate_1_to_2) > 0
              ? inheritedPricing.daily_rate_1_to_2
              : (variantDefaults?.daily_rate_1_to_2 ?? "0"),
          daily_rate_3_to_7:
            Number(inheritedPricing.daily_rate_3_to_7) > 0
              ? inheritedPricing.daily_rate_3_to_7
              : (variantDefaults?.daily_rate_3_to_7 ?? "0"),
          daily_rate_8_plus:
            Number(inheritedPricing.daily_rate_8_plus) > 0
              ? inheritedPricing.daily_rate_8_plus
              : (variantDefaults?.daily_rate_8_plus ?? "0"),
          damage_excess:
            Number(inheritedPricing.damage_excess) > 0
              ? inheritedPricing.damage_excess
              : (variantDefaults?.damage_excess ?? "0"),
          mileage_policy: inheritedPricing.mileage_policy ?? variantDefaults?.mileage_policy ?? "unlimited",
          daily_km_limit:
            inheritedPricing.daily_km_limit != null && Number(inheritedPricing.daily_km_limit) > 0
              ? inheritedPricing.daily_km_limit
              : (variantDefaults?.daily_km_limit ?? 0),
          extra_km_rate:
            Number(inheritedPricing.extra_km_rate) > 0
              ? inheritedPricing.extra_km_rate
              : (variantDefaults?.extra_km_rate ?? "0"),
          photo_url: inheritedPricing.photo_url ?? variantDefaults?.photo_url ?? null,
        }
      : variantDefaults
        ? {
            daily_rate_1_to_2: variantDefaults.daily_rate_1_to_2 ?? "0",
            daily_rate_3_to_7: variantDefaults.daily_rate_3_to_7 ?? "0",
            daily_rate_8_plus: variantDefaults.daily_rate_8_plus ?? "0",
            damage_excess: variantDefaults.damage_excess ?? "0",
            mileage_policy: variantDefaults.mileage_policy ?? "unlimited",
            daily_km_limit: variantDefaults.daily_km_limit ?? 0,
            extra_km_rate: variantDefaults.extra_km_rate ?? "0",
            photo_url: variantDefaults.photo_url ?? null,
            location_type: null,
            fuel_policy: null,
            instant_confirmation: null,
            description: null,
            delivery_policy: null,
            inclusions: null,
            seats: null,
            doors: null,
            air_conditioning: null,
            fuel_type: null,
            luggage_capacity: null,
            transmission: null,
          }
        : undefined;
    const res = await this.pool.query<DbFleetVehicleRow>(
      `INSERT INTO fleet_vehicles
        (id, asset_code, company_id, branch_id, variant_id, purchase_order_id, vin, license_plate,
         key_number, color, mileage_odometer, status, notes,
         photo_url, location_type, fuel_policy, instant_confirmation, description, delivery_policy,
         daily_rate_1_to_2, daily_rate_3_to_7, daily_rate_8_plus, damage_excess,
         mileage_policy, daily_km_limit, extra_km_rate, inclusions,
         seats, doors, air_conditioning, fuel_type, luggage_capacity, transmission,
         is_bookable, published_to_fleet_at, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
               $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24, $25, $26, $27, $28, $29, $30, $31, $32, $33,
               $34, CASE WHEN $34 THEN NOW() ELSE NULL END, $35)
       RETURNING *`,
      [
        id,
        assetCode,
        input.companyId,
        input.branchId,
        input.variantId,
        input.purchaseOrderId ?? null,
        input.vin.trim().toUpperCase(),
        input.licensePlate.trim().toUpperCase(),
        input.keyNumber?.trim() || null,
        input.color.trim(),
        input.mileageOdometer ?? 0,
        input.status ?? "available",
        input.notes?.trim() || null,
        input.photoUrl?.trim() || inheritedPricing?.photo_url || null,
        input.locationType ?? inheritedPricing?.location_type ?? "airport_terminal",
        input.fuelPolicy ?? inheritedPricing?.fuel_policy ?? "full_to_full",
        input.instantConfirmation ?? inheritedPricing?.instant_confirmation ?? false,
        input.description?.trim() || inheritedPricing?.description || null,
        input.deliveryPolicy?.trim() || inheritedPricing?.delivery_policy || null,
        hasExplicitPricing ? (input.dailyRate1to2 ?? 0) : Number(mergedInherited?.daily_rate_1_to_2 ?? 0),
        hasExplicitPricing ? (input.dailyRate3to7 ?? 0) : Number(mergedInherited?.daily_rate_3_to_7 ?? 0),
        hasExplicitPricing ? (input.dailyRate8Plus ?? 0) : Number(mergedInherited?.daily_rate_8_plus ?? 0),
        (input.damageExcess && input.damageExcess > 0)
          ? input.damageExcess
          : Number(mergedInherited?.damage_excess ?? 0),
        input.mileagePolicy ?? inheritedPricing?.mileage_policy ?? "unlimited",
        input.dailyKmLimit ?? inheritedPricing?.daily_km_limit ?? 0,
        input.extraKmRate ?? Number(inheritedPricing?.extra_km_rate ?? 0),
        (input.inclusions && input.inclusions.length > 0)
          ? input.inclusions
          : (inheritedPricing?.inclusions ?? []),
        input.seats ?? inheritedPricing?.seats ?? 5,
        input.doors ?? inheritedPricing?.doors ?? 4,
        input.airConditioning !== undefined
          ? input.airConditioning
          : (inheritedPricing?.air_conditioning ?? true),
        input.fuelType ?? inheritedPricing?.fuel_type ?? "petrol",
        input.luggageCapacity ?? inheritedPricing?.luggage_capacity ?? "2 Bags",
        input.transmission ?? inheritedPricing?.transmission ?? "automatic",
        Boolean(input.isBookable),
        input.createdByUserId ?? null,
      ],
    );
    return (await this.findFleetVehicleById(res.rows[0]!.id))!;
  }

  async findFleetVehicleById(
    vehicleId: string,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `SELECT v.*, b.name as branch_name, c.name as company_name,
              COALESCE(fcu.full_name, fcu.email) as created_by_user_name,
              po.po_number as po_number, po.order_date as po_order_date,
              ven.name as vendor_name,
              poi.unit_price as purchase_price,
              var.make as variant_make, var.model as variant_model,
              var.model_year as variant_model_year, var.trim as variant_trim,
              var.category as variant_category, var.transmission as variant_transmission,
              var.fuel_type as variant_fuel_type, var.seating_capacity as variant_seating_capacity,
              var.sipp_code as variant_sipp_code, var.status as variant_status
       FROM fleet_vehicles v
       LEFT JOIN branches b ON b.id = v.branch_id
       LEFT JOIN companies c ON c.id = v.company_id
       LEFT JOIN users fcu ON fcu.id = v.created_by_user_id
       LEFT JOIN purchase_orders po ON po.id = v.purchase_order_id
       LEFT JOIN vendors ven ON ven.id = po.vendor_id
       LEFT JOIN LATERAL (
         SELECT unit_price FROM purchase_order_items
         WHERE purchase_order_id = v.purchase_order_id AND variant_id = v.variant_id
           AND (vin IS NULL OR UPPER(vin) = UPPER(v.vin))
         LIMIT 1
       ) poi ON TRUE
       LEFT JOIN vehicle_variants var ON var.id = v.variant_id
       WHERE v.id = $1`,
      [vehicleId],
    );
    const row = res.rows[0];
    return row ? mapFleetVehicleRow(row) : null;
  }

  async findFleetVehicleByVin(
    companyId: string,
    vin: string,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `SELECT id FROM fleet_vehicles WHERE company_id = $1 AND UPPER(vin) = UPPER($2)`,
      [companyId, vin.trim()],
    );
    const row = res.rows[0];
    return row ? this.findFleetVehicleById(row.id) : null;
  }

  async findFleetVehicleByLicensePlate(
    companyId: string,
    licensePlate: string,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `SELECT id FROM fleet_vehicles WHERE company_id = $1 AND UPPER(license_plate) = UPPER($2)`,
      [companyId, licensePlate.trim()],
    );
    const row = res.rows[0];
    return row ? this.findFleetVehicleById(row.id) : null;
  }

  async listFleetVehicles(
    companyId: string,
    filter?: FleetVehicleFilterOptions,
    permittedBranchIds?: string[],
  ): Promise<FleetVehicleRecord[]> {
    let query = `
      SELECT v.*, b.name as branch_name, c.name as company_name,
             COALESCE(fcu.full_name, fcu.email) as created_by_user_name,
             po.po_number as po_number, po.order_date as po_order_date,
             ven.name as vendor_name,
             poi.unit_price as purchase_price,
             var.make as variant_make, var.model as variant_model,
             var.model_year as variant_model_year, var.trim as variant_trim,
             var.category as variant_category, var.transmission as variant_transmission,
             var.fuel_type as variant_fuel_type, var.seating_capacity as variant_seating_capacity,
             var.sipp_code as variant_sipp_code, var.status as variant_status,
             CASE
               WHEN v.status IN ('maintenance', 'out_of_service') THEN v.status
               WHEN EXISTS (
                 SELECT 1 FROM vehicle_maintenance_logs vml
                 WHERE vml.vehicle_id = v.id AND vml.status IN ('in_progress', 'pending')
               ) THEN 'maintenance'
               WHEN EXISTS (
                 SELECT 1 FROM rental_contracts rc
                 WHERE rc.vehicle_id = v.id AND rc.status = 'active'
                   AND CURRENT_DATE >= rc.start_date AND CURRENT_DATE <= rc.end_date
               ) THEN 'on_rent'
               WHEN EXISTS (
                 SELECT 1 FROM rental_contracts rc
                 WHERE rc.vehicle_id = v.id AND rc.status = 'active'
                   AND rc.start_date > CURRENT_DATE
               ) THEN 'reserved'
               ELSE 'available'
             END AS computed_status,
             FALSE as is_partner_vehicle
      FROM fleet_vehicles v
      LEFT JOIN branches b ON b.id = v.branch_id
      LEFT JOIN companies c ON c.id = v.company_id
      LEFT JOIN users fcu ON fcu.id = v.created_by_user_id
      LEFT JOIN purchase_orders po ON po.id = v.purchase_order_id
      LEFT JOIN vendors ven ON ven.id = po.vendor_id
      LEFT JOIN LATERAL (
        SELECT unit_price FROM purchase_order_items
        WHERE purchase_order_id = v.purchase_order_id AND variant_id = v.variant_id
          AND (vin IS NULL OR UPPER(vin) = UPPER(v.vin))
        LIMIT 1
      ) poi ON TRUE
      LEFT JOIN vehicle_variants var ON var.id = v.variant_id
      WHERE v.company_id = $1
    `;
    const params: unknown[] = [companyId];

    if (permittedBranchIds !== undefined) {
      if (permittedBranchIds.length === 0) return [];
      params.push(permittedBranchIds);
      query += ` AND v.branch_id = ANY($${params.length}::uuid[])`;
    }

    if (filter?.branchId) {
      params.push(filter.branchId);
      query += ` AND v.branch_id = $${params.length}`;
    }

    if (filter?.status) {
      params.push(filter.status);
      query += ` AND v.status = $${params.length}`;
    }

    if (filter?.variantId) {
      params.push(filter.variantId);
      query += ` AND v.variant_id = $${params.length}`;
    }

    if (typeof filter?.isBookable === "boolean") {
      params.push(filter.isBookable);
      query += ` AND v.is_bookable = $${params.length}`;
    }

    if (filter?.search) {
      params.push(`%${filter.search.trim()}%`);
      query += ` AND (v.asset_code ILIKE $${params.length} OR v.vin ILIKE $${params.length} OR v.license_plate ILIKE $${params.length} OR var.make ILIKE $${params.length} OR var.model ILIKE $${params.length})`;
    }

    query += ` ORDER BY v.created_at DESC`;
    const res = await this.pool.query<
      DbFleetVehicleRow & { is_partner_vehicle?: boolean; computed_status?: string }
    >(query, params);
    const directVehicles = res.rows.map((r) => {
      const rec = mapFleetVehicleRow(r);
      if (r.computed_status) {
        rec.status = r.computed_status as FleetVehicleRecord["status"];
      }
      rec.isPartnerVehicle = false;
      return rec;
    });

    // Check if network vehicles should be included
    if (filter?.includeNetwork) {
      const compRes = await this.pool.query(
        `SELECT operating_mode FROM companies WHERE id = $1`,
        [companyId],
      );
      if (compRes.rows[0]?.operating_mode === "network_main") {
        const partnerRes = await this.pool.query<
          DbFleetVehicleRow & { is_partner_vehicle?: boolean }
        >(
          `SELECT v.*,
                  COALESCE(b.city, b.name, c.country_code) as branch_name,
                  c.name as company_name,
                  c.country_code as company_country_code,
                  var.make as variant_make, var.model as variant_model,
                  var.model_year as variant_model_year, var.trim as variant_trim,
                  var.category as variant_category, var.transmission as variant_transmission,
                  var.fuel_type as variant_fuel_type, var.seating_capacity as variant_seating_capacity,
                  var.sipp_code as variant_sipp_code, var.status as variant_status,
                  TRUE as is_partner_vehicle
           FROM fleet_vehicles v
           JOIN company_network_links cnl ON cnl.local_company_id = v.company_id AND cnl.status = 'active'
           LEFT JOIN branches b ON b.id = v.branch_id
           LEFT JOIN companies c ON c.id = v.company_id
           LEFT JOIN vehicle_variants var ON var.id = v.variant_id
           WHERE cnl.main_company_id = $1
             AND (
               NOT EXISTS (SELECT 1 FROM network_permitted_branches npb WHERE npb.link_id = cnl.id)
               OR v.branch_id IS NULL
               OR EXISTS (SELECT 1 FROM network_permitted_branches npb WHERE npb.link_id = cnl.id AND npb.branch_id = v.branch_id)
             )
           ORDER BY v.created_at DESC`,
          [companyId],
        );
        const partnerVehicles = partnerRes.rows.map((r) => {
          const rec = mapFleetVehicleRow(r);
          rec.isPartnerVehicle = true;
          return rec;
        });
        return [...directVehicles, ...partnerVehicles];
      }
    }

    return directVehicles;
  }

  async updateFleetVehicle(
    vehicleId: string,
    input: UpdateFleetVehicleInput,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `UPDATE fleet_vehicles
       SET branch_id = COALESCE($2, branch_id),
           key_number = CASE WHEN $3::text IS NOT NULL THEN $3 ELSE key_number END,
           color = COALESCE($4, color),
           mileage_odometer = COALESCE($5, mileage_odometer),
           status = COALESCE($6, status),
           notes = CASE WHEN $7::text IS NOT NULL THEN $7 ELSE notes END,
           photo_url = CASE WHEN $8::text IS NOT NULL THEN $8 ELSE photo_url END,
           location_type = COALESCE($9, location_type),
           fuel_policy = COALESCE($10, fuel_policy),
           instant_confirmation = COALESCE($11, instant_confirmation),
           description = CASE WHEN $12::text IS NOT NULL THEN $12 ELSE description END,
           delivery_policy = CASE WHEN $13::text IS NOT NULL THEN $13 ELSE delivery_policy END,
           daily_rate_1_to_2 = COALESCE($14, daily_rate_1_to_2),
           daily_rate_3_to_7 = COALESCE($15, daily_rate_3_to_7),
           daily_rate_8_plus = COALESCE($16, daily_rate_8_plus),
           damage_excess = COALESCE($17, damage_excess),
           mileage_policy = COALESCE($18, mileage_policy),
           daily_km_limit = COALESCE($19, daily_km_limit),
           extra_km_rate = COALESCE($20, extra_km_rate),
           inclusions = COALESCE($21, inclusions),
           seats = COALESCE($22, seats),
           doors = COALESCE($23, doors),
           air_conditioning = COALESCE($24, air_conditioning),
           fuel_type = COALESCE($25, fuel_type),
           luggage_capacity = COALESCE($26, luggage_capacity),
           transmission = COALESCE($27, transmission),
           updated_at = NOW()
       WHERE id = $1
       RETURNING id`,
      [
        vehicleId,
        input.branchId ?? null,
        input.keyNumber !== undefined ? input.keyNumber?.trim() || null : null,
        input.color?.trim() ?? null,
        input.mileageOdometer ?? null,
        input.status ?? null,
        input.notes !== undefined ? input.notes?.trim() || null : null,
        input.photoUrl !== undefined ? input.photoUrl?.trim() || null : null,
        input.locationType ?? null,
        input.fuelPolicy ?? null,
        input.instantConfirmation ?? null,
        input.description !== undefined ? input.description?.trim() || null : null,
        input.deliveryPolicy !== undefined ? input.deliveryPolicy?.trim() || null : null,
        input.dailyRate1to2 ?? null,
        input.dailyRate3to7 ?? null,
        input.dailyRate8Plus ?? null,
        input.damageExcess ?? null,
        input.mileagePolicy ?? null,
        input.dailyKmLimit ?? null,
        input.extraKmRate ?? null,
        input.inclusions ?? null,
        input.seats ?? null,
        input.doors ?? null,
        input.airConditioning ?? null,
        input.fuelType ?? null,
        input.luggageCapacity ?? null,
        input.transmission ?? null,
      ],
    );
    const row = res.rows[0];
    return row ? this.findFleetVehicleById(row.id) : null;
  }

  async updateFleetVehicleStatus(
    vehicleId: string,
    status: FleetVehicleStatus,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `UPDATE fleet_vehicles SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING id`,
      [vehicleId, status],
    );
    const row = res.rows[0];
    return row ? this.findFleetVehicleById(row.id) : null;
  }

  // --- Phase 5: Vehicle Photo Catalog ---
  async createVehiclePhoto(
    input: CreateVehiclePhotoInput,
  ): Promise<VehiclePhotoRecord> {
    const id = input.id ?? crypto.randomUUID();
    const res = await this.pool.query<DbVehiclePhotoRow>(
      `INSERT INTO vehicle_photos (id, company_id, vehicle_name, photo_url, category)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        id,
        input.companyId,
        input.vehicleName.trim(),
        input.photoUrl.trim(),
        input.category?.trim() || "General",
      ],
    );
    return mapVehiclePhotoRow(res.rows[0]!);
  }

  async listVehiclePhotos(
    companyId: string,
    search?: string,
  ): Promise<VehiclePhotoRecord[]> {
    let query = `SELECT * FROM vehicle_photos WHERE company_id = $1`;
    const params: unknown[] = [companyId];
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      query += ` AND vehicle_name ILIKE $${params.length}`;
    }
    query += ` ORDER BY created_at DESC`;
    const res = await this.pool.query<DbVehiclePhotoRow>(query, params);
    return res.rows.map(mapVehiclePhotoRow);
  }

  async getVehiclePhotoById(id: string): Promise<VehiclePhotoRecord | null> {
    const res = await this.pool.query<DbVehiclePhotoRow>(
      `SELECT * FROM vehicle_photos WHERE id = $1`,
      [id],
    );
    return res.rows[0] ? mapVehiclePhotoRow(res.rows[0]) : null;
  }

  async updateVehiclePhoto(
    id: string,
    input: { vehicleName?: string; photoUrl?: string; category?: string },
  ): Promise<VehiclePhotoRecord | null> {
    const existing = await this.getVehiclePhotoById(id);
    if (!existing) return null;
    const vehicleName = input.vehicleName !== undefined ? input.vehicleName.trim() : existing.vehicleName;
    const photoUrl = input.photoUrl !== undefined ? input.photoUrl.trim() : existing.photoUrl;
    const category = input.category !== undefined ? input.category.trim() || "General" : existing.category;
    const res = await this.pool.query<DbVehiclePhotoRow>(
      `UPDATE vehicle_photos
       SET vehicle_name = $1, photo_url = $2, category = $3
       WHERE id = $4
       RETURNING *`,
      [vehicleName, photoUrl, category, id],
    );
    return res.rows[0] ? mapVehiclePhotoRow(res.rows[0]) : null;
  }

  async deleteVehiclePhoto(id: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM vehicle_photos WHERE id = $1 RETURNING id`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  // --- Rental Inclusions ---
  async createRentalInclusion(
    input: CreateRentalInclusionInput,
  ): Promise<RentalInclusionRecord> {
    const id = input.id ?? crypto.randomUUID();
    const res = await this.pool.query<DbRentalInclusionRow>(
      `INSERT INTO rental_inclusions (id, company_id, name, description, is_active)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        id,
        input.companyId,
        input.name.trim(),
        input.description?.trim() || null,
        input.isActive ?? true,
      ],
    );
    return mapRentalInclusionRow(res.rows[0]!);
  }

  async getRentalInclusionById(id: string): Promise<RentalInclusionRecord | null> {
    const res = await this.pool.query<DbRentalInclusionRow>(
      `SELECT * FROM rental_inclusions WHERE id = $1`,
      [id],
    );
    return res.rows[0] ? mapRentalInclusionRow(res.rows[0]) : null;
  }

  async listRentalInclusions(
    companyId: string,
    search?: string,
    activeOnly?: boolean,
  ): Promise<RentalInclusionRecord[]> {
    let query = `SELECT * FROM rental_inclusions WHERE company_id = $1`;
    const params: unknown[] = [companyId];
    if (activeOnly) {
      params.push(true);
      query += ` AND is_active = $${params.length}`;
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      query += ` AND name ILIKE $${params.length}`;
    }
    query += ` ORDER BY name ASC`;
    const res = await this.pool.query<DbRentalInclusionRow>(query, params);
    return res.rows.map(mapRentalInclusionRow);
  }

  async updateRentalInclusion(
    id: string,
    input: UpdateRentalInclusionInput,
  ): Promise<RentalInclusionRecord | null> {
    const existing = await this.getRentalInclusionById(id);
    if (!existing) return null;
    const name = input.name !== undefined ? input.name.trim() : existing.name;
    const description = input.description !== undefined ? input.description?.trim() || null : existing.description;
    const isActive = input.isActive !== undefined ? input.isActive : existing.isActive;
    const res = await this.pool.query<DbRentalInclusionRow>(
      `UPDATE rental_inclusions
       SET name = $1, description = $2, is_active = $3, updated_at = NOW()
       WHERE id = $4
       RETURNING *`,
      [name, description, isActive, id],
    );
    return res.rows[0] ? mapRentalInclusionRow(res.rows[0]) : null;
  }

  async deleteRentalInclusion(id: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM rental_inclusions WHERE id = $1 RETURNING id`,
      [id],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async signPurchaseOrder(
    poId: string,
    signatureDataUrl: string,
    signedByName: string,
  ): Promise<PurchaseOrderRecord | null> {
    const result = await this.pool.query(
      `UPDATE purchase_orders
       SET signature_data_url = $1,
           signed_by_name = $2,
           signed_at = NOW(),
           updated_at = NOW()
       WHERE id = $3 AND signed_at IS NULL AND NULLIF(signature_data_url, '') IS NULL`,
      [signatureDataUrl, signedByName, poId],
    );
    if (!result.rowCount) return null;
    return this.findPurchaseOrderById(poId);
  }

  async listVehicleMakes(companyId: string): Promise<
    Array<{
      id: string;
      companyId: string;
      name: string;
      models: Array<{ id: string; makeId: string; name: string }>;
    }>
  > {
    const makesRes = await this.pool.query<{
      id: string;
      company_id: string;
      name: string;
    }>(
      `SELECT id, company_id, name
       FROM vehicle_makes
       WHERE company_id = $1
       ORDER BY LOWER(name) ASC`,
      [companyId],
    );

    const modelsRes = await this.pool.query<{
      id: string;
      make_id: string;
      name: string;
    }>(
      `SELECT id, make_id, name
       FROM vehicle_models
       WHERE company_id = $1
       ORDER BY LOWER(name) ASC`,
      [companyId],
    );

    const modelsByMake = new Map<
      string,
      Array<{ id: string; makeId: string; name: string }>
    >();
    for (const row of modelsRes.rows) {
      const list = modelsByMake.get(row.make_id) ?? [];
      list.push({ id: row.id, makeId: row.make_id, name: row.name });
      modelsByMake.set(row.make_id, list);
    }

    return makesRes.rows.map((m) => ({
      id: m.id,
      companyId: m.company_id,
      name: m.name,
      models: modelsByMake.get(m.id) ?? [],
    }));
  }

  async createVehicleMake(
    companyId: string,
    name: string,
  ): Promise<{
    id: string;
    companyId: string;
    name: string;
    models: Array<{ id: string; makeId: string; name: string }>;
  }> {
    const cleanName = name.trim();
    const existing = await this.pool.query<{
      id: string;
      company_id: string;
      name: string;
    }>(
      `SELECT id, company_id, name
       FROM vehicle_makes
       WHERE company_id = $1 AND LOWER(name) = LOWER($2)
       LIMIT 1`,
      [companyId, cleanName],
    );

    if (existing.rows[0]) {
      const m = existing.rows[0];
      const modelsRes = await this.pool.query<{
        id: string;
        make_id: string;
        name: string;
      }>(
        `SELECT id, make_id, name
         FROM vehicle_models
         WHERE make_id = $1
         ORDER BY LOWER(name) ASC`,
        [m.id],
      );
      return {
        id: m.id,
        companyId: m.company_id,
        name: m.name,
        models: modelsRes.rows.map((r) => ({
          id: r.id,
          makeId: r.make_id,
          name: r.name,
        })),
      };
    }

    const inserted = await this.pool.query<{
      id: string;
      company_id: string;
      name: string;
    }>(
      `INSERT INTO vehicle_makes (company_id, name)
       VALUES ($1, $2)
       RETURNING id, company_id, name`,
      [companyId, cleanName],
    );

    const row = inserted.rows[0]!;
    return {
      id: row.id,
      companyId: row.company_id,
      name: row.name,
      models: [],
    };
  }

  async createVehicleModel(
    companyId: string,
    makeId: string,
    name: string,
  ): Promise<{ id: string; makeId: string; name: string }> {
    const cleanName = name.trim();
    const existing = await this.pool.query<{
      id: string;
      make_id: string;
      name: string;
    }>(
      `SELECT id, make_id, name
       FROM vehicle_models
       WHERE company_id = $1 AND make_id = $2 AND LOWER(name) = LOWER($3)
       LIMIT 1`,
      [companyId, makeId, cleanName],
    );

    if (existing.rows[0]) {
      const r = existing.rows[0];
      return { id: r.id, makeId: r.make_id, name: r.name };
    }

    const inserted = await this.pool.query<{
      id: string;
      make_id: string;
      name: string;
    }>(
      `INSERT INTO vehicle_models (company_id, make_id, name)
       VALUES ($1, $2, $3)
       RETURNING id, make_id, name`,
      [companyId, makeId, cleanName],
    );

    const row = inserted.rows[0]!;
    return { id: row.id, makeId: row.make_id, name: row.name };
  }

  async listInsuranceCompanies(companyId: string) {
    const res = await this.pool.query(
      `SELECT id, company_id, name, contact_person, phone, email, address, created_at
       FROM insurance_companies
       WHERE company_id = $1
       ORDER BY LOWER(name) ASC`,
      [companyId],
    );
    return res.rows.map((r) => ({
      id: r.id,
      companyId: r.company_id,
      name: r.name,
      contactPerson: r.contact_person ?? null,
      phone: r.phone ?? null,
      email: r.email ?? null,
      address: r.address ?? null,
      createdAt: new Date(r.created_at),
    }));
  }

  async listInsurancePoliciesByInsuranceCompany(
    companyId: string,
    insuranceCompanyId: string,
  ) {
    const res = await this.pool.query(
      `SELECT p.id, p.vehicle_id, p.provider_name, p.policy_number, p.coverage_type,
              p.premium_amount, p.deductible_amount, p.start_date, p.expiry_date, p.status,
              v.license_plate, v.vin, b.name AS branch_name,
              vv.make, vv.model, vv.trim, vv.model_year
       FROM vehicle_insurance_policies p
       INNER JOIN fleet_vehicles v ON v.id = p.vehicle_id
       LEFT JOIN vehicle_variants vv ON vv.id = v.variant_id
       LEFT JOIN branches b ON b.id = v.branch_id
       LEFT JOIN insurance_companies ic ON ic.id = $2 AND ic.company_id = $1
       WHERE p.company_id = $1
         AND (
           p.insurance_company_id = $2
           OR (ic.name IS NOT NULL AND LOWER(TRIM(p.provider_name)) = LOWER(TRIM(ic.name)))
         )
       ORDER BY p.expiry_date DESC, p.created_at DESC`,
      [companyId, insuranceCompanyId],
    );
    const fmtDate = (d: unknown) =>
      d instanceof Date ? d.toISOString().slice(0, 10) : String(d ?? "").slice(0, 10);
    return res.rows.map((r) => ({
      id: r.id as string,
      vehicleId: r.vehicle_id as string,
      vehicleTitle: r.make
        ? `${r.make} ${r.model}${r.trim ? ` ${r.trim}` : ""} ${r.model_year}`
        : (r.license_plate as string),
      licensePlate: (r.license_plate as string) || "",
      vin: (r.vin as string) || "",
      branchName: (r.branch_name as string | null) ?? null,
      providerName: (r.provider_name as string) || "",
      policyNumber: (r.policy_number as string) || "",
      coverageType: (r.coverage_type as string) || "comprehensive",
      premiumAmount: Number(r.premium_amount ?? 0),
      deductibleAmount: Number(r.deductible_amount ?? 0),
      startDate: fmtDate(r.start_date),
      expiryDate: fmtDate(r.expiry_date),
      status: (r.status as string) || "active",
    }));
  }

  async createInsuranceCompany(input: {
    companyId: string;
    name: string;
    contactPerson?: string | null;
    phone?: string | null;
    email?: string | null;
    address?: string | null;
  }) {
    const res = await this.pool.query(
      `INSERT INTO insurance_companies (company_id, name, contact_person, phone, email, address)
       VALUES ($1, $2, $3, $4, $5, $6)
       ON CONFLICT (company_id, LOWER(name))
       DO UPDATE SET
         contact_person = COALESCE(EXCLUDED.contact_person, insurance_companies.contact_person),
         phone = COALESCE(EXCLUDED.phone, insurance_companies.phone),
         email = COALESCE(EXCLUDED.email, insurance_companies.email),
         address = COALESCE(EXCLUDED.address, insurance_companies.address)
       RETURNING id, company_id, name, contact_person, phone, email, address, created_at`,
      [
        input.companyId,
        input.name.trim(),
        input.contactPerson?.trim() || null,
        input.phone?.trim() || null,
        input.email?.trim() || null,
        input.address?.trim() || null,
      ],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      companyId: r.company_id,
      name: r.name,
      contactPerson: r.contact_person ?? null,
      phone: r.phone ?? null,
      email: r.email ?? null,
      address: r.address ?? null,
      createdAt: new Date(r.created_at),
    };
  }

  async deleteInsuranceCompany(companyId: string, id: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM insurance_companies WHERE id = $1 AND company_id = $2 RETURNING id`,
      [id, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  async getVehicleLifecycleProfile(companyId: string, vehicleId: string) {
    const [insRes, odoRes, maintRes, inspRes, dmgRes] = await Promise.all([
      this.pool.query(
        `SELECT * FROM vehicle_insurance_policies WHERE company_id = $1 AND vehicle_id = $2 ORDER BY created_at DESC`,
        [companyId, vehicleId],
      ),
      this.pool.query(
        `SELECT * FROM vehicle_odometer_logs WHERE company_id = $1 AND vehicle_id = $2 ORDER BY recorded_at DESC`,
        [companyId, vehicleId],
      ),
      this.pool.query(
        `SELECT vml.*, COALESCE(u.full_name, u.email) AS created_by_user_name
         FROM vehicle_maintenance_logs vml
         LEFT JOIN users u ON u.id = vml.created_by_user_id
         WHERE vml.company_id = $1 AND vml.vehicle_id = $2
         ORDER BY vml.service_date DESC, vml.created_at DESC`,
        [companyId, vehicleId],
      ),
      this.pool.query(
        `SELECT * FROM vehicle_inspections WHERE company_id = $1 AND vehicle_id = $2 ORDER BY inspected_at DESC`,
        [companyId, vehicleId],
      ),
      this.pool.query(
        `SELECT * FROM vehicle_damage_points WHERE vehicle_id = $1 ORDER BY created_at DESC`,
        [vehicleId],
      ),
    ]);

    const fmtDate = (d: any) =>
      typeof d === "string" ? d.slice(0, 10) : new Date(d).toISOString().slice(0, 10);

    const damagePoints = dmgRes.rows.map((d) => ({
      id: d.id,
      inspectionId: d.inspection_id,
      vehicleId: d.vehicle_id,
      zoneKey: d.zone_key,
      severity: d.severity,
      description: d.description ?? null,
      repairCost: Number(d.repair_cost ?? 0),
      isResolved: Boolean(d.is_resolved),
      createdAt: new Date(d.created_at),
    }));

    return {
      insurancePolicies: insRes.rows.map((p) => ({
        id: p.id,
        companyId: p.company_id,
        vehicleId: p.vehicle_id,
        insuranceCompanyId: p.insurance_company_id ?? null,
        providerName: p.provider_name,
        policyNumber: p.policy_number,
        coverageType: p.coverage_type,
        premiumAmount: Number(p.premium_amount ?? 0),
        deductibleAmount: Number(p.deductible_amount ?? 0),
        startDate: fmtDate(p.start_date),
        expiryDate: fmtDate(p.expiry_date),
        status: p.status,
        notes: p.notes ?? null,
        createdAt: new Date(p.created_at),
      })),
      odometerLogs: odoRes.rows.map((o) => ({
        id: o.id,
        companyId: o.company_id,
        vehicleId: o.vehicle_id,
        source: o.source,
        referenceLabel: o.reference_label ?? null,
        odometerKm: Number(o.odometer_km),
        deltaKm: Number(o.delta_km ?? 0),
        recordedBy: o.recorded_by ?? null,
        recordedAt: new Date(o.recorded_at),
      })),
      maintenanceLogs: maintRes.rows.map((m) => ({
        id: m.id,
        companyId: m.company_id,
        vehicleId: m.vehicle_id,
        serviceType: m.service_type,
        workshopName: m.workshop_name ?? null,
        odometerAtService: Number(m.odometer_at_service ?? 0),
        nextServiceKm: m.next_service_km != null ? Number(m.next_service_km) : null,
        nextServiceDate: m.next_service_date ? fmtDate(m.next_service_date) : null,
        cost: Number(m.cost ?? 0),
        status: m.status,
        notes: m.notes ?? null,
        serviceDate: fmtDate(m.service_date),
        createdByUserId: m.created_by_user_id ?? null,
        createdByUserName: m.created_by_user_name ?? null,
        createdAt: new Date(m.created_at),
      })),
      inspections: inspRes.rows.map((i) => ({
        id: i.id,
        companyId: i.company_id,
        vehicleId: i.vehicle_id,
        inspectionType: i.inspection_type,
        bookingRef: i.booking_ref ?? null,
        customerName: i.customer_name ?? null,
        odometerKm: Number(i.odometer_km ?? 0),
        hasAccident: Boolean(i.has_accident),
        accidentNotes: i.accident_notes ?? null,
        inspectedBy: i.inspected_by ?? null,
        inspectedAt: new Date(i.inspected_at),
        damagePoints: damagePoints.filter((dp) => dp.inspectionId === i.id),
      })),
      damagePoints,
      movements: await this.listVehicleMovements(companyId, { vehicleId }),
    };
  }

  async upsertVehicleInsurancePolicy(input: {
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
  }) {
    const res = await this.pool.query(
      `INSERT INTO vehicle_insurance_policies
        (company_id, vehicle_id, insurance_company_id, provider_name, policy_number, coverage_type, premium_amount, deductible_amount, start_date, expiry_date, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [
        input.companyId,
        input.vehicleId,
        input.insuranceCompanyId || null,
        input.providerName.trim(),
        input.policyNumber.trim(),
        input.coverageType,
        input.premiumAmount,
        input.deductibleAmount,
        input.startDate,
        input.expiryDate,
        input.notes?.trim() || null,
      ],
    );

    await this.pool.query(
      `UPDATE fleet_vehicles
       SET insurance_expiry = $1,
           insurance_company = $2,
           insurance_policy_number = $3,
           updated_at = NOW()
       WHERE id = $4 AND company_id = $5`,
      [
        input.expiryDate,
        input.providerName.trim(),
        input.policyNumber.trim(),
        input.vehicleId,
        input.companyId,
      ],
    );

    const p = res.rows[0]!;
    return {
      id: p.id,
      companyId: p.company_id,
      vehicleId: p.vehicle_id,
      insuranceCompanyId: p.insurance_company_id ?? null,
      providerName: p.provider_name,
      policyNumber: p.policy_number,
      coverageType: p.coverage_type,
      premiumAmount: Number(p.premium_amount ?? 0),
      deductibleAmount: Number(p.deductible_amount ?? 0),
      startDate: input.startDate,
      expiryDate: input.expiryDate,
      status: p.status,
      notes: p.notes ?? null,
      createdAt: new Date(p.created_at),
    };
  }

  async updateVehiclePricingTiers(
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
  ) {
    await this.pool.query(
      `UPDATE fleet_vehicles
       SET daily_rate_1_to_2 = $1,
           daily_rate_3_to_7 = $2,
           daily_rate_8_plus = $3,
           damage_excess = $4,
           mileage_policy = $5,
           daily_km_limit = $6,
           extra_km_rate = $7,
           security_deposit = $8,
           updated_at = NOW()
       WHERE id = $9 AND company_id = $10`,
      [
        input.dailyRate1to2,
        input.dailyRate3to7,
        input.dailyRate8Plus,
        input.damageExcess,
        input.mileagePolicy,
        input.dailyKmLimit,
        input.extraKmRate,
        input.securityDeposit ?? 0,
        vehicleId,
        companyId,
      ],
    );
    return this.findFleetVehicleById(vehicleId);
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
  ): Promise<{ updatedCount: number }> {
    const params: unknown[] = [
      input.dailyRate1to2,
      input.dailyRate3to7,
      input.dailyRate8Plus,
      input.damageExcess,
      input.mileagePolicy ?? null,
      input.dailyKmLimit ?? null,
      input.extraKmRate ?? null,
      input.securityDeposit ?? null,
      variantId,
      companyId,
    ];
    let whereClause = "WHERE variant_id = $9 AND company_id = $10";
    if (input.unassignedOnly) {
      whereClause += " AND branch_id IS NULL";
    } else if (Array.isArray(input.branchIds) && input.branchIds.length > 0) {
      params.push(input.branchIds);
      whereClause += " AND branch_id = ANY($11::uuid[])";
    }
    const res = await this.pool.query(
      `UPDATE fleet_vehicles
       SET daily_rate_1_to_2 = $1,
           daily_rate_3_to_7 = $2,
           daily_rate_8_plus = $3,
           damage_excess = $4,
           mileage_policy = COALESCE($5, mileage_policy),
           daily_km_limit = COALESCE($6, daily_km_limit),
           extra_km_rate = COALESCE($7, extra_km_rate),
           security_deposit = COALESCE($8, security_deposit),
           updated_at = NOW()
       ${whereClause}`,
      params,
    );
    await this.pool.query(
      `UPDATE vehicle_variants
       SET daily_rate_1_to_2 = $1,
           daily_rate_3_to_7 = $2,
           daily_rate_8_plus = $3,
           damage_excess = $4,
           security_deposit = COALESCE($5, security_deposit),
           mileage_policy = COALESCE($6, mileage_policy),
           daily_km_limit = COALESCE($7, daily_km_limit),
           extra_km_rate = COALESCE($8, extra_km_rate),
           updated_at = NOW()
       WHERE id = $9 AND company_id = $10`,
      [
        input.dailyRate1to2,
        input.dailyRate3to7,
        input.dailyRate8Plus,
        input.damageExcess,
        input.securityDeposit ?? null,
        input.mileagePolicy ?? null,
        input.dailyKmLimit ?? null,
        input.extraKmRate ?? null,
        variantId,
        companyId,
      ],
    );
    return { updatedCount: res.rowCount ?? 0 };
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
  ): Promise<{ updatedCount: number }> {
    const hasBranchFilter = Array.isArray(input.branchIds) && input.branchIds.length > 0;
    const params: unknown[] = [
      input.photoUrl !== undefined ? input.photoUrl?.trim() || null : null,
      input.photoUrl !== undefined,
      input.locationType ?? null,
      input.fuelPolicy ?? null,
      input.instantConfirmation ?? null,
      input.description !== undefined ? input.description?.trim() || null : null,
      input.description !== undefined,
      input.deliveryPolicy !== undefined ? input.deliveryPolicy?.trim() || null : null,
      input.deliveryPolicy !== undefined,
      input.dailyRate1to2 ?? null,
      input.dailyRate3to7 ?? null,
      input.dailyRate8Plus ?? null,
      input.damageExcess ?? null,
      input.mileagePolicy ?? null,
      input.dailyKmLimit ?? null,
      input.extraKmRate ?? null,
      input.inclusions !== undefined ? input.inclusions : null,
      input.seats ?? null,
      input.doors ?? null,
      input.airConditioning ?? null,
      input.fuelType ?? null,
      input.luggageCapacity ?? null,
      input.transmission ?? null,
      input.publishToFleet === true,
      variantId,
      companyId,
    ];
    let whereClause = "WHERE variant_id = $25 AND company_id = $26";
    if (hasBranchFilter) {
      params.push(input.branchIds);
      whereClause += ` AND branch_id = ANY($27::uuid[])`;
    }
    const res = await this.pool.query(
      `UPDATE fleet_vehicles
       SET photo_url = CASE WHEN $2 THEN $1 ELSE photo_url END,
           location_type = COALESCE($3, location_type),
           fuel_policy = COALESCE($4, fuel_policy),
           instant_confirmation = COALESCE($5, instant_confirmation),
           description = CASE WHEN $7 THEN $6 ELSE description END,
           delivery_policy = CASE WHEN $9 THEN $8 ELSE delivery_policy END,
           daily_rate_1_to_2 = COALESCE($10, daily_rate_1_to_2),
           daily_rate_3_to_7 = COALESCE($11, daily_rate_3_to_7),
           daily_rate_8_plus = COALESCE($12, daily_rate_8_plus),
           damage_excess = COALESCE($13, damage_excess),
           mileage_policy = COALESCE($14, mileage_policy),
           daily_km_limit = COALESCE($15, daily_km_limit),
           extra_km_rate = COALESCE($16, extra_km_rate),
           inclusions = COALESCE($17::text[], inclusions),
           seats = COALESCE($18, seats),
           doors = COALESCE($19, doors),
           air_conditioning = COALESCE($20, air_conditioning),
           fuel_type = COALESCE($21, fuel_type),
           luggage_capacity = COALESCE($22, luggage_capacity),
           transmission = COALESCE($23, transmission),
           is_bookable = CASE WHEN $24 THEN TRUE ELSE is_bookable END,
           updated_at = NOW()
       ${whereClause}`,
      params,
    );
    await this.pool.query(
      `UPDATE vehicle_variants
       SET daily_rate_1_to_2 = COALESCE($1, daily_rate_1_to_2),
           daily_rate_3_to_7 = COALESCE($2, daily_rate_3_to_7),
           daily_rate_8_plus = COALESCE($3, daily_rate_8_plus),
           damage_excess = COALESCE($4, damage_excess),
           photo_url = CASE WHEN $5 THEN $6 ELSE photo_url END,
           updated_at = NOW()
       WHERE id = $7 AND company_id = $8`,
      [
        input.dailyRate1to2 ?? null,
        input.dailyRate3to7 ?? null,
        input.dailyRate8Plus ?? null,
        input.damageExcess ?? null,
        input.photoUrl !== undefined,
        input.photoUrl !== undefined ? input.photoUrl?.trim() || null : null,
        variantId,
        companyId,
      ],
    );
    return { updatedCount: res.rowCount ?? 0 };
  }

  async addVehicleMaintenanceLog(input: {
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
  }) {
    const res = await this.pool.query(
      `INSERT INTO vehicle_maintenance_logs
        (company_id, vehicle_id, service_type, workshop_name, odometer_at_service, next_service_km, next_service_date, cost, status, notes, service_date, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [
        input.companyId,
        input.vehicleId,
        input.serviceType.trim(),
        input.workshopName?.trim() || null,
        input.odometerAtService,
        input.nextServiceKm ?? null,
        input.nextServiceDate || null,
        input.cost,
        input.status,
        input.notes?.trim() || null,
        input.serviceDate,
        input.createdByUserId ?? null,
      ],
    );
    const m = res.rows[0]!;
    if (input.status === "in_progress" || input.status === "pending") {
      await this.pool.query(
        `UPDATE fleet_vehicles SET status = 'maintenance', updated_at = NOW() WHERE id = $1 AND company_id = $2`,
        [input.vehicleId, input.companyId],
      );
    } else if (input.status === "completed") {
      await this.pool.query(
        `UPDATE fleet_vehicles SET status = 'available', updated_at = NOW() WHERE id = $1 AND company_id = $2 AND status = 'maintenance'`,
        [input.vehicleId, input.companyId],
      );
    }
    if (input.odometerAtService > 0) {
      const prevRes = await this.pool.query(
        `SELECT mileage_odometer FROM fleet_vehicles WHERE id = $1 AND company_id = $2`,
        [input.vehicleId, input.companyId],
      );
      const prevOdo = Number(prevRes.rows[0]?.mileage_odometer ?? 0);
      await this.pool.query(
        `UPDATE fleet_vehicles SET mileage_odometer = GREATEST(mileage_odometer, $2), updated_at = NOW() WHERE id = $1 AND company_id = $3`,
        [input.vehicleId, input.odometerAtService, input.companyId],
      );
      await this.pool.query(
        `INSERT INTO vehicle_odometer_logs (company_id, vehicle_id, source, reference_label, odometer_km, delta_km)
         VALUES ($1, $2, 'maintenance', $3, $4, $5)`,
        [
          input.companyId,
          input.vehicleId,
          input.serviceType.trim(),
          input.odometerAtService,
          Math.max(0, input.odometerAtService - prevOdo),
        ],
      );
    }
    return {
      id: m.id,
      companyId: m.company_id,
      vehicleId: m.vehicle_id,
      serviceType: m.service_type,
      workshopName: m.workshop_name ?? null,
      odometerAtService: Number(m.odometer_at_service ?? 0),
      nextServiceKm: m.next_service_km != null ? Number(m.next_service_km) : null,
      nextServiceDate: input.nextServiceDate || null,
      cost: Number(m.cost ?? 0),
      status: m.status,
      notes: m.notes ?? null,
      serviceDate: input.serviceDate,
      createdByUserId: m.created_by_user_id ?? null,
      createdAt: new Date(m.created_at),
    };
  }

  async addVehicleInspection(input: {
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
  }) {
    const prevRes = await this.pool.query<{ mileage_odometer: number }>(
      `SELECT mileage_odometer FROM fleet_vehicles WHERE id = $1 AND company_id = $2`,
      [input.vehicleId, input.companyId],
    );
    const prevKm = Number(prevRes.rows[0]?.mileage_odometer ?? 0);
    const deltaKm = Math.max(0, input.odometerKm - prevKm);

    const inspRes = await this.pool.query(
      `INSERT INTO vehicle_inspections
        (company_id, vehicle_id, inspection_type, booking_ref, customer_name, odometer_km, has_accident, accident_notes, inspected_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        input.companyId,
        input.vehicleId,
        input.inspectionType,
        input.bookingRef?.trim() || null,
        input.customerName?.trim() || null,
        input.odometerKm,
        input.hasAccident,
        input.accidentNotes?.trim() || null,
        input.inspectedBy || null,
      ],
    );
    const insp = inspRes.rows[0]!;

    const insertedDamage = [];
    for (const dp of input.damagePoints) {
      const dpRes = await this.pool.query(
        `INSERT INTO vehicle_damage_points
          (inspection_id, vehicle_id, zone_key, severity, description, repair_cost)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          insp.id,
          input.vehicleId,
          dp.zoneKey,
          dp.severity,
          dp.description?.trim() || null,
          dp.repairCost ?? 0,
        ],
      );
      const r = dpRes.rows[0]!;
      insertedDamage.push({
        id: r.id,
        inspectionId: r.inspection_id,
        vehicleId: r.vehicle_id,
        zoneKey: r.zone_key,
        severity: r.severity,
        description: r.description ?? null,
        repairCost: Number(r.repair_cost ?? 0),
        isResolved: Boolean(r.is_resolved),
        createdAt: new Date(r.created_at),
      });
    }

    await this.pool.query(
      `INSERT INTO vehicle_odometer_logs
        (company_id, vehicle_id, source, reference_label, odometer_km, delta_km, recorded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [
        input.companyId,
        input.vehicleId,
        input.inspectionType,
        input.bookingRef?.trim() || input.customerName?.trim() || "Inspection",
        input.odometerKm,
        deltaKm,
        input.inspectedBy || null,
      ],
    );

    if (input.odometerKm > prevKm) {
      await this.pool.query(
        `UPDATE fleet_vehicles SET mileage_odometer = $1, updated_at = NOW() WHERE id = $2 AND company_id = $3`,
        [input.odometerKm, input.vehicleId, input.companyId],
      );
    }

    return {
      id: insp.id,
      companyId: insp.company_id,
      vehicleId: insp.vehicle_id,
      inspectionType: insp.inspection_type,
      bookingRef: insp.booking_ref ?? null,
      customerName: insp.customer_name ?? null,
      odometerKm: Number(insp.odometer_km ?? 0),
      hasAccident: Boolean(insp.has_accident),
      accidentNotes: insp.accident_notes ?? null,
      inspectedBy: insp.inspected_by ?? null,
      inspectedAt: new Date(insp.inspected_at),
      damagePoints: insertedDamage,
    };
  }

  // ============================================================================
  // Phase 2: Bookable Fleet, Customers & Rental Contracts
  // ============================================================================

  async toggleFleetVehicleBookable(
    companyId: string,
    vehicleId: string,
    isBookable: boolean,
  ): Promise<FleetVehicleRecord | null> {
    const res = await this.pool.query<DbFleetVehicleRow>(
      `UPDATE fleet_vehicles
       SET is_bookable = $1,
           published_to_fleet_at = CASE WHEN $1 THEN COALESCE(published_to_fleet_at, NOW()) ELSE NULL END,
           updated_at = NOW()
       WHERE id = $2 AND company_id = $3
       RETURNING *`,
      [isBookable, vehicleId, companyId],
    );
    const row = res.rows[0];
    return row ? mapFleetVehicleRow(row) : null;
  }

  private mapCustomerRow(r: Record<string, unknown>): CustomerRecord {
    return {
      id: String(r.id),
      customerCode: (r.customer_code as string | undefined) ?? undefined,
      companyId: String(r.company_id),
      fullName: String(r.full_name),
      phone: String(r.phone),
      secondaryPhone: (r.secondary_phone as string | null) ?? null,
      email: (r.email as string | null) ?? null,
      nationalId: (r.national_id as string | null) ?? null,
      nationalIdExpiry: r.national_id_expiry ? new Date(String(r.national_id_expiry)).toISOString().slice(0, 10) : null,
      driverLicenseNo: (r.driver_license_no as string | null) ?? null,
      licenseExpiry: r.license_expiry ? new Date(String(r.license_expiry)).toISOString().slice(0, 10) : null,
      nationality: (r.nationality as string | null) ?? null,
      address: (r.address as string | null) ?? null,
      workAddress: (r.work_address as string | null) ?? null,
      notes: (r.notes as string | null) ?? null,
      signatureDataUrl: (r.signature_data_url as string | null) ?? null,
      source: r.source ? String(r.source) : "direct",
      partnerKeyId: (r.partner_key_id as string | null) ?? null,
      partnerName: (r.partner_name as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  async listCustomers(companyId: string): Promise<CustomerRecord[]> {
    const res = await this.pool.query(
      `SELECT * FROM customers WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => this.mapCustomerRow(r));
  }

  async createCustomer(input: {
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
  }): Promise<CustomerRecord> {
    const seqRes = await this.pool.query<{ max_seq: number }>(
      `SELECT COALESCE(MAX((REGEXP_MATCH(customer_code, '^(?:CUS-)?(\\d+)$'))[1]::int), 0) AS max_seq
       FROM customers
       WHERE company_id = $1`,
      [input.companyId],
    );
    const customerCode = String(Number(seqRes.rows[0]?.max_seq ?? 0) + 1).padStart(4, "0");

    const res = await this.pool.query(
      `INSERT INTO customers
        (company_id, customer_code, full_name, phone, secondary_phone, email, national_id, national_id_expiry, driver_license_no, license_expiry, nationality, address, work_address, notes, source, partner_key_id, partner_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING *`,
      [
        input.companyId,
        customerCode,
        input.fullName.trim(),
        input.phone.trim(),
        input.secondaryPhone?.trim() || null,
        input.email?.trim() || null,
        input.nationalId?.trim() || null,
        input.nationalIdExpiry || null,
        input.driverLicenseNo?.trim() || null,
        input.licenseExpiry || null,
        input.nationality?.trim() || null,
        input.address?.trim() || null,
        input.workAddress?.trim() || null,
        input.notes?.trim() || null,
        input.source || "direct",
        input.partnerKeyId || null,
        input.partnerName?.trim() || null,
      ],
    );
    return this.mapCustomerRow(res.rows[0]!);
  }

  async updateCustomer(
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
  ): Promise<CustomerRecord | null> {
    const res = await this.pool.query(
      `UPDATE customers
       SET full_name = $1, phone = $2, secondary_phone = $3, email = $4, national_id = $5,
           national_id_expiry = $6, driver_license_no = $7, license_expiry = $8, nationality = $9,
           address = $10, work_address = $11, notes = $12, updated_at = NOW()
       WHERE id = $13 AND company_id = $14
       RETURNING *`,
      [
        input.fullName.trim(),
        input.phone.trim(),
        input.secondaryPhone?.trim() || null,
        input.email?.trim() || null,
        input.nationalId?.trim() || null,
        input.nationalIdExpiry || null,
        input.driverLicenseNo?.trim() || null,
        input.licenseExpiry || null,
        input.nationality?.trim() || null,
        input.address?.trim() || null,
        input.workAddress?.trim() || null,
        input.notes?.trim() || null,
        customerId,
        companyId,
      ],
    );
    return res.rows[0] ? this.mapCustomerRow(res.rows[0]) : null;
  }

  async deleteCustomer(companyId: string, customerId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM customers WHERE id = $1 AND company_id = $2`,
      [customerId, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  private formatPgDate(val: unknown): string {
    if (val instanceof Date) {
      const y = val.getFullYear();
      const m = String(val.getMonth() + 1).padStart(2, "0");
      const d = String(val.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    }
    return String(val ?? "").slice(0, 10);
  }

  private mapRentalContractRow(r: Record<string, unknown>): RentalContractRecord {
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      branchId: String(r.branch_id),
      contractNumber: String(r.contract_number),
      vehicleId: String(r.vehicle_id),
      customerId: String(r.customer_id),
      status: r.status as RentalContractStatus,
      startDate: this.formatPgDate(r.start_date),
      endDate: this.formatPgDate(r.end_date),
      returnTime: (r.return_time as string | null) ?? null,
      pickupOdometer: Number(r.pickup_odometer || r.vehicle_mileage_odometer || 0),
      returnOdometer: r.return_odometer != null ? Number(r.return_odometer) : null,
      dailyRate: Number(r.daily_rate ?? 0),
      totalDays: Number(r.total_days ?? 1),
      subtotal: Number(r.subtotal ?? 0),
      discount: Number(r.discount ?? 0),
      insuranceFee: Number(r.insurance_fee ?? 0),
      extraCharges: Number(r.extra_charges ?? 0),
      totalAmount: Number(r.total_amount ?? 0),
      paidAmount: Number(r.paid_amount ?? 0),
      depositAmount: Number(r.deposit_amount ?? 0),
      notes: (r.notes as string | null) ?? null,
      returnCondition: (r.return_condition as string | null) ?? null,
      secondDriverName: (r.second_driver_name as string | null) ?? null,
      secondDriverLicenseNo: (r.second_driver_license_no as string | null) ?? null,
      secondDriverLicenseExpiry: (r.second_driver_license_expiry as string | null) ?? null,
      secondDriverNationalId: (r.second_driver_national_id as string | null) ?? null,
      secondDriverNationalIdExpiry: (r.second_driver_national_id_expiry as string | null) ?? null,
      sponsorName: (r.sponsor_name as string | null) ?? null,
      sponsorNationalId: (r.sponsor_national_id as string | null) ?? null,
      sponsorPhone: (r.sponsor_phone as string | null) ?? null,
      returnedAt: r.returned_at ? new Date(String(r.returned_at)) : null,
      customerSignatureDataUrl: (r.customer_signature_data_url as string | null) ?? null,
      signedAt: r.signed_at ? new Date(String(r.signed_at)) : null,
      createdByUserId: (r.created_by_user_id as string | null) ?? null,
      createdByUserName: (r.created_by_user_name as string | null) ?? null,
      createdByUserSignatureDataUrl: (r.created_by_user_signature_data_url as string | null) ?? null,
      cancelledByUserId: (r.cancelled_by_user_id as string | null) ?? null,
      cancelledByUserName: (r.cancelled_by_user_name as string | null) ?? null,
      cancelledAt: r.cancelled_at ? new Date(String(r.cancelled_at)) : null,
      receivedByUserId: (r.received_by_user_id as string | null) ?? null,
      receivedByUserName: (r.received_by_user_name as string | null) ?? null,
      receivedByUserSignatureDataUrl: (r.received_by_user_signature_data_url as string | null) ?? null,
      actualDays: r.actual_days != null ? Number(r.actual_days) : null,
      returnContractImageUrl: (r.return_contract_image_url as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      vehicleAssetCode: (r.vehicle_asset_code as string | undefined) ?? undefined,
      vehiclePlate: (r.vehicle_plate as string | undefined) ?? undefined,
      vehicleName: (r.vehicle_name as string | undefined) ?? undefined,
      vehicleMake: (r.vehicle_make as string | undefined) ?? undefined,
      vehicleModel: (r.vehicle_model as string | undefined) ?? undefined,
      vehicleModelYear: r.vehicle_model_year != null ? Number(r.vehicle_model_year) : undefined,
      vehicleCategory: (r.vehicle_category as string | undefined) ?? undefined,
      vehicleSippCode: (r.vehicle_sipp_code as string | null) ?? null,
      vehicleColor: (r.vehicle_color as string | undefined) ?? undefined,
      vehicleInsuranceCompany: (r.vehicle_insurance_company as string | null) ?? null,
      vehicleInsuranceExpiry: r.vehicle_insurance_expiry
        ? this.formatPgDate(r.vehicle_insurance_expiry)
        : null,
      vehicleDailyKmLimit: r.vehicle_daily_km_limit != null ? Number(r.vehicle_daily_km_limit) : null,
      vehicleExtraKmRate: r.vehicle_extra_km_rate != null ? Number(r.vehicle_extra_km_rate) : null,
      customerName: (r.customer_name as string | undefined) ?? undefined,
      customerCode: (r.customer_code as string | undefined) ?? undefined,
      customerPhone: (r.customer_phone as string | undefined) ?? undefined,
      customerSecondaryPhone: (r.customer_secondary_phone as string | null) ?? null,
      customerNationality: (r.customer_nationality as string | null) ?? null,
      customerNationalId: (r.customer_national_id as string | null) ?? null,
      customerNationalIdExpiry: r.customer_national_id_expiry
        ? this.formatPgDate(r.customer_national_id_expiry)
        : null,
      customerDriverLicenseNo: (r.customer_driver_license_no as string | null) ?? null,
      customerLicenseExpiry: r.customer_license_expiry
        ? this.formatPgDate(r.customer_license_expiry)
        : null,
      customerAddress: (r.customer_address as string | null) ?? null,
      customerWorkAddress: (r.customer_work_address as string | null) ?? null,
      branchName: (r.branch_name as string | undefined) ?? undefined,
      currencyCode: (r.currency_code as string | undefined)?.trim() || undefined,
      companyName: (r.company_name as string | null) ?? null,
      companyLogoUrl: (r.company_logo_url as string | null) ?? null,
      parentCompanyName: (r.parent_company_name as string | null) ?? null,
      parentCompanyLogoUrl: (r.parent_company_logo_url as string | null) ?? null,
    };
  }

  async listRentalContracts(companyId: string): Promise<RentalContractRecord[]> {
    const res = await this.pool.query(
      `SELECT rc.*,
              fv.asset_code AS vehicle_asset_code,
              fv.license_plate AS vehicle_plate,
              CONCAT_WS(' ', vv.make, vv.model, vv.model_year) AS vehicle_name,
              vv.make AS vehicle_make,
              vv.model AS vehicle_model,
              vv.model_year AS vehicle_model_year,
              vv.category AS vehicle_category,
              vv.sipp_code AS vehicle_sipp_code,
              fv.color AS vehicle_color,
              fv.mileage_odometer AS vehicle_mileage_odometer,
              COALESCE(NULLIF(TRIM(fv.insurance_company), ''), vip.provider_name) AS vehicle_insurance_company,
              COALESCE(fv.insurance_expiry, vip.end_date) AS vehicle_insurance_expiry,
              COALESCE(NULLIF(fv.daily_km_limit, 0), vv.daily_km_limit, 0) AS vehicle_daily_km_limit,
              COALESCE(NULLIF(fv.extra_km_rate, 0), vv.extra_km_rate, 0) AS vehicle_extra_km_rate,
              cu.full_name AS customer_name,
              cu.customer_code AS customer_code,
              cu.phone AS customer_phone,
              cu.secondary_phone AS customer_secondary_phone,
              cu.nationality AS customer_nationality,
              cu.national_id AS customer_national_id,
              cu.national_id_expiry AS customer_national_id_expiry,
              cu.driver_license_no AS customer_driver_license_no,
              cu.license_expiry AS customer_license_expiry,
              cu.address AS customer_address,
              cu.work_address AS customer_work_address,
              br.name AS branch_name,
              comp.name AS company_name,
              comp.logo_url AS company_logo_url,
              COALESCE(pc.name, npc.name) AS parent_company_name,
              COALESCE(pc.logo_url, npc.logo_url) AS parent_company_logo_url,
              COALESCE(NULLIF(TRIM(br.currency_code), ''), NULLIF(TRIM(comp.base_currency), ''), 'EGP') AS currency_code,
              COALESCE(rcu.full_name, rcu.email) AS created_by_user_name,
              rcu.signature_data_url AS created_by_user_signature_data_url,
              COALESCE(ccu.full_name, ccu.email) AS cancelled_by_user_name,
              COALESCE(rcvu.full_name, rcvu.email) AS received_by_user_name,
              rcvu.signature_data_url AS received_by_user_signature_data_url
       FROM rental_contracts rc
       JOIN fleet_vehicles fv ON fv.id = rc.vehicle_id
       LEFT JOIN vehicle_variants vv ON vv.id = fv.variant_id
       LEFT JOIN LATERAL (
         SELECT provider_name, end_date
         FROM vehicle_insurance_policies
         WHERE vehicle_id = fv.id AND company_id = rc.company_id
         ORDER BY end_date DESC NULLS LAST, created_at DESC
         LIMIT 1
       ) vip ON TRUE
       JOIN customers cu ON cu.id = rc.customer_id
       LEFT JOIN branches br ON br.id = rc.branch_id
       LEFT JOIN companies comp ON comp.id = rc.company_id
       LEFT JOIN companies pc ON pc.id = comp.parent_company_id
       LEFT JOIN LATERAL (
         SELECT mc.name, mc.logo_url
         FROM company_network_links cnl
         JOIN companies mc ON mc.id = cnl.main_company_id
         WHERE cnl.local_company_id = comp.id AND cnl.status != 'revoked'
         ORDER BY cnl.created_at DESC
         LIMIT 1
       ) npc ON TRUE
       LEFT JOIN users rcu ON rcu.id = rc.created_by_user_id
       LEFT JOIN users ccu ON ccu.id = rc.cancelled_by_user_id
       LEFT JOIN users rcvu ON rcvu.id = rc.received_by_user_id
       WHERE rc.company_id = $1
       ORDER BY rc.created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => this.mapRentalContractRow(r));
  }

  async createRentalContract(input: {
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
  }): Promise<RentalContractRecord> {
    const countRes = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM rental_contracts WHERE company_id = $1`,
      [input.companyId],
    );
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    const contractNumber = `RC-${String(nextNum).padStart(4, "0")}`;

    let effectiveSignature = input.customerSignatureDataUrl?.trim() || null;
    if (!effectiveSignature) {
      const custSigRes = await this.pool.query<{ signature_data_url: string | null }>(
        `SELECT signature_data_url FROM customers WHERE id = $1 AND company_id = $2`,
        [input.customerId, input.companyId],
      );
      effectiveSignature = custSigRes.rows[0]?.signature_data_url?.trim() || null;
    }

    const res = await this.pool.query(
      `INSERT INTO rental_contracts
        (company_id, branch_id, contract_number, vehicle_id, customer_id, status,
         start_date, end_date, return_time, pickup_odometer, daily_rate, total_days,
         subtotal, discount, insurance_fee, extra_charges, total_amount, paid_amount, deposit_amount,
         notes, second_driver_name, second_driver_license_no, second_driver_license_expiry, second_driver_national_id, second_driver_national_id_expiry, sponsor_name, sponsor_national_id, sponsor_phone,
         customer_signature_data_url, signed_at, reservation_id, created_by_user_id)
       VALUES ($1,$2,$3,$4,$5,'active',$6,$7,$27,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$28,$29,$30,$21,$22,$23,$24::text, CASE WHEN $24::text IS NOT NULL THEN NOW() ELSE NULL END, $25, $26)
       RETURNING *`,
      [
        input.companyId,
        input.branchId,
        contractNumber,
        input.vehicleId,
        input.customerId,
        input.startDate,
        input.endDate,
        input.pickupOdometer,
        input.dailyRate,
        input.totalDays,
        input.subtotal,
        input.discount ?? 0,
        input.insuranceFee ?? 0,
        input.extraCharges ?? 0,
        input.totalAmount,
        input.paidAmount ?? 0,
        input.depositAmount ?? 0,
        input.notes?.trim() || null,
        input.secondDriverName?.trim() || null,
        input.secondDriverLicenseNo?.trim() || null,
        input.sponsorName?.trim() || null,
        input.sponsorNationalId?.trim() || null,
        input.sponsorPhone?.trim() || null,
        effectiveSignature,
        input.reservationId || null,
        input.createdByUserId || null,
        input.returnTime?.trim() || null,
        input.secondDriverLicenseExpiry?.trim() || null,
        input.secondDriverNationalId?.trim() || null,
        input.secondDriverNationalIdExpiry?.trim() || null,
      ],
    );

    // Mark vehicle on_rent if start_date <= today and log pickup odometer
    const prevVehRes = await this.pool.query(
      `SELECT mileage_odometer FROM fleet_vehicles WHERE id = $1 AND company_id = $2`,
      [input.vehicleId, input.companyId],
    );
    const prevOdo = Number(prevVehRes.rows[0]?.mileage_odometer ?? 0);
    const todayIso = this.formatPgDate(new Date());
    const nextVehicleStatus = input.startDate <= todayIso ? "on_rent" : "reserved";
    await this.pool.query(
      `UPDATE fleet_vehicles SET status = $4, mileage_odometer = GREATEST(mileage_odometer, $3), updated_at = NOW() WHERE id = $1 AND company_id = $2`,
      [input.vehicleId, input.companyId, input.pickupOdometer, nextVehicleStatus],
    );
    await this.pool.query(
      `INSERT INTO vehicle_odometer_logs (company_id, vehicle_id, source, reference_label, odometer_km, delta_km)
       VALUES ($1, $2, 'contract_pickup', $3, $4, $5)`,
      [
        input.companyId,
        input.vehicleId,
        contractNumber,
        input.pickupOdometer,
        Math.max(0, input.pickupOdometer - prevOdo),
      ],
    );

    const contracts = await this.listRentalContracts(input.companyId);
    const created = contracts.find((c) => c.id === res.rows[0]!.id);
    return created ?? this.mapRentalContractRow(res.rows[0]!);
  }

  async signRentalContract(
    companyId: string,
    contractId: string,
    signatureDataUrl: string,
  ): Promise<RentalContractRecord | null> {
    const res = await this.pool.query<{ id: string; customer_id: string }>(
      `UPDATE rental_contracts
       SET customer_signature_data_url = $1,
           signed_at = NOW(),
           updated_at = NOW()
       WHERE id = $2 AND company_id = $3
       RETURNING id, customer_id`,
      [signatureDataUrl, contractId, companyId],
    );
    if (!res.rows[0]) return null;
    await this.pool.query(
      `UPDATE customers
       SET signature_data_url = $1,
           updated_at = NOW()
       WHERE id = $2 AND company_id = $3`,
      [signatureDataUrl, res.rows[0].customer_id, companyId],
    );
    const list = await this.listRentalContracts(companyId);
    return list.find((c) => c.id === contractId) ?? null;
  }

  async completeRentalContract(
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
  ): Promise<RentalContractRecord | null> {
    const existingRes = await this.pool.query(
      `SELECT * FROM rental_contracts WHERE id = $1 AND company_id = $2`,
      [contractId, companyId],
    );
    const existing = existingRes.rows[0];
    if (!existing) return null;

    const effectiveDays =
      input.actualDays != null && input.actualDays >= 1
        ? Math.round(input.actualDays)
        : Number(existing.total_days ?? 1);
    const newSubtotal =
      input.actualDays != null && input.actualDays >= 1
        ? Number(existing.daily_rate ?? 0) * effectiveDays
        : Number(existing.subtotal ?? 0);
    const extra = Number(input.extraCharges ?? existing.extra_charges ?? 0);
    const newTotal = Math.max(
      0,
      newSubtotal -
        Number(existing.discount ?? 0) +
        Number(existing.insurance_fee ?? 0) +
        extra,
    );

    await this.pool.query(
      `UPDATE rental_contracts
       SET status = 'completed',
           return_odometer = $1,
           extra_charges = $2,
           total_amount = $3,
           paid_amount = COALESCE($4, paid_amount),
           return_condition = COALESCE($5, return_condition),
           notes = COALESCE($6, notes),
           actual_days = $9,
           subtotal = $10,
           returned_at = COALESCE($11::timestamptz, NOW()),
           received_by_user_id = $12,
           return_contract_image_url = COALESCE($13, return_contract_image_url),
           updated_at = NOW()
       WHERE id = $7 AND company_id = $8`,
      [
        input.returnOdometer,
        extra,
        newTotal,
        input.paidAmount ?? null,
        input.returnCondition?.trim() || null,
        input.notes?.trim() || null,
        contractId,
        companyId,
        effectiveDays,
        newSubtotal,
        input.returnedAt || null,
        input.receivedByUserId || null,
        input.returnContractImageUrl || null,
      ],
    );

    const deltaKm = Math.max(0, input.returnOdometer - Number(existing.pickup_odometer ?? 0));
    await this.pool.query(
      `INSERT INTO vehicle_odometer_logs
        (company_id, vehicle_id, source, reference_label, odometer_km, delta_km)
       VALUES ($1, $2, 'contract_return', $3, $4, $5)`,
      [companyId, existing.vehicle_id, existing.contract_number, input.returnOdometer, deltaKm],
    );

    await this.pool.query(
      `UPDATE fleet_vehicles
       SET status = 'available',
           mileage_odometer = GREATEST(mileage_odometer, $1),
           updated_at = NOW()
       WHERE id = $2 AND company_id = $3`,
      [input.returnOdometer, existing.vehicle_id, companyId],
    );

    const list = await this.listRentalContracts(companyId);
    return list.find((c) => c.id === contractId) ?? null;
  }

  async cancelRentalContract(
    companyId: string,
    contractId: string,
    cancelledByUserId?: string | null,
  ): Promise<RentalContractRecord | null> {
    const existingRes = await this.pool.query(
      `SELECT * FROM rental_contracts WHERE id = $1 AND company_id = $2`,
      [contractId, companyId],
    );
    const existing = existingRes.rows[0];
    if (!existing) return null;

    await this.pool.query(
      `UPDATE rental_contracts
       SET status = 'cancelled',
           cancelled_by_user_id = $3,
           cancelled_at = NOW(),
           updated_at = NOW()
       WHERE id = $1 AND company_id = $2`,
      [contractId, companyId, cancelledByUserId || null],
    );

    if (existing.status === "active") {
      await this.pool.query(
        `UPDATE fleet_vehicles SET status = 'available', updated_at = NOW() WHERE id = $1 AND company_id = $2`,
        [existing.vehicle_id, companyId],
      );
    }

    const list = await this.listRentalContracts(companyId);
    return list.find((c) => c.id === contractId) ?? null;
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
  ): Promise<RentalContractRecord | null> {
    const prevRes = await this.pool.query<{ end_date: string }>(
      `SELECT end_date::text AS end_date FROM rental_contracts WHERE id = $1 AND company_id = $2 AND status = 'active'`,
      [contractId, companyId],
    );
    if (!prevRes.rows[0]) return null;
    const prevEndDate = input.startDate || this.formatPgDate(prevRes.rows[0].end_date);

    const res = await this.pool.query(
      `UPDATE rental_contracts
       SET end_date = $3::date,
           total_days = $4,
           subtotal = $5,
           total_amount = $6,
           notes = COALESCE($7, notes),
           daily_rate = COALESCE($8, daily_rate),
           updated_at = NOW()
       WHERE id = $1 AND company_id = $2 AND status = 'active'
       RETURNING id`,
      [
        contractId,
        companyId,
        input.endDate,
        input.totalDays,
        input.subtotal,
        input.totalAmount,
        input.notes !== undefined ? input.notes : null,
        input.dailyRate ?? null,
      ],
    );
    if (!res.rows[0]) return null;

    await this.pool.query(
      `INSERT INTO rental_contract_extensions (
         company_id, contract_id, extension_number, start_date, added_days, end_date,
         daily_rate, extension_cost, notes, created_by_user_id
       )
       VALUES (
         $1, $2,
         COALESCE((SELECT MAX(extension_number) FROM rental_contract_extensions WHERE contract_id = $2), 0) + 1,
         $3::date, $4, $5::date, $6, $7, $8, $9
       )`,
      [
        companyId,
        contractId,
        prevEndDate,
        input.addedDays ?? 1,
        input.endDate,
        input.dailyRate ?? 0,
        input.extensionCost ?? 0,
        input.notes ?? null,
        input.createdByUserId ?? null,
      ],
    );

    const list = await this.listRentalContracts(companyId);
    return list.find((c) => c.id === contractId) ?? null;
  }

  async listContractExtensions(
    companyId: string,
    contractId: string,
  ): Promise<import("./contracts/rentals.ts").ContractExtensionRecord[]> {
    const res = await this.pool.query(
      `SELECT e.*, COALESCE(u.full_name, u.email) AS created_by_user_name
       FROM rental_contract_extensions e
       LEFT JOIN users u ON u.id = e.created_by_user_id
       WHERE e.company_id = $1 AND e.contract_id = $2
       ORDER BY e.extension_number ASC`,
      [companyId, contractId],
    );
    return res.rows.map((r) => ({
      id: String(r.id),
      companyId: String(r.company_id),
      contractId: String(r.contract_id),
      extensionNumber: Number(r.extension_number),
      startDate: this.formatPgDate(r.start_date),
      addedDays: Number(r.added_days),
      endDate: this.formatPgDate(r.end_date),
      dailyRate: Number(r.daily_rate ?? 0),
      extensionCost: Number(r.extension_cost ?? 0),
      notes: (r.notes as string | null) ?? null,
      createdByUserId: (r.created_by_user_id as string | null) ?? null,
      createdByUserName: (r.created_by_user_name as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
    }));
  }

  private mapContractVoucherRow(r: Record<string, unknown>): ContractVoucherRecord {
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      branchId: (r.branch_id as string | null) ?? null,
      contractId: String(r.contract_id),
      contractNumber: (r.contract_number as string | undefined) ?? undefined,
      customerName: (r.customer_name as string | undefined) ?? undefined,
      voucherNumber: String(r.voucher_number),
      voucherType: r.voucher_type as ContractVoucherType,
      amount: Number(r.amount ?? 0),
      currencyCode: String(r.currency_code || "EGP"),
      paymentMethod: r.payment_method as VoucherPaymentMethod,
      paymentDate: this.formatPgDate(r.payment_date),
      referenceNo: (r.reference_no as string | null) ?? null,
      bankName: (r.bank_name as string | null) ?? null,
      description: (r.description as string | null) ?? null,
      createdByUserId: (r.created_by_user_id as string | null) ?? null,
      createdByUserName: (r.created_by_user_name as string | null) ?? null,
      createdByUserSignatureDataUrl: (r.created_by_user_signature_data_url as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
    };
  }

  async listContractVouchers(
    companyId: string,
    contractId: string,
  ): Promise<ContractVoucherRecord[]> {
    const res = await this.pool.query(
      `SELECT cv.*,
              rc.contract_number,
              cu.full_name AS customer_name,
              COALESCE(u.full_name, u.email) AS created_by_user_name,
              u.signature_data_url AS created_by_user_signature_data_url
       FROM contract_vouchers cv
       JOIN rental_contracts rc ON rc.id = cv.contract_id
       JOIN customers cu ON cu.id = rc.customer_id
       LEFT JOIN users u ON u.id = cv.created_by_user_id
       WHERE cv.company_id = $1 AND cv.contract_id = $2
       ORDER BY cv.created_at DESC`,
      [companyId, contractId],
    );
    return res.rows.map((r) => this.mapContractVoucherRow(r));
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
        ? "REC"
        : input.voucherType === "payment"
          ? "PAY"
          : "REF";
    const countRes = await this.pool.query<{ cnt: number }>(
      `SELECT COUNT(*)::int AS cnt FROM contract_vouchers WHERE company_id = $1 AND voucher_type = $2`,
      [input.companyId, input.voucherType],
    );
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    const voucherNumber = `${prefix}-${String(nextNum).padStart(4, "0")}`;

    const res = await this.pool.query(
      `INSERT INTO contract_vouchers
        (company_id, branch_id, contract_id, voucher_number, voucher_type,
         amount, currency_code, payment_method, payment_date,
         reference_no, bank_name, description, created_by_user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING *`,
      [
        input.companyId,
        input.branchId,
        input.contractId,
        voucherNumber,
        input.voucherType,
        input.amount,
        input.currencyCode,
        input.paymentMethod,
        input.paymentDate,
        input.referenceNo?.trim() || null,
        input.bankName?.trim() || null,
        input.description?.trim() || null,
        input.createdByUserId || null,
      ],
    );

    if (input.voucherType === "receipt") {
      await this.pool.query(
        `UPDATE rental_contracts
         SET paid_amount = COALESCE(paid_amount, 0) + $3,
             updated_at = NOW()
         WHERE id = $1 AND company_id = $2`,
        [input.contractId, input.companyId, input.amount],
      );
    } else if (input.voucherType === "refund") {
      await this.pool.query(
        `UPDATE rental_contracts
         SET paid_amount = GREATEST(0, COALESCE(paid_amount, 0) - $3),
             updated_at = NOW()
         WHERE id = $1 AND company_id = $2`,
        [input.contractId, input.companyId, input.amount],
      );
    }

    const list = await this.listContractVouchers(input.companyId, input.contractId);
    const created = list.find((v) => v.id === res.rows[0]!.id);
    return created ?? this.mapContractVoucherRow(res.rows[0]!);
  }

  // --- Drivers Directory ---
  private mapDriverRow(r: Record<string, unknown>): DriverRecord {
    const fmtDate = (d: unknown) =>
      typeof d === "string" ? d.slice(0, 10) : new Date(String(d)).toISOString().slice(0, 10);
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      fullName: String(r.full_name),
      phonePrimary: String(r.phone_primary),
      phoneSecondary: (r.phone_secondary as string | null) ?? null,
      email: (r.email as string | null) ?? null,
      licenseNumber: String(r.license_number),
      licenseIssueDate: fmtDate(r.license_issue_date),
      licenseExpiryDate: fmtDate(r.license_expiry_date),
      passportNumber: (r.passport_number as string | null) ?? null,
      nationalIdNumber: (r.national_id_number as string | null) ?? null,
      idCardPhotoUrl: (r.id_card_photo_url as string | null) ?? null,
      passportPhotoUrl: (r.passport_photo_url as string | null) ?? null,
      licensePhotoUrl: (r.license_photo_url as string | null) ?? null,
      address: (r.address as string | null) ?? null,
      status: (r.status as "active" | "inactive") ?? "active",
      createdByUserId: (r.created_by_user_id as string | null) ?? null,
      createdByUserName: (r.created_by_user_name as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  async listDrivers(companyId: string): Promise<DriverRecord[]> {
    const res = await this.pool.query(
      `SELECT d.*, COALESCE(u.full_name, u.email) AS created_by_user_name
       FROM drivers d
       LEFT JOIN users u ON u.id = d.created_by_user_id
       WHERE d.company_id = $1
       ORDER BY d.created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => this.mapDriverRow(r));
  }

  async createDriver(input: {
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
  }): Promise<DriverRecord> {
    const res = await this.pool.query(
      `INSERT INTO drivers
        (company_id, full_name, phone_primary, phone_secondary, email,
         license_number, license_issue_date, license_expiry_date, passport_number,
         national_id_number, id_card_photo_url, passport_photo_url, license_photo_url,
         address, status, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7::date, $8::date, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [
        input.companyId,
        input.fullName.trim(),
        input.phonePrimary.trim(),
        input.phoneSecondary?.trim() || null,
        input.email?.trim() || null,
        input.licenseNumber.trim(),
        input.licenseIssueDate,
        input.licenseExpiryDate,
        input.passportNumber?.trim() || null,
        input.nationalIdNumber?.trim() || null,
        input.idCardPhotoUrl || null,
        input.passportPhotoUrl || null,
        input.licensePhotoUrl || null,
        input.address?.trim() || null,
        input.status ?? "active",
        input.createdByUserId ?? null,
      ],
    );
    const list = await this.listDrivers(input.companyId);
    return list.find((d) => d.id === res.rows[0]!.id) ?? this.mapDriverRow(res.rows[0]!);
  }

  async updateDriver(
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
      nationalIdNumber?: string | null;
      idCardPhotoUrl?: string | null;
      passportPhotoUrl?: string | null;
      licensePhotoUrl?: string | null;
      address?: string | null;
      status?: "active" | "inactive";
    },
  ): Promise<DriverRecord | null> {
    const res = await this.pool.query(
      `UPDATE drivers
       SET full_name = $3,
           phone_primary = $4,
           phone_secondary = $5,
           email = $6,
           license_number = $7,
           license_issue_date = $8::date,
           license_expiry_date = $9::date,
           passport_number = $10,
           national_id_number = $11,
           id_card_photo_url = $12,
           passport_photo_url = $13,
           license_photo_url = $14,
           address = $15,
           status = COALESCE($16, status),
           updated_at = NOW()
       WHERE id = $1 AND company_id = $2
       RETURNING id`,
      [
        driverId,
        companyId,
        input.fullName.trim(),
        input.phonePrimary.trim(),
        input.phoneSecondary?.trim() || null,
        input.email?.trim() || null,
        input.licenseNumber.trim(),
        input.licenseIssueDate,
        input.licenseExpiryDate,
        input.passportNumber?.trim() || null,
        input.nationalIdNumber?.trim() || null,
        input.idCardPhotoUrl || null,
        input.passportPhotoUrl || null,
        input.licensePhotoUrl || null,
        input.address?.trim() || null,
        input.status ?? null,
      ],
    );
    if (!res.rows[0]) return null;
    const list = await this.listDrivers(companyId);
    return list.find((d) => d.id === driverId) ?? null;
  }

  async deleteDriver(companyId: string, driverId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM drivers WHERE id = $1 AND company_id = $2`,
      [driverId, companyId],
    );
    return (res.rowCount ?? 0) > 0;
  }

  // --- Vehicle Movements & Branch Transfers ---
  private mapVehicleMovementRow(r: Record<string, unknown>): VehicleMovementRecord {
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      movementNumber: String(r.movement_number),
      vehicleId: String(r.vehicle_id),
      fromBranchId: r.from_branch_id ? String(r.from_branch_id) : null,
      toBranchId: String(r.to_branch_id),
      driverId: String(r.driver_id),
      status: r.status as "in_transit" | "received" | "cancelled",
      dispatchOdometerKm: Number(r.dispatch_odometer_km ?? 0),
      arrivalOdometerKm: r.arrival_odometer_km != null ? Number(r.arrival_odometer_km) : null,
      dispatchedByUserId: (r.dispatched_by_user_id as string | null) ?? null,
      receivedByUserId: (r.received_by_user_id as string | null) ?? null,
      dispatchedAt: new Date(String(r.dispatched_at)),
      receivedAt: r.received_at ? new Date(String(r.received_at)) : null,
      notes: (r.notes as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
      vehicleName: (r.vehicle_name as string | null) ?? null,
      vehicleAssetCode: (r.vehicle_asset_code as string | null) ?? null,
      vehiclePlate: (r.vehicle_plate as string | null) ?? null,
      fromBranchName: (r.from_branch_name as string | null) ?? null,
      toBranchName: (r.to_branch_name as string | null) ?? null,
      driverName: (r.driver_name as string | null) ?? null,
      driverPhone: (r.driver_phone as string | null) ?? null,
      dispatchedByUserName: (r.dispatched_by_user_name as string | null) ?? null,
      receivedByUserName: (r.received_by_user_name as string | null) ?? null,
    };
  }

  async listVehicleMovements(
    companyId: string,
    filter?: { vehicleId?: string; status?: string; toBranchId?: string },
  ): Promise<VehicleMovementRecord[]> {
    let query = `
      SELECT vm.*,
             fv.asset_code AS vehicle_asset_code,
             fv.license_plate AS vehicle_plate,
             CONCAT_WS(' ', vv.make, vv.model, vv.trim, vv.model_year) AS vehicle_name,
             fb.name AS from_branch_name,
             tb.name AS to_branch_name,
             dr.full_name AS driver_name,
             dr.phone_primary AS driver_phone,
             COALESCE(du.full_name, du.email) AS dispatched_by_user_name,
             COALESCE(ru.full_name, ru.email) AS received_by_user_name
      FROM vehicle_movements vm
      JOIN fleet_vehicles fv ON fv.id = vm.vehicle_id
      LEFT JOIN vehicle_variants vv ON vv.id = fv.variant_id
      LEFT JOIN branches fb ON fb.id = vm.from_branch_id
      LEFT JOIN branches tb ON tb.id = vm.to_branch_id
      LEFT JOIN drivers dr ON dr.id = vm.driver_id
      LEFT JOIN users du ON du.id = vm.dispatched_by_user_id
      LEFT JOIN users ru ON ru.id = vm.received_by_user_id
      WHERE vm.company_id = $1
    `;
    const params: unknown[] = [companyId];
    if (filter?.vehicleId) {
      params.push(filter.vehicleId);
      query += ` AND vm.vehicle_id = $${params.length}`;
    }
    if (filter?.status) {
      params.push(filter.status);
      query += ` AND vm.status = $${params.length}`;
    }
    if (filter?.toBranchId) {
      params.push(filter.toBranchId);
      query += ` AND vm.to_branch_id = $${params.length}`;
    }
    query += ` ORDER BY vm.dispatched_at DESC`;
    const res = await this.pool.query(query, params);
    return res.rows.map((r) => this.mapVehicleMovementRow(r));
  }

  async dispatchVehicleMovement(input: {
    companyId: string;
    vehicleId: string;
    fromBranchId?: string | null;
    toBranchId: string;
    driverId: string;
    dispatchOdometerKm: number;
    dispatchedByUserId?: string | null;
    dispatchedByName?: string | null;
    notes?: string | null;
  }): Promise<VehicleMovementRecord> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const countRes = await client.query(
        `SELECT COUNT(*)::int AS cnt FROM vehicle_movements WHERE company_id = $1`,
        [input.companyId],
      );
      const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
      const movementNumber = `MV-${String(nextNum).padStart(4, "0")}`;

      const prevVehRes = await client.query(
        `SELECT mileage_odometer FROM fleet_vehicles WHERE id = $1 AND company_id = $2`,
        [input.vehicleId, input.companyId],
      );
      const prevOdo = Number(prevVehRes.rows[0]?.mileage_odometer ?? 0);

      const insRes = await client.query(
        `INSERT INTO vehicle_movements
          (company_id, movement_number, vehicle_id, from_branch_id, to_branch_id,
           driver_id, status, dispatch_odometer_km, dispatched_by_user_id, notes)
         VALUES ($1, $2, $3, $4, $5, $6, 'in_transit', $7, $8, $9)
         RETURNING id`,
        [
          input.companyId,
          movementNumber,
          input.vehicleId,
          input.fromBranchId ?? null,
          input.toBranchId,
          input.driverId,
          input.dispatchOdometerKm,
          input.dispatchedByUserId ?? null,
          input.notes?.trim() || null,
        ],
      );

      await client.query(
        `UPDATE fleet_vehicles
         SET mileage_odometer = GREATEST(mileage_odometer, $2),
             is_bookable = FALSE,
             updated_at = NOW()
         WHERE id = $1 AND company_id = $3`,
        [input.vehicleId, input.dispatchOdometerKm, input.companyId],
      );

      await client.query(
        `INSERT INTO vehicle_odometer_logs
          (company_id, vehicle_id, source, reference_label, odometer_km, delta_km, recorded_by)
         VALUES ($1, $2, 'movement_dispatch', $3, $4, $5, $6)`,
        [
          input.companyId,
          input.vehicleId,
          movementNumber,
          input.dispatchOdometerKm,
          Math.max(0, input.dispatchOdometerKm - prevOdo),
          input.dispatchedByName ?? null,
        ],
      );

      await client.query("COMMIT");
      const list = await this.listVehicleMovements(input.companyId, { vehicleId: input.vehicleId });
      return list.find((m) => m.id === insRes.rows[0]!.id)!;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async receiveVehicleMovement(
    companyId: string,
    movementId: string,
    input: {
      arrivalOdometerKm: number;
      receivedByUserId?: string | null;
      receivedByName?: string | null;
      notes?: string | null;
    },
  ): Promise<VehicleMovementRecord | null> {
    const client = await this.pool.connect();
    try {
      await client.query("BEGIN");
      const exRes = await client.query(
        `SELECT * FROM vehicle_movements WHERE id = $1 AND company_id = $2 FOR UPDATE`,
        [movementId, companyId],
      );
      const ex = exRes.rows[0];
      if (!ex || ex.status !== "in_transit") {
        await client.query("ROLLBACK");
        return null;
      }

      const dispatchOdo = Number(ex.dispatch_odometer_km ?? 0);
      const deltaKm = Math.max(0, input.arrivalOdometerKm - dispatchOdo);

      await client.query(
        `UPDATE vehicle_movements
         SET status = 'received',
             arrival_odometer_km = $3,
             received_by_user_id = $4,
             received_at = NOW(),
             notes = COALESCE($5, notes),
             updated_at = NOW()
         WHERE id = $1 AND company_id = $2`,
        [
          movementId,
          companyId,
          input.arrivalOdometerKm,
          input.receivedByUserId ?? null,
          input.notes?.trim() || null,
        ],
      );

      await client.query(
        `UPDATE fleet_vehicles
         SET branch_id = $2,
             mileage_odometer = GREATEST(mileage_odometer, $3),
             updated_at = NOW()
         WHERE id = $1 AND company_id = $4`,
        [ex.vehicle_id, ex.to_branch_id, input.arrivalOdometerKm, companyId],
      );

      await client.query(
        `INSERT INTO vehicle_odometer_logs
          (company_id, vehicle_id, source, reference_label, odometer_km, delta_km, recorded_by)
         VALUES ($1, $2, 'movement_arrival', $3, $4, $5, $6)`,
        [
          companyId,
          ex.vehicle_id,
          ex.movement_number,
          input.arrivalOdometerKm,
          deltaKm,
          input.receivedByName ?? null,
        ],
      );

      await client.query("COMMIT");
      const list = await this.listVehicleMovements(companyId, { vehicleId: ex.vehicle_id });
      return list.find((m) => m.id === movementId) ?? null;
    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }

  async cancelVehicleMovement(companyId: string, movementId: string): Promise<VehicleMovementRecord | null> {
    const res = await this.pool.query(
      `UPDATE vehicle_movements
       SET status = 'cancelled', updated_at = NOW()
       WHERE id = $1 AND company_id = $2 AND status = 'in_transit'
       RETURNING vehicle_id`,
      [movementId, companyId],
    );
    if (!res.rows[0]) return null;
    const list = await this.listVehicleMovements(companyId, { vehicleId: res.rows[0].vehicle_id });
    return list.find((m) => m.id === movementId) ?? null;
  }

  private masterCatalogsEnsured = false;

  private async ensureMasterCatalogTables(): Promise<void> {
    if (this.masterCatalogsEnsured) return;
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS vehicle_colors (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        color_type VARCHAR(120) NOT NULL DEFAULT 'exterior',
        name_en VARCHAR(120) NOT NULL,
        name_ar VARCHAR(120) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE vehicle_colors DROP COLUMN IF EXISTS hex_code;
      ALTER TABLE vehicle_colors ALTER COLUMN color_type TYPE VARCHAR(120);
      CREATE INDEX IF NOT EXISTS idx_vehicle_colors_company ON vehicle_colors(company_id);

      CREATE TABLE IF NOT EXISTS vehicle_body_styles (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        code VARCHAR(64) NOT NULL,
        name_en VARCHAR(120) NOT NULL,
        name_ar VARCHAR(120) NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE vehicle_body_styles DROP COLUMN IF EXISTS sipp_prefix;
      CREATE INDEX IF NOT EXISTS idx_vehicle_body_styles_company ON vehicle_body_styles(company_id);

      CREATE TABLE IF NOT EXISTS fleet_price_lists (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
        name VARCHAR(160) NOT NULL,
        price_list_type VARCHAR(64) NOT NULL DEFAULT 'spot',
        currency_code VARCHAR(16) NOT NULL,
        effective_from DATE,
        effective_to DATE,
        price_type VARCHAR(64) NOT NULL DEFAULT 'daily_bands',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE fleet_price_lists DROP COLUMN IF EXISTS remarks;
      CREATE INDEX IF NOT EXISTS idx_fleet_price_lists_company ON fleet_price_lists(company_id);
    `);
    this.masterCatalogsEnsured = true;
  }

  async deleteVehicleMake(companyId: string, makeId: string): Promise<boolean> {
    await this.pool.query(`DELETE FROM vehicle_models WHERE company_id = $1 AND make_id = $2`, [
      companyId,
      makeId,
    ]);
    const res = await this.pool.query(
      `DELETE FROM vehicle_makes WHERE company_id = $1 AND id = $2`,
      [companyId, makeId],
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async deleteVehicleModel(companyId: string, modelId: string): Promise<boolean> {
    const res = await this.pool.query(
      `DELETE FROM vehicle_models WHERE company_id = $1 AND id = $2`,
      [companyId, modelId],
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async listVehicleColors(companyId: string): Promise<VehicleColorRecord[]> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query<{
      id: string;
      company_id: string;
      color_type: string;
      name_en: string;
      name_ar: string;
      created_at: Date;
    }>(
      `SELECT id, company_id, color_type, name_en, name_ar, created_at FROM vehicle_colors WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => ({
      id: r.id,
      companyId: r.company_id,
      colorType: r.color_type || "exterior",
      nameEn: r.name_en,
      nameAr: r.name_ar,
      createdAt: new Date(r.created_at),
    }));
  }

  async createVehicleColor(input: CreateVehicleColorInput): Promise<VehicleColorRecord> {
    await this.ensureMasterCatalogTables();
    const colorType = input.colorType?.trim() || "exterior";
    const nameEn = (input.nameEn || input.nameAr).trim();
    const nameAr = input.nameAr.trim();
    const res = await this.pool.query<{
      id: string;
      company_id: string;
      color_type: string;
      name_en: string;
      name_ar: string;
      created_at: Date;
    }>(
      `INSERT INTO vehicle_colors (company_id, color_type, name_en, name_ar)
       VALUES ($1, $2, $3, $4)
       RETURNING id, company_id, color_type, name_en, name_ar, created_at`,
      [input.companyId, colorType, nameEn, nameAr],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      companyId: r.company_id,
      colorType: r.color_type || "exterior",
      nameEn: r.name_en,
      nameAr: r.name_ar,
      createdAt: new Date(r.created_at),
    };
  }

  async deleteVehicleColor(companyId: string, colorId: string): Promise<boolean> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `DELETE FROM vehicle_colors WHERE company_id = $1 AND id = $2`,
      [companyId, colorId],
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  async listVehicleBodyStyles(companyId: string): Promise<VehicleBodyStyleRecord[]> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query<{
      id: string;
      company_id: string;
      code: string;
      name_en: string;
      name_ar: string;
      created_at: Date;
    }>(
      `SELECT id, company_id, code, name_en, name_ar, created_at FROM vehicle_body_styles WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => ({
      id: r.id,
      companyId: r.company_id,
      code: r.code,
      nameEn: r.name_en,
      nameAr: r.name_ar,
      createdAt: new Date(r.created_at),
    }));
  }

  async createVehicleBodyStyle(input: CreateVehicleBodyStyleInput): Promise<VehicleBodyStyleRecord> {
    await this.ensureMasterCatalogTables();
    const code = (input.code || input.nameEn || input.nameAr)
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");
    const nameEn = (input.nameEn || input.nameAr).trim();
    const nameAr = input.nameAr.trim();
    const res = await this.pool.query<{
      id: string;
      company_id: string;
      code: string;
      name_en: string;
      name_ar: string;
      created_at: Date;
    }>(
      `INSERT INTO vehicle_body_styles (company_id, code, name_en, name_ar)
       VALUES ($1, $2, $3, $4)
       RETURNING id, company_id, code, name_en, name_ar, created_at`,
      [input.companyId, code, nameEn, nameAr],
    );
    const r = res.rows[0]!;
    return {
      id: r.id,
      companyId: r.company_id,
      code: r.code,
      nameEn: r.name_en,
      nameAr: r.name_ar,
      createdAt: new Date(r.created_at),
    };
  }

  async deleteVehicleBodyStyle(companyId: string, styleId: string): Promise<boolean> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `DELETE FROM vehicle_body_styles WHERE company_id = $1 AND id = $2`,
      [companyId, styleId],
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  private mapPriceListRow(r: {
    id: string;
    company_id: string;
    name: string;
    price_list_type: string;
    currency_code: string;
    effective_from: string | Date | null;
    effective_to: string | Date | null;
    price_type: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
  }): FleetPriceListRecord {
    const fmtDate = (val: string | Date | null): string | null => {
      if (!val) return null;
      if (typeof val === "string") return val.slice(0, 10);
      return val.toISOString().slice(0, 10);
    };
    return {
      id: r.id,
      companyId: r.company_id,
      name: r.name,
      priceListType: r.price_list_type,
      currencyCode: r.currency_code,
      effectiveFrom: fmtDate(r.effective_from),
      effectiveTo: fmtDate(r.effective_to),
      priceType: r.price_type,
      isActive: Boolean(r.is_active),
      createdAt: new Date(r.created_at),
      updatedAt: new Date(r.updated_at),
    };
  }

  async listFleetPriceLists(companyId: string): Promise<FleetPriceListRecord[]> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `SELECT * FROM fleet_price_lists WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => this.mapPriceListRow(r));
  }

  async createFleetPriceList(input: CreateFleetPriceListInput): Promise<FleetPriceListRecord> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `INSERT INTO fleet_price_lists
        (company_id, name, price_list_type, currency_code, effective_from, effective_to, price_type)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [
        input.companyId,
        input.name.trim(),
        input.priceListType?.trim() || "spot",
        input.currencyCode.trim().toUpperCase(),
        input.effectiveFrom || null,
        input.effectiveTo || null,
        input.priceType?.trim() || "daily_bands",
      ],
    );
    return this.mapPriceListRow(res.rows[0]!);
  }

  async updateFleetPriceList(
    companyId: string,
    priceListId: string,
    input: UpdateFleetPriceListInput,
  ): Promise<FleetPriceListRecord | null> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `UPDATE fleet_price_lists
       SET name = COALESCE($3, name),
           price_list_type = COALESCE($4, price_list_type),
           currency_code = COALESCE($5, currency_code),
           effective_from = CASE WHEN $6::boolean THEN $7::date ELSE effective_from END,
           effective_to = CASE WHEN $8::boolean THEN $9::date ELSE effective_to END,
           price_type = COALESCE($10, price_type),
           is_active = COALESCE($11, is_active),
           updated_at = NOW()
       WHERE company_id = $1 AND id = $2
       RETURNING *`,
      [
        companyId,
        priceListId,
        input.name !== undefined ? input.name.trim() : null,
        input.priceListType !== undefined ? input.priceListType.trim() : null,
        input.currencyCode !== undefined ? input.currencyCode.trim().toUpperCase() : null,
        input.effectiveFrom !== undefined,
        input.effectiveFrom || null,
        input.effectiveTo !== undefined,
        input.effectiveTo || null,
        input.priceType !== undefined ? input.priceType.trim() : null,
        input.isActive !== undefined ? input.isActive : null,
      ],
    );
    return res.rows[0] ? this.mapPriceListRow(res.rows[0]) : null;
  }

  async deleteFleetPriceList(companyId: string, priceListId: string): Promise<boolean> {
    await this.ensureMasterCatalogTables();
    const res = await this.pool.query(
      `DELETE FROM fleet_price_lists WHERE company_id = $1 AND id = $2`,
      [companyId, priceListId],
    );
    return Boolean(res.rowCount && res.rowCount > 0);
  }

  private mapReservationRow(row: Record<string, unknown>): ReservationRecord {
    return {
      id: String(row.id),
      companyId: String(row.company_id),
      branchId: String(row.branch_id),
      returnBranchId: row.return_branch_id ? String(row.return_branch_id) : null,
      reservationNumber: String(row.reservation_number),
      customerId: String(row.customer_id),
      variantId: String(row.variant_id),
      allowSimilar: Boolean(row.allow_similar),
      source: (String(row.source || "phone") as ReservationSource),
      partnerKeyId: row.partner_key_id ? String(row.partner_key_id) : null,
      partnerName: row.partner_name ? String(row.partner_name) : null,
      externalBookingRef: row.external_booking_ref ? String(row.external_booking_ref) : null,
      externalMetadata: (row.external_metadata as Record<string, unknown> | null) ?? null,
      status: (String(row.status || "confirmed") as ReservationStatus),
      pickupDate: this.formatPgDate(row.pickup_date),
      pickupTime: row.pickup_time ? String(row.pickup_time) : null,
      returnDate: this.formatPgDate(row.return_date),
      returnTime: row.return_time ? String(row.return_time) : null,
      dailyRate: Number(row.daily_rate ?? 0),
      totalDays: Number(row.total_days ?? 1),
      estimatedTotal: Number(row.estimated_total ?? 0),
      convertedContractId: row.converted_contract_id ? String(row.converted_contract_id) : null,
      convertedContractNumber: row.converted_contract_number ? String(row.converted_contract_number) : null,
      assignedVehicleId: row.assigned_vehicle_id ? String(row.assigned_vehicle_id) : null,
      assignedVehiclePlate: row.assigned_vehicle_plate ? String(row.assigned_vehicle_plate) : null,
      notes: row.notes ? String(row.notes) : null,
      createdByUserId: row.created_by_user_id ? String(row.created_by_user_id) : null,
      createdByUserName: row.created_by_user_name ? String(row.created_by_user_name) : null,
      cancelledByUserId: row.cancelled_by_user_id ? String(row.cancelled_by_user_id) : null,
      cancelledByUserName: row.cancelled_by_user_name ? String(row.cancelled_by_user_name) : null,
      cancelledAt: row.cancelled_at ? new Date(String(row.cancelled_at)) : null,
      createdAt: new Date(String(row.created_at)),
      updatedAt: new Date(String(row.updated_at)),
      customerName: row.customer_name ? String(row.customer_name) : undefined,
      customerPhone: row.customer_phone ? String(row.customer_phone) : undefined,
      variantTitle: row.variant_title ? String(row.variant_title) : undefined,
      variantBodyStyleId: row.variant_body_style_id ? String(row.variant_body_style_id) : null,
      variantCategory: row.variant_category ? String(row.variant_category) : null,
      variantSippCode: row.variant_sipp_code ? String(row.variant_sipp_code) : null,
      branchName: row.branch_name ? String(row.branch_name) : undefined,
      returnBranchName: row.return_branch_name ? String(row.return_branch_name) : null,
      currencyCode: row.currency_code ? String(row.currency_code) : undefined,
      companyName: row.company_name ? String(row.company_name) : undefined,
      isPartnerReservation: row.is_partner_reservation != null ? Boolean(row.is_partner_reservation) : undefined,
    };
  }

  async listReservations(
    companyId: string,
    options?: { includeNetwork?: boolean },
  ): Promise<ReservationRecord[]> {
    const whereClause = options?.includeNetwork
      ? `WHERE (
           r.company_id = $1
           OR (
             EXISTS (
               SELECT 1 FROM company_network_links cnl
               WHERE cnl.main_company_id = $1
                 AND cnl.local_company_id = r.company_id
                 AND cnl.status = 'active'
             )
             AND r.partner_key_id IN (
               SELECT id FROM partner_api_keys WHERE company_id = $1
             )
           )
         )`
      : `WHERE r.company_id = $1`;
    const res = await this.pool.query(
      `SELECT r.*,
              comp.name AS company_name,
              (r.company_id <> $1) AS is_partner_reservation,
              c.full_name AS customer_name,
              c.phone AS customer_phone,
              TRIM(CONCAT_WS(' ', vv.make, vv.model, vv.model_year::text, vv.trim)) AS variant_title,
              vv.category AS variant_category,
              vv.sipp_code AS variant_sipp_code,
              b.name AS branch_name,
              b.currency_code AS currency_code,
              rb.name AS return_branch_name,
              rc.contract_number AS converted_contract_number,
              fv.license_plate AS assigned_vehicle_plate,
              COALESCE(cu.full_name, cu.email) AS created_by_user_name,
              COALESCE(xu.full_name, xu.email) AS cancelled_by_user_name
       FROM reservations r
       JOIN companies comp ON comp.id = r.company_id
       JOIN customers c ON c.id = r.customer_id
       JOIN vehicle_variants vv ON vv.id = r.variant_id
       JOIN branches b ON b.id = r.branch_id
       LEFT JOIN branches rb ON rb.id = r.return_branch_id
       LEFT JOIN rental_contracts rc ON rc.id = r.converted_contract_id
       LEFT JOIN fleet_vehicles fv ON fv.id = r.assigned_vehicle_id
       LEFT JOIN users cu ON cu.id = r.created_by_user_id
       LEFT JOIN users xu ON xu.id = r.cancelled_by_user_id
       ${whereClause}
       ORDER BY r.created_at DESC`,
      [companyId],
    );
    return res.rows.map((row) => this.mapReservationRow(row));
  }

  async findReservationById(
    companyId: string,
    reservationId: string,
  ): Promise<ReservationRecord | null> {
    const res = await this.pool.query(
      `SELECT r.*,
              c.full_name AS customer_name,
              c.phone AS customer_phone,
              TRIM(CONCAT_WS(' ', vv.make, vv.model, vv.model_year::text, vv.trim)) AS variant_title,
              vv.category AS variant_category,
              vv.sipp_code AS variant_sipp_code,
              b.name AS branch_name,
              b.currency_code AS currency_code,
              rb.name AS return_branch_name,
              rc.contract_number AS converted_contract_number,
              fv.license_plate AS assigned_vehicle_plate,
              COALESCE(cu.full_name, cu.email) AS created_by_user_name,
              COALESCE(xu.full_name, xu.email) AS cancelled_by_user_name
       FROM reservations r
       JOIN customers c ON c.id = r.customer_id
       JOIN vehicle_variants vv ON vv.id = r.variant_id
       JOIN branches b ON b.id = r.branch_id
       LEFT JOIN branches rb ON rb.id = r.return_branch_id
       LEFT JOIN rental_contracts rc ON rc.id = r.converted_contract_id
       LEFT JOIN fleet_vehicles fv ON fv.id = r.assigned_vehicle_id
       LEFT JOIN users cu ON cu.id = r.created_by_user_id
       LEFT JOIN users xu ON xu.id = r.cancelled_by_user_id
       WHERE r.company_id = $1 AND r.id = $2`,
      [companyId, reservationId],
    );
    return res.rows[0] ? this.mapReservationRow(res.rows[0]) : null;
  }

  async createReservation(input: {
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
  }): Promise<ReservationRecord> {
    const year = new Date().getFullYear();
    const countRes = await this.pool.query(
      `SELECT COUNT(*)::int AS cnt FROM reservations WHERE company_id = $1`,
      [input.companyId],
    );
    const nextNum = Number(countRes.rows[0]?.cnt ?? 0) + 1;
    const reservationNumber = `RSV-${year}-${String(nextNum).padStart(4, "0")}`;

    const res = await this.pool.query(
      `INSERT INTO reservations
        (company_id, branch_id, return_branch_id, reservation_number, customer_id, variant_id,
         allow_similar, source, partner_key_id, partner_name, external_booking_ref, external_metadata, status,
         pickup_date, pickup_time, return_date, return_time, daily_rate, total_days, estimated_total,
         notes, created_by_user_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$21,$22,$9,$10::jsonb,$11,$12::date,$13,$14::date,$15,$16,$17,$18,$19,$20)
       RETURNING id`,
      [
        input.companyId,
        input.branchId,
        input.returnBranchId || null,
        reservationNumber,
        input.customerId,
        input.variantId,
        input.allowSimilar,
        input.source,
        input.externalBookingRef?.trim() || null,
        input.externalMetadata ? JSON.stringify(input.externalMetadata) : null,
        input.status,
        input.pickupDate,
        input.pickupTime?.trim() || null,
        input.returnDate,
        input.returnTime?.trim() || null,
        input.dailyRate,
        input.totalDays,
        input.estimatedTotal,
        input.notes?.trim() || null,
        input.createdByUserId || null,
        input.partnerKeyId || null,
        input.partnerName?.trim() || null,
      ],
    );
    const created = await this.findReservationById(input.companyId, String(res.rows[0]!.id));
    if (!created) throw new Error("Failed to load created reservation.");
    return created;
  }

  async updateReservationStatus(
    companyId: string,
    reservationId: string,
    status: ReservationStatus,
    cancelledByUserId?: string | null,
  ): Promise<ReservationRecord | null> {
    const res = await this.pool.query(
      `UPDATE reservations
       SET status = $3,
           cancelled_by_user_id = CASE WHEN $3 = 'cancelled' THEN COALESCE($4, cancelled_by_user_id) ELSE cancelled_by_user_id END,
           cancelled_at = CASE WHEN $3 = 'cancelled' THEN NOW() ELSE cancelled_at END,
           updated_at = NOW()
       WHERE company_id = $1 AND id = $2
       RETURNING id`,
      [companyId, reservationId, status, cancelledByUserId || null],
    );
    if (!res.rows[0]) return null;
    return this.findReservationById(companyId, reservationId);
  }

  async markReservationConverted(
    companyId: string,
    reservationId: string,
    contractId: string,
    vehicleId: string,
  ): Promise<ReservationRecord | null> {
    const res = await this.pool.query(
      `UPDATE reservations
       SET status = 'converted',
           converted_contract_id = $3,
           assigned_vehicle_id = $4,
           updated_at = NOW()
       WHERE company_id = $1 AND id = $2
       RETURNING id`,
      [companyId, reservationId, contractId, vehicleId],
    );
    if (!res.rows[0]) return null;
    return this.findReservationById(companyId, reservationId);
  }

  private mapPartnerApiKeyRow(r: Record<string, unknown>): PartnerApiKeyRecord {
    return {
      id: String(r.id),
      companyId: String(r.company_id),
      partnerName: String(r.partner_name),
      partnerWebsiteUrl: String(r.partner_website_url),
      partnerEmail: (r.partner_email as string | null) ?? null,
      environment: "production",
      keyPrefix: String(r.key_prefix),
      keyHash: String(r.key_hash),
      scopes: Array.isArray(r.scopes) ? r.scopes.map(String) : ["read", "book", "cancel"],
      status: String(r.status) as PartnerApiKeyStatus,
      lastUsedAt: r.last_used_at ? new Date(String(r.last_used_at)) : null,
      requestCount: Number(r.request_count ?? 0),
      createdByUserId: (r.created_by_user_id as string | null) ?? null,
      createdAt: new Date(String(r.created_at)),
      updatedAt: new Date(String(r.updated_at)),
    };
  }

  async ensureCompanyPartnerSlug(companyId: string): Promise<string> {
    const res = await this.pool.query<{ name: string; partner_slug: string | null }>(
      `SELECT name, partner_slug FROM companies WHERE id = $1`,
      [companyId],
    );
    const row = res.rows[0];
    if (!row) return `company-${companyId.slice(0, 8)}`;
    if (row.partner_slug) return row.partner_slug;

    const base =
      row.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || `company-${companyId.slice(0, 8)}`;

    let candidate = base;
    let suffix = 2;
    while (true) {
      const exists = await this.pool.query(
        `SELECT 1 FROM companies WHERE partner_slug = $1 AND id <> $2 LIMIT 1`,
        [candidate, companyId],
      );
      if (exists.rows.length === 0) break;
      candidate = `${base}-${suffix++}`;
    }

    await this.pool.query(
      `UPDATE companies SET partner_slug = $2, updated_at = NOW() WHERE id = $1`,
      [companyId, candidate],
    );
    return candidate;
  }

  async findCompanyByPartnerSlug(slug: string): Promise<CompanyRecord | null> {
    const res = await this.pool.query<DbCompanyRow>(
      `SELECT * FROM companies WHERE partner_slug = $1 LIMIT 1`,
      [slug.trim().toLowerCase()],
    );
    return res.rows[0] ? mapCompanyRow(res.rows[0]) : null;
  }

  async listPartnerApiKeys(companyId: string): Promise<PartnerApiKeyRecord[]> {
    const res = await this.pool.query(
      `SELECT * FROM partner_api_keys WHERE company_id = $1 ORDER BY created_at DESC`,
      [companyId],
    );
    return res.rows.map((r) => this.mapPartnerApiKeyRow(r));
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
  }): Promise<PartnerApiKeyRecord> {
    const res = await this.pool.query(
      `INSERT INTO partner_api_keys
        (company_id, partner_name, partner_website_url, partner_email, environment, key_prefix, key_hash, scopes, created_by_user_id)
       VALUES ($1, $2, $3, $4, 'production', $5, $6, $7, $8)
       RETURNING *`,
      [
        input.companyId,
        input.partnerName.trim(),
        input.partnerWebsiteUrl.trim(),
        input.partnerEmail?.trim() || null,
        input.keyPrefix,
        input.keyHash,
        input.scopes ?? ["read", "book", "cancel"],
        input.createdByUserId ?? null,
      ],
    );
    return this.mapPartnerApiKeyRow(res.rows[0]!);
  }

  async findPartnerApiKeyByHash(keyHash: string): Promise<PartnerApiKeyRecord | null> {
    const res = await this.pool.query(
      `SELECT * FROM partner_api_keys WHERE key_hash = $1 LIMIT 1`,
      [keyHash],
    );
    return res.rows[0] ? this.mapPartnerApiKeyRow(res.rows[0]) : null;
  }

  async updatePartnerApiKeyStatus(
    companyId: string,
    keyId: string,
    status: PartnerApiKeyStatus,
  ): Promise<PartnerApiKeyRecord | null> {
    const res = await this.pool.query(
      `UPDATE partner_api_keys
       SET status = $3, updated_at = NOW()
       WHERE id = $1 AND company_id = $2
       RETURNING *`,
      [keyId, companyId, status],
    );
    return res.rows[0] ? this.mapPartnerApiKeyRow(res.rows[0]) : null;
  }

  async recordPartnerApiKeyUsage(keyId: string): Promise<void> {
    await this.pool.query(
      `UPDATE partner_api_keys
       SET last_used_at = NOW(), request_count = request_count + 1, updated_at = NOW()
       WHERE id = $1`,
      [keyId],
    );
  }

  async listPlatformCompanies(
    uploadsDir?: string,
  ): Promise<
    import("./contracts/workspace.ts").PlatformCompanyOverviewRow[]
  > {
    const res = await this.pool.query(
      `SELECT c.*,
              COALESCE(u.full_name, '') AS owner_name,
              COALESCE(u.email, '') AS owner_email,
              COALESCE(
                c.parent_company_id,
                (SELECT cnl.main_company_id FROM company_network_links cnl
                 WHERE cnl.local_company_id = c.id AND cnl.status != 'revoked'
                 ORDER BY cnl.created_at DESC LIMIT 1)
              ) AS resolved_parent_company_id,
              (SELECT COUNT(*)::int FROM branches b WHERE b.company_id = c.id) AS branch_count,
              (SELECT COUNT(*)::int FROM fleet_vehicles fv WHERE fv.company_id = c.id) AS vehicle_count,
              (SELECT COUNT(*)::int FROM rental_contracts rc WHERE rc.company_id = c.id) AS contract_count,
              (SELECT COUNT(*)::int FROM reservations rv WHERE rv.company_id = c.id) AS reservation_count,
              (SELECT COUNT(*)::int FROM customers cu WHERE cu.company_id = c.id) AS customer_count,
              (SELECT COUNT(*)::int FROM drivers dr WHERE dr.company_id = c.id) AS driver_count,
              (SELECT COUNT(*)::int FROM company_memberships cm WHERE cm.company_id = c.id AND cm.status = 'active') AS member_count,
              (SELECT COUNT(DISTINCT lc.id)::int FROM companies lc
                WHERE lc.parent_company_id = c.id
                   OR EXISTS (SELECT 1 FROM company_network_links cnl WHERE cnl.main_company_id = c.id AND cnl.local_company_id = lc.id AND cnl.status != 'revoked')
              ) AS local_partner_count,
              COALESCE((SELECT SUM(p.amount) FROM platform_company_payments p WHERE p.company_id = c.id), 0) AS total_paid_amount,
              COALESCE((SELECT SUM(pak.request_count)::int FROM partner_api_keys pak WHERE pak.company_id = c.id), 0) AS partner_api_requests_total,
              crl.max_branches, crl.max_vehicles, crl.max_users, crl.max_storage_mb, crl.max_api_requests_monthly,
              crl.notes AS limits_notes, crl.updated_at AS limits_updated_at
       FROM companies c
       LEFT JOIN users u ON u.id = c.owner_user_id
       LEFT JOIN company_resource_limits crl ON crl.company_id = c.id
       ORDER BY c.created_at DESC`,
    );

    const assetsRes = await this.pool.query<{ company_id: string; url: string }>(
      `SELECT company_id, url FROM (
         SELECT id AS company_id, logo_url AS url FROM companies
         UNION ALL
         SELECT company_id, photo_url AS url FROM fleet_vehicles
         UNION ALL
         SELECT company_id, photo_url AS url FROM vehicle_photos
         UNION ALL
         SELECT company_id, customer_signature_data_url AS url FROM rental_contracts
         UNION ALL
         SELECT company_id, return_contract_image_url AS url FROM rental_contracts
         UNION ALL
         SELECT cm.company_id, u.signature_data_url AS url
         FROM company_memberships cm
         JOIN users u ON u.id = cm.user_id
       ) t WHERE url IS NOT NULL AND url != ''`,
    );

    const urlsByCompany = new Map<string, string[]>();
    for (const a of assetsRes.rows) {
      const cid = String(a.company_id);
      const list = urlsByCompany.get(cid);
      if (list) list.push(a.url);
      else urlsByCompany.set(cid, [a.url]);
    }

    const effectiveUploadsDir = uploadsDir || path.resolve(process.cwd(), "uploads");

    return res.rows.map((r) => {
      const cid = String(r.id);
      const branchCount = Number(r.branch_count || 0);
      const vehicleCount = Number(r.vehicle_count || 0);
      const contractCount = Number(r.contract_count || 0);
      const reservationCount = Number(r.reservation_count || 0);
      const customerCount = Number(r.customer_count || 0);
      const driverCount = Number(r.driver_count || 0);
      const memberCount = Number(r.member_count || 0);
      const dbRecordCount =
        branchCount +
        vehicleCount +
        contractCount +
        reservationCount +
        customerCount +
        driverCount +
        memberCount;

      const urls = urlsByCompany.get(cid) ?? [];
      const { diskBytes, inlineBytes } = this.measureAssetUrlsStorage(
        urls,
        effectiveUploadsDir,
      );

      return {
        company: mapCompanyRow(r as DbCompanyRow),
        ownerName: String(r.owner_name || ""),
        ownerEmail: String(r.owner_email || ""),
        resolvedParentCompanyId: r.resolved_parent_company_id
          ? String(r.resolved_parent_company_id)
          : null,
        branchCount,
        vehicleCount,
        contractCount,
        memberCount,
        localPartnerCount: Number(r.local_partner_count || 0),
        totalPaidAmount: Number(r.total_paid_amount || 0),
        storageTotalBytes: diskBytes + inlineBytes,
        dbRecordCount,
        partnerApiRequestsTotal: Number(r.partner_api_requests_total || 0),
        limits:
          r.limits_updated_at != null
            ? {
                companyId: cid,
                maxBranches: r.max_branches != null ? Number(r.max_branches) : null,
                maxVehicles: r.max_vehicles != null ? Number(r.max_vehicles) : null,
                maxUsers: r.max_users != null ? Number(r.max_users) : null,
                maxStorageMb: r.max_storage_mb != null ? Number(r.max_storage_mb) : null,
                maxApiRequestsMonthly:
                  r.max_api_requests_monthly != null
                    ? Number(r.max_api_requests_monthly)
                    : null,
                notes: (r.limits_notes as string | null) ?? null,
                updatedAt: new Date(r.limits_updated_at as string | Date),
              }
            : null,
      };
    });
  }

  private measureAssetUrlsStorage(
    urls: Array<string | null | undefined>,
    uploadsDir: string,
  ): { diskBytes: number; inlineBytes: number } {
    let diskBytes = 0;
    let inlineBytes = 0;
    const seenFiles = new Set<string>();
    for (const raw of urls) {
      if (!raw || typeof raw !== "string") continue;
      const trimmed = raw.trim();
      if (!trimmed) continue;
      if (trimmed.startsWith("/uploads/")) {
        const rel = trimmed.replace(/^\/uploads\//, "").split("?")[0];
        if (!rel || seenFiles.has(rel)) continue;
        seenFiles.add(rel);
        try {
          const full = path.resolve(uploadsDir, rel);
          if (full.startsWith(path.resolve(uploadsDir)) && fs.existsSync(full)) {
            diskBytes += fs.statSync(full).size;
          }
        } catch {
          // Ignore inaccessible files
        }
      } else if (trimmed.startsWith("data:")) {
        inlineBytes += Buffer.byteLength(trimmed, "utf8");
      }
    }
    return { diskBytes, inlineBytes };
  }

  private async computeCompanyMetrics(
    companyId: string,
    uploadsDir: string,
  ): Promise<import("./contracts/workspace.ts").CompanyRealResourceMetrics> {
    const countsRes = await this.pool.query(
      `SELECT
         (SELECT COUNT(*)::int FROM branches WHERE company_id = $1) AS branches_total,
         (SELECT COUNT(*)::int FROM branches WHERE company_id = $1 AND is_active) AS branches_active,
         (SELECT COUNT(*)::int FROM fleet_vehicles WHERE company_id = $1) AS vehicles_total,
         (SELECT COUNT(*)::int FROM fleet_vehicles WHERE company_id = $1 AND status = 'available') AS vehicles_available,
         (SELECT COUNT(*)::int FROM fleet_vehicles WHERE company_id = $1 AND status = 'on_rent') AS vehicles_on_rent,
         (SELECT COUNT(*)::int FROM fleet_vehicles WHERE company_id = $1 AND status IN ('maintenance', 'out_of_service')) AS vehicles_maintenance,
         (SELECT COUNT(*)::int FROM rental_contracts WHERE company_id = $1) AS contracts_total,
         (SELECT COUNT(*)::int FROM rental_contracts WHERE company_id = $1 AND status = 'active') AS contracts_active,
         (SELECT COUNT(*)::int FROM rental_contracts WHERE company_id = $1 AND status = 'completed') AS contracts_completed,
         (SELECT COUNT(*)::int FROM reservations WHERE company_id = $1) AS reservations_total,
         (SELECT COUNT(*)::int FROM customers WHERE company_id = $1) AS customers_total,
         (SELECT COUNT(*)::int FROM drivers WHERE company_id = $1) AS drivers_total,
         (SELECT COUNT(*) FILTER (WHERE status = 'active')::int FROM company_memberships WHERE company_id = $1) AS members_active,
         (SELECT COUNT(*) FILTER (WHERE status = 'invited')::int FROM company_memberships WHERE company_id = $1) AS members_invited,
         (SELECT COUNT(*)::int FROM partner_api_keys WHERE company_id = $1) AS keys_total,
         (SELECT COUNT(*) FILTER (WHERE status = 'active')::int FROM partner_api_keys WHERE company_id = $1) AS keys_active,
         (SELECT COALESCE(SUM(request_count), 0)::int FROM partner_api_keys WHERE company_id = $1) AS api_requests,
         (SELECT MAX(last_used_at) FROM partner_api_keys WHERE company_id = $1) AS api_last_used`,
      [companyId],
    );

    const assetRes = await this.pool.query(
      `SELECT url FROM (
         SELECT logo_url AS url FROM companies WHERE id = $1
         UNION ALL
         SELECT photo_url AS url FROM fleet_vehicles WHERE company_id = $1
         UNION ALL
         SELECT photo_url AS url FROM vehicle_photos WHERE company_id = $1
         UNION ALL
         SELECT customer_signature_data_url AS url FROM rental_contracts WHERE company_id = $1
         UNION ALL
         SELECT return_contract_image_url AS url FROM rental_contracts WHERE company_id = $1
         UNION ALL
         SELECT u.signature_data_url AS url
         FROM company_memberships cm
         JOIN users u ON u.id = cm.user_id
         WHERE cm.company_id = $1
       ) t WHERE url IS NOT NULL AND url != ''`,
      [companyId],
    );

    const urls = assetRes.rows.map((r) => r.url as string | null);
    const { diskBytes, inlineBytes } = this.measureAssetUrlsStorage(urls, uploadsDir);
    const storageTotalBytes = diskBytes + inlineBytes;

    const m = countsRes.rows[0] ?? {};
    const resvTotal = Number(m.reservations_total || 0);
    const custTotal = Number(m.customers_total || 0);
    const drvTotal = Number(m.drivers_total || 0);

    return {
      branchesTotal: Number(m.branches_total || 0),
      branchesActive: Number(m.branches_active || 0),
      vehiclesTotal: Number(m.vehicles_total || 0),
      vehiclesAvailable: Number(m.vehicles_available || 0),
      vehiclesOnRent: Number(m.vehicles_on_rent || 0),
      vehiclesMaintenance: Number(m.vehicles_maintenance || 0),
      contractsTotal: Number(m.contracts_total || 0),
      contractsActive: Number(m.contracts_active || 0),
      contractsCompleted: Number(m.contracts_completed || 0),
      reservationsTotal: resvTotal,
      customersTotal: custTotal,
      driversTotal: drvTotal,
      membersActive: Number(m.members_active || 0),
      membersInvited: Number(m.members_invited || 0),
      partnerKeysTotal: Number(m.keys_total || 0),
      partnerKeysActive: Number(m.keys_active || 0),
      partnerApiRequestsTotal: Number(m.api_requests || 0),
      partnerApiLastUsedAt: m.api_last_used ? new Date(m.api_last_used as string | Date) : null,
      storageDiskBytes: diskBytes,
      storageInlineBytes: inlineBytes,
      storageTotalBytes,
      dbRecordCount:
        Number(m.branches_total || 0) +
        Number(m.vehicles_total || 0) +
        Number(m.contracts_total || 0) +
        resvTotal +
        custTotal +
        drvTotal +
        Number(m.members_active || 0),
    };
  }

  async getPlatformCompanyDetail(
    companyId: string,
    uploadsDir: string,
  ): Promise<{
    overview: import("./contracts/workspace.ts").PlatformCompanyOverviewRow;
    metrics: import("./contracts/workspace.ts").CompanyRealResourceMetrics;
    treeMetrics: import("./contracts/workspace.ts").CompanyRealResourceMetrics | null;
    localCompanies: Array<
      import("./contracts/workspace.ts").PlatformCompanyOverviewRow & {
        metrics: import("./contracts/workspace.ts").CompanyRealResourceMetrics;
      }
    >;
    parentCompany: { id: string; name: string } | null;
    limits: import("./contracts/workspace.ts").CompanyResourceLimitsRecord;
  } | null> {
    const allCompanies = await this.listPlatformCompanies();
    const overview = allCompanies.find((c) => c.company.id === companyId);
    if (!overview) return null;

    const metrics = await this.computeCompanyMetrics(companyId, uploadsDir);

    const localLinksRes = await this.pool.query(
      `SELECT DISTINCT lc.id
       FROM companies lc
       WHERE lc.parent_company_id = $1
          OR EXISTS (
            SELECT 1 FROM company_network_links cnl
            WHERE cnl.main_company_id = $1 AND cnl.local_company_id = lc.id AND cnl.status != 'revoked'
          )`,
      [companyId],
    );

    const parentRes = await this.pool.query(
      `SELECT p.id, p.name
       FROM companies p
       WHERE p.id = $1
          OR EXISTS (
            SELECT 1 FROM company_network_links cnl
            WHERE cnl.main_company_id = p.id AND cnl.local_company_id = $2 AND cnl.status != 'revoked'
          )
       LIMIT 1`,
      [overview.company.parentCompanyId, companyId],
    );

    const localIds = new Set(localLinksRes.rows.map((r) => String(r.id)));
    const localRows = allCompanies.filter((item) => localIds.has(item.company.id));
    const localCompanies: Array<
      import("./contracts/workspace.ts").PlatformCompanyOverviewRow & {
        metrics: import("./contracts/workspace.ts").CompanyRealResourceMetrics;
      }
    > = [];
    for (const lc of localRows) {
      const lcMetrics = await this.computeCompanyMetrics(lc.company.id, uploadsDir);
      localCompanies.push({
        ...lc,
        storageTotalBytes: lcMetrics.storageTotalBytes,
        metrics: lcMetrics,
      });
    }

    let treeMetrics: import("./contracts/workspace.ts").CompanyRealResourceMetrics | null = null;
    if (localCompanies.length > 0) {
      const allInTree = [metrics, ...localCompanies.map((lc) => lc.metrics)];
      treeMetrics = allInTree.reduce<import("./contracts/workspace.ts").CompanyRealResourceMetrics>(
        (acc, cur) => ({
          branchesTotal: acc.branchesTotal + cur.branchesTotal,
          branchesActive: acc.branchesActive + cur.branchesActive,
          vehiclesTotal: acc.vehiclesTotal + cur.vehiclesTotal,
          vehiclesAvailable: acc.vehiclesAvailable + cur.vehiclesAvailable,
          vehiclesOnRent: acc.vehiclesOnRent + cur.vehiclesOnRent,
          vehiclesMaintenance: acc.vehiclesMaintenance + cur.vehiclesMaintenance,
          contractsTotal: acc.contractsTotal + cur.contractsTotal,
          contractsActive: acc.contractsActive + cur.contractsActive,
          contractsCompleted: acc.contractsCompleted + cur.contractsCompleted,
          reservationsTotal: acc.reservationsTotal + cur.reservationsTotal,
          customersTotal: acc.customersTotal + cur.customersTotal,
          driversTotal: acc.driversTotal + cur.driversTotal,
          membersActive: acc.membersActive + cur.membersActive,
          membersInvited: acc.membersInvited + cur.membersInvited,
          partnerKeysTotal: acc.partnerKeysTotal + cur.partnerKeysTotal,
          partnerKeysActive: acc.partnerKeysActive + cur.partnerKeysActive,
          partnerApiRequestsTotal: acc.partnerApiRequestsTotal + cur.partnerApiRequestsTotal,
          partnerApiLastUsedAt:
            !acc.partnerApiLastUsedAt ||
            (cur.partnerApiLastUsedAt && cur.partnerApiLastUsedAt > acc.partnerApiLastUsedAt)
              ? cur.partnerApiLastUsedAt
              : acc.partnerApiLastUsedAt,
          storageDiskBytes: acc.storageDiskBytes + cur.storageDiskBytes,
          storageInlineBytes: acc.storageInlineBytes + cur.storageInlineBytes,
          storageTotalBytes: acc.storageTotalBytes + cur.storageTotalBytes,
          dbRecordCount: acc.dbRecordCount + cur.dbRecordCount,
        }),
        {
          branchesTotal: 0,
          branchesActive: 0,
          vehiclesTotal: 0,
          vehiclesAvailable: 0,
          vehiclesOnRent: 0,
          vehiclesMaintenance: 0,
          contractsTotal: 0,
          contractsActive: 0,
          contractsCompleted: 0,
          reservationsTotal: 0,
          customersTotal: 0,
          driversTotal: 0,
          membersActive: 0,
          membersInvited: 0,
          partnerKeysTotal: 0,
          partnerKeysActive: 0,
          partnerApiRequestsTotal: 0,
          partnerApiLastUsedAt: null,
          storageDiskBytes: 0,
          storageInlineBytes: 0,
          storageTotalBytes: 0,
          dbRecordCount: 0,
        },
      );
    }

    const parentRow = parentRes.rows[0];
    const parentCompany = parentRow
      ? { id: String(parentRow.id), name: String(parentRow.name) }
      : null;

    const limits = overview.limits ?? {
      companyId,
      maxBranches: null,
      maxVehicles: null,
      maxUsers: null,
      maxStorageMb: null,
      maxApiRequestsMonthly: null,
      notes: null,
      updatedAt: overview.company.updatedAt,
    };

    return {
      overview: { ...overview, storageTotalBytes: metrics.storageTotalBytes },
      metrics,
      treeMetrics,
      localCompanies,
      parentCompany,
      limits,
    };
  }

  private getDirectorySizeBytes(dirPath: string): number {
    let total = 0;
    try {
      if (!fs.existsSync(dirPath)) return 0;
      const entries = fs.readdirSync(dirPath, { withFileTypes: true });
      for (const entry of entries) {
        const full = path.join(dirPath, entry.name);
        if (entry.isDirectory()) {
          total += this.getDirectorySizeBytes(full);
        } else if (entry.isFile()) {
          total += fs.statSync(full).size;
        }
      }
    } catch {
      return total;
    }
    return total;
  }

  async getPlatformServerTelemetry(
    uploadsDir: string,
  ): Promise<import("./contracts/workspace.ts").PlatformServerTelemetry> {
    const dbRes = await this.pool.query<{
      db_size: string;
      active_conns: number;
      max_conns: number;
    }>(
      `SELECT
         pg_database_size(current_database())::bigint::text AS db_size,
         (SELECT COUNT(*)::int FROM pg_stat_activity WHERE datname = current_database()) AS active_conns,
         COALESCE(NULLIF(current_setting('max_connections', true), '')::int, 100) AS max_conns`,
    );
    const dbRow = dbRes.rows[0];
    const dbSizeBytes = Number(dbRow?.db_size || 0);
    const dbActiveConnections = Number(dbRow?.active_conns || 1);
    const dbMaxConnections = Number(dbRow?.max_conns || 100);

    const companies = await this.listPlatformCompanies(uploadsDir);
    let totalTenantStorageBytes = 0;
    let totalDbRecords = 0;
    for (const c of companies) {
      totalTenantStorageBytes += c.storageTotalBytes;
      totalDbRecords += c.dbRecordCount;
    }

    const snap = serverTelemetryMonitor.getSnapshot();
    const uploadsDiskBytes = this.getDirectorySizeBytes(uploadsDir);

    return {
      allocationMode: snap.allocationMode,
      cpuCores: snap.vcpuCount,
      hostCpuCores: snap.hostCpuCores,
      cpuModel: snap.cpuModel,
      processCpuPercent: snap.processCpuPercent,
      loadAvg1m: Number((os.loadavg()[0] ?? 0).toFixed(2)),
      eventLoopMeanMs: snap.eventLoopMeanMs,
      eventLoopP99Ms: snap.eventLoopP99Ms,
      ramTotalBytes: snap.effectiveRamLimitBytes,
      ramUsedBytes: snap.effectiveRamUsedBytes,
      processRssBytes: snap.processRssBytes,
      heapUsedBytes: snap.heapUsedBytes,
      heapTotalBytes: snap.heapTotalBytes,
      heapLimitBytes: snap.heapLimitBytes,
      externalBytes: snap.externalBytes,
      hostRamTotalBytes: snap.hostRamTotalBytes,
      hostRamUsedBytes: snap.hostRamUsedBytes,
      dbSizeBytes,
      dbActiveConnections,
      dbMaxConnections,
      uploadsDiskBytes,
      totalTenantStorageBytes: Math.max(totalTenantStorageBytes, uploadsDiskBytes),
      totalDbRecords,
      uptimeSeconds: snap.uptimeSeconds,
      history: snap.history,
    };
  }

  async listPlatformUsers(): Promise<
    import("./contracts/workspace.ts").PlatformUserOverviewRow[]
  > {
    const usersRes = await this.pool.query<Record<string, unknown>>(
      `SELECT id, full_name, email, status, email_verified_at, is_platform_admin, created_at
       FROM users
       ORDER BY created_at DESC`,
    );

    const membershipsRes = await this.pool.query<Record<string, unknown>>(
      `SELECT cm.user_id, cm.company_id, cm.status AS membership_status,
              c.name AS company_name, c.operating_mode, c.billing_status, c.owner_user_id,
              COALESCE(cr.name, 'Member') AS role_name,
              (SELECT COUNT(*)::int FROM branches b WHERE b.company_id = c.id) AS branch_count,
              (SELECT COUNT(*)::int FROM fleet_vehicles fv WHERE fv.company_id = c.id) AS vehicle_count
       FROM company_memberships cm
       JOIN companies c ON c.id = cm.company_id
       LEFT JOIN company_roles cr ON cr.id = cm.role_id`,
    );

    const payments = await this.listPlatformCompanyPayments();
    const invoices = await this.listPlatformInvoices();

    const membershipsByUser = new Map<
      string,
      import("./contracts/workspace.ts").PlatformUserCompanyMembershipSummary[]
    >();
    for (const r of membershipsRes.rows) {
      const uid = String(r.user_id);
      const list = membershipsByUser.get(uid) ?? [];
      list.push({
        companyId: String(r.company_id),
        companyName: String(r.company_name),
        operatingMode: r.operating_mode as import("./contracts/workspace.ts").CompanyOperatingMode,
        billingStatus: (r.billing_status ?? "trial") as import("./contracts/workspace.ts").CompanyBillingStatus,
        roleName: String(r.role_name),
        isOwner: String(r.owner_user_id) === uid,
        membershipStatus: String(r.membership_status),
        branchCount: Number(r.branch_count ?? 0),
        vehicleCount: Number(r.vehicle_count ?? 0),
      });
      membershipsByUser.set(uid, list);
    }

    return usersRes.rows.map((u) => {
      const uid = String(u.id);
      const companies = membershipsByUser.get(uid) ?? [];
      const companyIds = new Set(companies.map((c) => c.companyId));
      const userPayments = payments.filter((p) => companyIds.has(p.companyId));
      const userInvoices = invoices.filter((i) => companyIds.has(i.companyId));

      const methodsSet = new Set<import("./contracts/workspace.ts").PlatformPaymentMethod>();
      const totalPaidByCurrency: Record<string, number> = {};
      for (const p of userPayments) {
        methodsSet.add(p.paymentMethod);
        const curr = p.currency.toUpperCase();
        totalPaidByCurrency[curr] = (totalPaidByCurrency[curr] ?? 0) + p.amount;
      }

      return {
        id: uid,
        fullName: String(u.full_name),
        email: String(u.email),
        status: String(u.status),
        emailVerifiedAt: u.email_verified_at ? new Date(u.email_verified_at as string | Date) : null,
        isPlatformAdmin: Boolean(u.is_platform_admin),
        createdAt: new Date(u.created_at as string | Date),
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
    const userRes = await this.pool.query<Record<string, unknown>>(
      `SELECT id, full_name, email, status, email_verified_at, is_platform_admin,
              signature_data_url, created_at, updated_at
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId],
    );
    const u = userRes.rows[0];
    if (!u) return null;

    const sessRes = await this.pool.query<{ cnt: number }>(
      `SELECT COUNT(*)::int AS cnt
       FROM user_sessions
       WHERE user_id = $1 AND revoked_at IS NULL AND expires_at > NOW()`,
      [userId],
    );
    const activeSessionsCount = Number(sessRes.rows[0]?.cnt ?? 0);

    const membershipsRes = await this.pool.query<Record<string, unknown>>(
      `SELECT cm.company_id, cm.status AS membership_status,
              c.name AS company_name, c.operating_mode, c.billing_status, c.owner_user_id,
              COALESCE(cr.name, 'Member') AS role_name,
              (SELECT COUNT(*)::int FROM branches b WHERE b.company_id = c.id) AS branch_count,
              (SELECT COUNT(*)::int FROM fleet_vehicles fv WHERE fv.company_id = c.id) AS vehicle_count
       FROM company_memberships cm
       JOIN companies c ON c.id = cm.company_id
       LEFT JOIN company_roles cr ON cr.id = cm.role_id
       WHERE cm.user_id = $1`,
      [userId],
    );

    const companies: import("./contracts/workspace.ts").PlatformUserCompanyMembershipSummary[] =
      membershipsRes.rows.map((r) => ({
        companyId: String(r.company_id),
        companyName: String(r.company_name),
        operatingMode: r.operating_mode as import("./contracts/workspace.ts").CompanyOperatingMode,
        billingStatus: (r.billing_status ?? "trial") as import("./contracts/workspace.ts").CompanyBillingStatus,
        roleName: String(r.role_name),
        isOwner: String(r.owner_user_id) === userId,
        membershipStatus: String(r.membership_status),
        branchCount: Number(r.branch_count ?? 0),
        vehicleCount: Number(r.vehicle_count ?? 0),
      }));

    const companyIds = new Set(companies.map((c) => c.companyId));
    const allPayments = await this.listPlatformCompanyPayments();
    const payments = allPayments.filter((p) => companyIds.has(p.companyId));
    const allInvoices = await this.listPlatformInvoices();
    const invoices = allInvoices.filter((i) => companyIds.has(i.companyId));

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
        id: String(u.id),
        fullName: String(u.full_name),
        email: String(u.email),
        status: String(u.status),
        emailVerifiedAt: u.email_verified_at ? new Date(u.email_verified_at as string | Date) : null,
        isPlatformAdmin: Boolean(u.is_platform_admin),
        hasSignature: Boolean(u.signature_data_url),
        createdAt: new Date(u.created_at as string | Date),
        updatedAt: new Date(u.updated_at as string | Date),
      },
      activeSessionsCount,
      companies,
      paymentMethodsSummary: Array.from(methodMap.values()),
      payments,
      invoices,
    };
  }

  private mapPlatformInvoiceRow(
    row: Record<string, unknown>,
  ): import("./contracts/workspace.ts").PlatformInvoiceRecord {
    return {
      id: String(row.id),
      invoiceNumber: String(row.invoice_number),
      companyId: String(row.company_id),
      companyName: row.company_name ? String(row.company_name) : undefined,
      amount: Number(row.amount),
      currency: String(row.currency),
      periodMonths: Number(row.period_months),
      status: row.status as import("./contracts/workspace.ts").PlatformInvoiceStatus,
      dueDate: this.formatPgDate(row.due_date),
      paidAt: row.paid_at ? new Date(row.paid_at as string | Date) : null,
      paymentId: (row.payment_id as string | null) ?? null,
      notes: (row.notes as string | null) ?? null,
      createdByUserId: (row.created_by_user_id as string | null) ?? null,
      createdAt: new Date(row.created_at as string | Date),
      updatedAt: new Date(row.updated_at as string | Date),
    };
  }

  async listPlatformInvoices(
    companyId?: string,
  ): Promise<import("./contracts/workspace.ts").PlatformInvoiceRecord[]> {
    const params: unknown[] = [];
    let where = "";
    if (companyId) {
      params.push(companyId);
      where = `WHERE inv.company_id = $1`;
    }
    const res = await this.pool.query(
      `SELECT inv.*, c.name AS company_name
       FROM platform_invoices inv
       JOIN companies c ON c.id = inv.company_id
       ${where}
       ORDER BY inv.created_at DESC`,
      params,
    );
    return res.rows.map((r) => this.mapPlatformInvoiceRow(r));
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
  }): Promise<import("./contracts/workspace.ts").PlatformInvoiceRecord | null> {
    const comp = await this.findCompanyById(input.companyId);
    if (!comp) return null;

    const seqRes = await this.pool.query(
      `SELECT COALESCE(MAX((REGEXP_MATCH(invoice_number, '(\\d+)$'))[1]::int), 0) AS max_seq FROM platform_invoices`,
    );
    const nextSeq = Number(seqRes.rows[0]?.max_seq || 0) + 1;
    const year = new Date().getFullYear();
    const invoiceNumber = `INV-${year}-${String(nextSeq).padStart(4, "0")}`;

    const res = await this.pool.query(
      `INSERT INTO platform_invoices
         (id, invoice_number, company_id, amount, currency, period_months, status, due_date, notes, created_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7, $8, $9)
       RETURNING *`,
      [
        input.id,
        invoiceNumber,
        input.companyId,
        input.amount,
        input.currency,
        input.periodMonths,
        input.dueDate,
        input.notes ?? null,
        input.createdByUserId ?? null,
      ],
    );
    return this.mapPlatformInvoiceRow({ ...res.rows[0]!, company_name: comp.name });
  }

  async markPlatformInvoicePaid(input: {
    invoiceId: string;
    paymentMethod: import("./contracts/workspace.ts").PlatformPaymentMethod;
    referenceNo?: string | null;
    notes?: string | null;
    recordedByUserId?: string | null;
  }): Promise<{
    invoice: import("./contracts/workspace.ts").PlatformInvoiceRecord;
    payment: import("./contracts/workspace.ts").PlatformCompanyPaymentRecord;
  } | null> {
    const invRes = await this.pool.query(
      `SELECT inv.*, c.name AS company_name
       FROM platform_invoices inv
       JOIN companies c ON c.id = inv.company_id
       WHERE inv.id = $1 LIMIT 1`,
      [input.invoiceId],
    );
    const invRow = invRes.rows[0];
    if (!invRow) return null;

    const paymentId = crypto.randomUUID();
    const paidAt = new Date();
    const paymentResult = await this.recordPlatformCompanyPayment({
      id: paymentId,
      companyId: String(invRow.company_id),
      amount: Number(invRow.amount),
      currency: String(invRow.currency),
      paymentMethod: input.paymentMethod,
      referenceNo: input.referenceNo ?? null,
      periodMonths: Number(invRow.period_months),
      paidAt,
      notes: input.notes ?? (invRow.notes as string | null) ?? null,
      recordedByUserId: input.recordedByUserId ?? null,
    });
    if (!paymentResult) return null;

    const updRes = await this.pool.query(
      `UPDATE platform_invoices
       SET status = 'paid', paid_at = $2, payment_id = $3, updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [input.invoiceId, paidAt, paymentId],
    );
    return {
      invoice: this.mapPlatformInvoiceRow({
        ...updRes.rows[0]!,
        company_name: invRow.company_name,
      }),
      payment: paymentResult.payment,
    };
  }

  async updatePlatformInvoiceStatus(
    invoiceId: string,
    status: import("./contracts/workspace.ts").PlatformInvoiceStatus,
  ): Promise<import("./contracts/workspace.ts").PlatformInvoiceRecord | null> {
    const res = await this.pool.query(
      `UPDATE platform_invoices inv
       SET status = $2, updated_at = NOW()
       FROM companies c
       WHERE inv.id = $1 AND c.id = inv.company_id
       RETURNING inv.*, c.name AS company_name`,
      [invoiceId, status],
    );
    return res.rows[0] ? this.mapPlatformInvoiceRow(res.rows[0]) : null;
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
  ): Promise<import("./contracts/workspace.ts").CompanyResourceLimitsRecord | null> {
    const comp = await this.findCompanyById(companyId);
    if (!comp) return null;

    const res = await this.pool.query(
      `INSERT INTO company_resource_limits
         (company_id, max_branches, max_vehicles, max_users, max_storage_mb, max_api_requests_monthly, notes, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, NOW())
       ON CONFLICT (company_id) DO UPDATE SET
         max_branches = EXCLUDED.max_branches,
         max_vehicles = EXCLUDED.max_vehicles,
         max_users = EXCLUDED.max_users,
         max_storage_mb = EXCLUDED.max_storage_mb,
         max_api_requests_monthly = EXCLUDED.max_api_requests_monthly,
         notes = EXCLUDED.notes,
         updated_at = NOW()
       RETURNING *`,
      [
        companyId,
        limits.maxBranches ?? null,
        limits.maxVehicles ?? null,
        limits.maxUsers ?? null,
        limits.maxStorageMb ?? null,
        limits.maxApiRequestsMonthly ?? null,
        limits.notes ?? null,
      ],
    );
    const r = res.rows[0]!;
    return {
      companyId: String(r.company_id),
      maxBranches: r.max_branches != null ? Number(r.max_branches) : null,
      maxVehicles: r.max_vehicles != null ? Number(r.max_vehicles) : null,
      maxUsers: r.max_users != null ? Number(r.max_users) : null,
      maxStorageMb: r.max_storage_mb != null ? Number(r.max_storage_mb) : null,
      maxApiRequestsMonthly:
        r.max_api_requests_monthly != null
          ? Number(r.max_api_requests_monthly)
          : null,
      notes: (r.notes as string | null) ?? null,
      updatedAt: new Date(r.updated_at as string | Date),
    };
  }

  async updateCompanyBillingStatus(
    companyId: string,
    patch: {
      billingStatus?: import("./contracts/workspace.ts").CompanyBillingStatus;
      trialEndsAt?: Date | null;
      paidUntil?: Date | null;
      billingNotes?: string | null;
    },
  ): Promise<CompanyRecord | null> {
    const current = await this.findCompanyById(companyId);
    if (!current) return null;

    const nextStatus = patch.billingStatus ?? current.billingStatus ?? "trial";
    const nextTrialEnds =
      patch.trialEndsAt !== undefined ? patch.trialEndsAt : (current.trialEndsAt ?? null);
    const nextPaidUntil =
      patch.paidUntil !== undefined ? patch.paidUntil : (current.paidUntil ?? null);
    const nextNotes =
      patch.billingNotes !== undefined ? patch.billingNotes : (current.billingNotes ?? null);

    const res = await this.pool.query<DbCompanyRow>(
      `UPDATE companies
       SET billing_status = $2,
           trial_ends_at = $3,
           paid_until = $4,
           billing_notes = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [companyId, nextStatus, nextTrialEnds, nextPaidUntil, nextNotes],
    );
    return res.rows[0] ? mapCompanyRow(res.rows[0]) : null;
  }

  async recordPlatformCompanyPayment(
    input: import("./contracts/workspace.ts").RecordPlatformPaymentInput,
  ): Promise<{
    company: CompanyRecord;
    payment: import("./contracts/workspace.ts").PlatformCompanyPaymentRecord;
  } | null> {
    const current = await this.findCompanyById(input.companyId);
    if (!current) return null;

    const payRes = await this.pool.query(
      `INSERT INTO platform_company_payments
         (id, company_id, amount, currency, payment_method, reference_no, period_months, paid_at, notes, recorded_by_user_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [
        input.id,
        input.companyId,
        input.amount,
        input.currency,
        input.paymentMethod,
        input.referenceNo ?? null,
        input.periodMonths,
        input.paidAt,
        input.notes ?? null,
        input.recordedByUserId ?? null,
      ],
    );

    const baseDate =
      current.paidUntil && current.paidUntil.getTime() > input.paidAt.getTime()
        ? new Date(current.paidUntil)
        : new Date(input.paidAt);
    baseDate.setMonth(baseDate.getMonth() + Math.max(1, input.periodMonths));

    const compRes = await this.pool.query<DbCompanyRow>(
      `UPDATE companies
       SET billing_status = 'paid',
           paid_until = $2,
           last_paid_amount = $3,
           last_paid_currency = $4,
           last_paid_at = $5,
           updated_at = NOW()
       WHERE id = $1
       RETURNING *`,
      [input.companyId, baseDate, input.amount, input.currency, input.paidAt],
    );

    const row = payRes.rows[0]!;
    return {
      company: mapCompanyRow(compRes.rows[0]!),
      payment: {
        id: String(row.id),
        companyId: String(row.company_id),
        companyName: current.name,
        amount: Number(row.amount),
        currency: String(row.currency),
        paymentMethod: row.payment_method,
        referenceNo: (row.reference_no as string | null) ?? null,
        periodMonths: Number(row.period_months),
        paidAt: new Date(row.paid_at as string | Date),
        notes: (row.notes as string | null) ?? null,
        recordedByUserId: (row.recorded_by_user_id as string | null) ?? null,
        createdAt: new Date(row.created_at as string | Date),
      },
    };
  }

  async listPlatformCompanyPayments(
    companyId?: string,
  ): Promise<import("./contracts/workspace.ts").PlatformCompanyPaymentRecord[]> {
    const params: unknown[] = [];
    let where = "";
    if (companyId) {
      params.push(companyId);
      where = `WHERE p.company_id = $1`;
    }
    const res = await this.pool.query(
      `SELECT p.*, c.name AS company_name
       FROM platform_company_payments p
       JOIN companies c ON c.id = p.company_id
       ${where}
       ORDER BY p.paid_at DESC, p.created_at DESC`,
      params,
    );
    return res.rows.map((row) => ({
      id: String(row.id),
      companyId: String(row.company_id),
      companyName: String(row.company_name || ""),
      amount: Number(row.amount),
      currency: String(row.currency),
      paymentMethod: row.payment_method,
      referenceNo: (row.reference_no as string | null) ?? null,
      periodMonths: Number(row.period_months),
      paidAt: new Date(row.paid_at as string | Date),
      notes: (row.notes as string | null) ?? null,
      recordedByUserId: (row.recorded_by_user_id as string | null) ?? null,
      createdAt: new Date(row.created_at as string | Date),
    }));
  }

  private mapCompanyWebsiteRow(row: Record<string, unknown>): import("./contracts/storefront.ts").CompanyWebsiteRecord {
    return {
      id: String(row.id),
      companyId: String(row.company_id),
      siteSlug: String(row.site_slug),
      customDomain: (row.custom_domain as string | null) ?? null,
      isEnabled: Boolean(row.is_enabled),
      heroTitleAr: (row.hero_title_ar as string | null) ?? null,
      heroTitleEn: (row.hero_title_en as string | null) ?? null,
      heroSubtitleAr: (row.hero_subtitle_ar as string | null) ?? null,
      heroSubtitleEn: (row.hero_subtitle_en as string | null) ?? null,
      heroBackgroundUrl: (row.hero_background_url as string | null) ?? null,
      whatsappPhone: (row.whatsapp_phone as string | null) ?? null,
      supportEmail: (row.support_email as string | null) ?? null,
      bookingNotificationEmail: (row.booking_notification_email as string | null) ?? null,
      whatsappNotificationsEnabled: row.whatsapp_notifications_enabled !== false,
      profitMarginType:
        row.profit_margin_type === "percent" ||
        row.profit_margin_type === "fixed_per_day" ||
        row.profit_margin_type === "fixed_per_booking"
          ? row.profit_margin_type
          : "none",
      profitMarginValue: Number(row.profit_margin_value ?? 0),
      applyProfitToOwnFleet: row.apply_profit_to_own_fleet !== false,
      applyProfitToLocalPartners: row.apply_profit_to_local_partners !== false,
      socialInstagram: (row.social_instagram as string | null) ?? null,
      socialFacebook: (row.social_facebook as string | null) ?? null,
      socialX: (row.social_x as string | null) ?? null,
      defaultLocale: row.default_locale === "en" ? "en" : "ar",
      includeLocalPartners: Boolean(row.include_local_partners),
      createdAt: new Date(row.created_at as string | Date),
      updatedAt: new Date(row.updated_at as string | Date),
    };
  }

  private mapStorefrontCustomerRow(row: Record<string, unknown>): import("./contracts/storefront.ts").StorefrontCustomerRecord {
    return {
      id: String(row.id),
      websiteId: String(row.website_id),
      fullName: String(row.full_name),
      email: String(row.email),
      phone: (row.phone as string | null) ?? null,
      passwordHash: String(row.password_hash),
      status: row.status === "disabled" ? "disabled" : "active",
      createdAt: new Date(row.created_at as string | Date),
      updatedAt: new Date(row.updated_at as string | Date),
    };
  }

  private mapStorefrontExtraRow(row: Record<string, unknown>): import("./contracts/storefront.ts").StorefrontExtraRecord {
    return {
      id: String(row.id),
      websiteId: String(row.website_id),
      companyId: String(row.company_id),
      nameAr: String(row.name_ar),
      nameEn: String(row.name_en),
      descriptionAr: (row.description_ar as string | null) ?? null,
      descriptionEn: (row.description_en as string | null) ?? null,
      pricingType: row.pricing_type === "per_booking" ? "per_booking" : "per_day",
      price: Number(row.price ?? 0),
      maxQuantity: Number(row.max_quantity ?? 1),
      isActive: Boolean(row.is_active),
      sortOrder: Number(row.sort_order ?? 0),
      createdAt: new Date(row.created_at as string | Date),
      updatedAt: new Date(row.updated_at as string | Date),
    };
  }

  async getCompanyWebsite(companyId: string) {
    const res = await this.pool.query(`SELECT * FROM company_websites WHERE company_id = $1 LIMIT 1`, [companyId]);
    return res.rows[0] ? this.mapCompanyWebsiteRow(res.rows[0]) : null;
  }

  async upsertCompanyWebsite(companyId: string, input: import("./contracts/storefront.ts").UpsertCompanyWebsiteInput) {
    const res = await this.pool.query(
      `INSERT INTO company_websites (
         company_id, site_slug, custom_domain, is_enabled,
         hero_title_ar, hero_title_en, hero_subtitle_ar, hero_subtitle_en, hero_background_url,
         whatsapp_phone, support_email, booking_notification_email, whatsapp_notifications_enabled,
         profit_margin_type, profit_margin_value,
         apply_profit_to_own_fleet, apply_profit_to_local_partners,
         social_instagram, social_facebook, social_x,
         default_locale, include_local_partners
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22)
       ON CONFLICT (company_id) DO UPDATE SET
         site_slug = EXCLUDED.site_slug,
         custom_domain = EXCLUDED.custom_domain,
         is_enabled = EXCLUDED.is_enabled,
         hero_title_ar = EXCLUDED.hero_title_ar,
         hero_title_en = EXCLUDED.hero_title_en,
         hero_subtitle_ar = EXCLUDED.hero_subtitle_ar,
         hero_subtitle_en = EXCLUDED.hero_subtitle_en,
         hero_background_url = EXCLUDED.hero_background_url,
         whatsapp_phone = EXCLUDED.whatsapp_phone,
         support_email = EXCLUDED.support_email,
         booking_notification_email = COALESCE(EXCLUDED.booking_notification_email, company_websites.booking_notification_email),
         whatsapp_notifications_enabled = EXCLUDED.whatsapp_notifications_enabled,
         profit_margin_type = EXCLUDED.profit_margin_type,
         profit_margin_value = EXCLUDED.profit_margin_value,
         apply_profit_to_own_fleet = EXCLUDED.apply_profit_to_own_fleet,
         apply_profit_to_local_partners = EXCLUDED.apply_profit_to_local_partners,
         social_instagram = EXCLUDED.social_instagram,
         social_facebook = EXCLUDED.social_facebook,
         social_x = EXCLUDED.social_x,
         default_locale = EXCLUDED.default_locale,
         include_local_partners = EXCLUDED.include_local_partners,
         updated_at = NOW()
       RETURNING *`,
      [
        companyId,
        input.siteSlug.trim().toLowerCase(),
        input.customDomain?.trim().toLowerCase() || null,
        input.isEnabled,
        input.heroTitleAr?.trim() || null,
        input.heroTitleEn?.trim() || null,
        input.heroSubtitleAr?.trim() || null,
        input.heroSubtitleEn?.trim() || null,
        input.heroBackgroundUrl?.trim() || null,
        input.whatsappPhone?.trim() || null,
        input.supportEmail?.trim().toLowerCase() || null,
        input.bookingNotificationEmail === undefined ? null : input.bookingNotificationEmail?.trim().toLowerCase() || null,
        input.whatsappNotificationsEnabled ?? true,
        input.profitMarginType ?? "none",
        Math.max(0, Number(input.profitMarginValue ?? 0)),
        input.applyProfitToOwnFleet ?? true,
        input.applyProfitToLocalPartners ?? true,
        input.socialInstagram?.trim() || null,
        input.socialFacebook?.trim() || null,
        input.socialX?.trim() || null,
        input.defaultLocale,
        input.includeLocalPartners,
      ],
    );
    return this.mapCompanyWebsiteRow(res.rows[0]!);
  }

  async findEnabledWebsiteBySlug(slug: string) {
    const res = await this.pool.query(
      `SELECT * FROM company_websites WHERE LOWER(site_slug) = $1 AND is_enabled = TRUE LIMIT 1`,
      [slug.trim().toLowerCase()],
    );
    return res.rows[0] ? this.mapCompanyWebsiteRow(res.rows[0]) : null;
  }

  async findEnabledWebsiteByDomain(domain: string) {
    const res = await this.pool.query(
      `SELECT * FROM company_websites WHERE LOWER(custom_domain) = $1 AND is_enabled = TRUE LIMIT 1`,
      [domain.trim().toLowerCase()],
    );
    return res.rows[0] ? this.mapCompanyWebsiteRow(res.rows[0]) : null;
  }

  async findStorefrontCustomerByEmail(websiteId: string, email: string) {
    const res = await this.pool.query(
      `SELECT * FROM storefront_customers WHERE website_id = $1 AND LOWER(email) = $2 LIMIT 1`,
      [websiteId, email.trim().toLowerCase()],
    );
    return res.rows[0] ? this.mapStorefrontCustomerRow(res.rows[0]) : null;
  }

  async findStorefrontCustomerById(websiteId: string, customerId: string) {
    const res = await this.pool.query(
      `SELECT * FROM storefront_customers WHERE website_id = $1 AND id = $2 LIMIT 1`,
      [websiteId, customerId],
    );
    return res.rows[0] ? this.mapStorefrontCustomerRow(res.rows[0]) : null;
  }

  async createStorefrontCustomer(input: {
    websiteId: string;
    fullName: string;
    email: string;
    phone?: string | null;
    passwordHash: string;
  }) {
    const res = await this.pool.query(
      `INSERT INTO storefront_customers (website_id, full_name, email, phone, password_hash)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [input.websiteId, input.fullName.trim(), input.email.trim().toLowerCase(), input.phone?.trim() || null, input.passwordHash],
    );
    return this.mapStorefrontCustomerRow(res.rows[0]!);
  }

  async createStorefrontCustomerSession(input: {
    customerId: string;
    websiteId: string;
    tokenHash: string;
    expiresAt: Date;
  }) {
    const res = await this.pool.query(
      `INSERT INTO storefront_customer_sessions (customer_id, website_id, token_hash, expires_at)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [input.customerId, input.websiteId, input.tokenHash, input.expiresAt.toISOString()],
    );
    const row = res.rows[0]!;
    return {
      id: String(row.id),
      customerId: String(row.customer_id),
      websiteId: String(row.website_id),
      tokenHash: String(row.token_hash),
      expiresAt: new Date(row.expires_at as string | Date),
      revokedAt: row.revoked_at ? new Date(row.revoked_at as string | Date) : null,
      createdAt: new Date(row.created_at as string | Date),
    };
  }

  async findActiveStorefrontCustomerSessionByTokenHash(tokenHash: string, now: Date) {
    const res = await this.pool.query(
      `SELECT * FROM storefront_customer_sessions
       WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > $2
       LIMIT 1`,
      [tokenHash, now.toISOString()],
    );
    const row = res.rows[0];
    if (!row) return null;
    return {
      id: String(row.id),
      customerId: String(row.customer_id),
      websiteId: String(row.website_id),
      tokenHash: String(row.token_hash),
      expiresAt: new Date(row.expires_at as string | Date),
      revokedAt: row.revoked_at ? new Date(row.revoked_at as string | Date) : null,
      createdAt: new Date(row.created_at as string | Date),
    };
  }

  async revokeStorefrontCustomerSessionByTokenHash(tokenHash: string, revokedAt: Date) {
    await this.pool.query(
      `UPDATE storefront_customer_sessions SET revoked_at = $2 WHERE token_hash = $1 AND revoked_at IS NULL`,
      [tokenHash, revokedAt.toISOString()],
    );
  }

  async listStorefrontExtras(websiteId: string, options?: { activeOnly?: boolean }) {
    const query = options?.activeOnly
      ? `SELECT * FROM storefront_extras WHERE website_id = $1 AND is_active = TRUE ORDER BY sort_order ASC, created_at ASC`
      : `SELECT * FROM storefront_extras WHERE website_id = $1 ORDER BY sort_order ASC, created_at ASC`;
    const res = await this.pool.query(query, [websiteId]);
    return res.rows.map((r) => this.mapStorefrontExtraRow(r));
  }

  async createStorefrontExtra(input: import("./contracts/storefront.ts").CreateStorefrontExtraInput) {
    const res = await this.pool.query(
      `INSERT INTO storefront_extras (
         website_id, company_id, name_ar, name_en, description_ar, description_en,
         pricing_type, price, max_quantity, is_active, sort_order
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
       RETURNING *`,
      [
        input.websiteId,
        input.companyId,
        input.nameAr.trim(),
        input.nameEn.trim(),
        input.descriptionAr?.trim() || null,
        input.descriptionEn?.trim() || null,
        input.pricingType,
        Math.max(0, Number(input.price)),
        Math.min(20, Math.max(1, Number(input.maxQuantity ?? 1))),
        input.isActive ?? true,
        Number(input.sortOrder ?? 0),
      ],
    );
    return this.mapStorefrontExtraRow(res.rows[0]!);
  }

  async updateStorefrontExtra(
    websiteId: string,
    extraId: string,
    input: import("./contracts/storefront.ts").UpdateStorefrontExtraInput,
  ) {
    const res = await this.pool.query(
      `UPDATE storefront_extras SET
         name_ar = COALESCE($3, name_ar),
         name_en = COALESCE($4, name_en),
         description_ar = CASE WHEN $5::boolean THEN $6 ELSE description_ar END,
         description_en = CASE WHEN $7::boolean THEN $8 ELSE description_en END,
         pricing_type = COALESCE($9, pricing_type),
         price = COALESCE($10, price),
         max_quantity = COALESCE($11, max_quantity),
         is_active = COALESCE($12, is_active),
         sort_order = COALESCE($13, sort_order),
         updated_at = NOW()
       WHERE website_id = $1 AND id = $2
       RETURNING *`,
      [
        websiteId,
        extraId,
        input.nameAr?.trim() ?? null,
        input.nameEn?.trim() ?? null,
        input.descriptionAr !== undefined,
        input.descriptionAr?.trim() || null,
        input.descriptionEn !== undefined,
        input.descriptionEn?.trim() || null,
        input.pricingType ?? null,
        input.price !== undefined ? Math.max(0, Number(input.price)) : null,
        input.maxQuantity !== undefined ? Math.min(20, Math.max(1, Number(input.maxQuantity))) : null,
        input.isActive ?? null,
        input.sortOrder ?? null,
      ],
    );
    return res.rows[0] ? this.mapStorefrontExtraRow(res.rows[0]) : null;
  }

  async deleteStorefrontExtra(websiteId: string, extraId: string) {
    const res = await this.pool.query(`DELETE FROM storefront_extras WHERE website_id = $1 AND id = $2`, [websiteId, extraId]);
    return (res.rowCount ?? 0) > 0;
  }
}

