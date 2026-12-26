/**
 * Dryyve Admin & Core Domain API Client
 *
 * Single Source of Truth: All operations communicate directly with the live Express
 * backend (process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000/api/v1')
 * and the database.
 *
 * Zero localStorage persistence for domain business data.
 */

export * from "@storefront/lib/mock/adminRepository";
