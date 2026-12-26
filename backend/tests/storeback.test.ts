import assert from "node:assert/strict";
import test from "node:test";
import crypto from "node:crypto";
import express from "express";
import cookieParser from "cookie-parser";
import { InMemoryAuthDataStore } from "../src/db/memoryStore.ts";
import { createStorefrontRouter } from "../src/modules/storeback/storefrontRouter.ts";
import type { BackendEnvConfig } from "../src/config/env.ts";
import type { EmailDeliveryAdapter, PartnerBookingNotificationEmailPayload } from "../src/modules/auth/emailDelivery.ts";

class CapturingEmailAdapter implements EmailDeliveryAdapter {
  public readonly bookingEmails: PartnerBookingNotificationEmailPayload[] = [];
  async sendVerificationEmail() {}
  async sendPasswordResetEmail() {}
  async sendPartnerBookingNotificationEmail(payload: PartnerBookingNotificationEmailPayload) {
    this.bookingEmails.push(payload);
  }
}

async function seedCompany(
  store: InMemoryAuthDataStore,
  opts: { name: string; slug: string; make: string; model: string; dailyRate: number; profitPct?: number; notifyEmail?: string },
) {
  const owner = await store.createUser({
    id: crypto.randomUUID(),
    fullName: `${opts.name} Owner`,
    email: `owner@${opts.slug}.test`,
    passwordHash: "hash",
  });
  const company = await store.createCompany({
    id: crypto.randomUUID(),
    ownerUserId: owner.id,
    name: opts.name,
    legalName: `${opts.name} LLC`,
    brandColor: "#14532D",
    countryCode: "SA",
    city: "Riyadh",
    baseCurrency: "SAR",
    postalCode: "11564",
    timezone: "Asia/Riyadh",
    businessRegNumber: `CR-${opts.slug}`,
    taxRegNumber: `TAX-${opts.slug}`,
    operatingMode: "independent",
    phone: "+966500000001",
    email: `info@${opts.slug}.test`,
    address: "Riyadh",
  });
  const branch = await store.createBranch({
    id: crypto.randomUUID(),
    companyId: company.id,
    name: "Riyadh Main",
    code: "RUH",
    countryCode: "SA",
    city: "Riyadh",
    address: "Riyadh",
    phone: "+966500000001",
    email: `branch@${opts.slug}.test`,
    currencyCode: "SAR",
    timezone: "Asia/Riyadh",
    workingDays: "Sun-Thu",
    workingHours: "08:00-22:00",
  });
  const variant = await store.createVehicleVariant({
    id: crypto.randomUUID(),
    companyId: company.id,
    make: opts.make,
    model: opts.model,
    modelYear: 2025,
    category: "sedan",
    transmission: "automatic",
    fuelType: "petrol",
    seatingCapacity: 5,
  });
  await store.createFleetVehicle({
    id: crypto.randomUUID(),
    companyId: company.id,
    branchId: branch.id,
    variantId: variant.id,
    vin: `VIN-${opts.slug}-${Math.floor(Math.random() * 10000)}`,
    licensePlate: `PLT-${opts.slug}`,
    color: "White",
    status: "available",
    isBookable: true,
    photoUrl: "https://example.com/car.jpg",
    dailyRate1to2: opts.dailyRate,
    dailyRate3to7: opts.dailyRate,
    dailyRate8Plus: opts.dailyRate,
    inclusions: ["Basic Insurance"],
    mileagePolicy: "limited",
    dailyKmLimit: 250,
    extraKmRate: 1,
    damageExcess: 1000,
  });
  const website = await store.upsertCompanyWebsite(company.id, {
    siteSlug: opts.slug,
    isEnabled: true,
    defaultLocale: "ar",
    includeLocalPartners: false,
    whatsappPhone: "+966555111222",
    whatsappNotificationsEnabled: true,
    bookingNotificationEmail: opts.notifyEmail ?? null,
    profitMarginType: opts.profitPct ? "percent" : "none",
    profitMarginValue: opts.profitPct ?? 0,
  });
  return { company, website };
}

test("Storeback isolates companies, applies profit & extras, creates reservation & dispatches alerts", async () => {
  const store = new InMemoryAuthDataStore();
  const emailAdapter = new CapturingEmailAdapter();
  const alpha = await seedCompany(store, {
    name: "Alpha Rental",
    slug: "alpha-rent",
    make: "Toyota",
    model: "Camry",
    dailyRate: 200,
    profitPct: 15,
    notifyEmail: "orders@alpha-rent.example",
  });
  await seedCompany(store, {
    name: "Beta Rental",
    slug: "beta-rent",
    make: "Nissan",
    model: "Altima",
    dailyRate: 180,
  });
  const seat = await store.createStorefrontExtra({
    websiteId: alpha.website.id,
    companyId: alpha.company.id,
    nameAr: "كرسي أطفال",
    nameEn: "Child Seat",
    pricingType: "per_day",
    price: 25,
    maxQuantity: 3,
    isActive: true,
  });

  const app = express();
  app.use(express.json());
  app.use(cookieParser());
  app.use("/api/v1/storefront", createStorefrontRouter({ store, env: { nodeEnv: "test" } as BackendEnvConfig, emailAdapter }));
  const server = await new Promise<ReturnType<typeof app.listen>>((r) => { const s = app.listen(0, "127.0.0.1", () => r(s)); });
  const addr = server.address();
  const baseUrl = `http://127.0.0.1:${typeof addr === "object" && addr ? addr.port : 0}/api/v1/storefront`;

  try {
    // Company without profit margin & extras must return 0 offers
    const betaRes = await fetch(`${baseUrl}/beta-rent/offers?pickup_location=RUH&pickup_date=2026-12-28&return_date=2026-12-31&driver_age=25`);
    const betaJson = (await betaRes.json()) as { data: { data: Array<{ vehicleId: string }> } };
    assert.equal(betaJson.data.data.length, 0);

    const offersRes = await fetch(`${baseUrl}/alpha-rent/offers?pickup_location=RUH&pickup_date=2026-12-28&return_date=2026-12-31&driver_age=25`);
    const offersJson = (await offersRes.json()) as { data: { data: Array<{ vehicleId: string; displayName: string; pricing: { totalPrice: number } }> } };
    assert.equal(offersJson.data.data.length, 1);
    assert.match(offersJson.data.data[0]!.displayName, /Toyota Camry/);
    assert.equal(offersJson.data.data[0]!.pricing.totalPrice, 690);

    const bookRes = await fetch(`${baseUrl}/alpha-rent/bookings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pickup_location: "RUH",
        pickup_date: "2026-12-28",
        return_date: "2026-12-31",
        driver_age: 25,
        vehicle_id: offersJson.data.data[0]!.vehicleId,
        selected_extras: [{ id: seat.id, quantity: 1 }],
        expected_total: 776.25,
        currency: "SAR",
        customer: { first_name: "Omar", last_name: "Ali", email: "omar@customer.test", phone: "+966501234567", country_of_residence: "SA" },
      }),
    });
    assert.equal(bookRes.status, 201);
    const list = await store.listReservations(alpha.company.id);
    assert.equal(list.length, 1);
    assert.equal(list[0]!.estimatedTotal, 776.25);
    await new Promise((r) => setTimeout(r, 20));
    assert.deepEqual(emailAdapter.bookingEmails.map((e) => e.toEmail).sort(), ["omar@customer.test", "orders@alpha-rent.example"]);
  } finally {
    server.close();
  }
});
