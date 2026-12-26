import { refreshSession, savedAccessToken } from "@storefront/lib/api/session";
import type {
  Company,
  Branch,
  PartnershipRequest,
  Vehicle,
  VehicleCategory,
  SupportedCountryConfig,
  Booking,
  Customer,
  PaidBookingOption,
  IncludedFeature,
  Promotion,
  BlogPost,
  AwardItem,
  WebsiteGeneralSettings,
  MarkupBand,
  AdminNotification,
  ActivityLogItem,
  BookingStatus,
  PromotionalInclusion,
  RentalTerm,
} from "@storefront/types/admin";

import {
  initialCompanies,
  initialIncludedFeatures,
  initialPaidBookingOptions,
  initialVehicles,
  initialCustomers,
  initialMarkupBands,
  initialPromotions,
  initialAwards,
  initialWebsiteSettings,
  initialActivityLog,
} from "./adminMockData";
import { setLiveContactConfig } from "@storefront/lib/constants/contactConfig";
import { deduplicateVehicles } from "@storefront/features/vehicles/data/mockVehicles";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:4000/api/v1";

function getAuthHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const directToken = savedAccessToken();
    if (directToken) {
      return { Authorization: `Bearer ${directToken}` };
    }
  } catch {
    // ignore
  }
  return {};
}

export async function apiRequest<T>(
  path: string,
  options?: { method?: string; body?: unknown },
  retrySession = true
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: options?.method || "GET",
      credentials: "include",
      cache: "no-store",
      headers: { Accept: "application/json",
        ...(options?.body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...getAuthHeaders() },
      ...(options?.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
    });
  } catch {
    throw new Error("تعذر الاتصال بالخادم. لم يتم حفظ أي تغييرات، حاول مرة أخرى.");
  }
  if (res.status === 401 && retrySession) {
    if (await refreshSession()) return apiRequest<T>(path, options, false);
    throw new Error("انتهت جلسة الدخول. سجّل الدخول مرة أخرى؛ لم يتم حفظ التغييرات.");
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success || json.data === undefined) {
    throw new Error(json?.error?.message || `تعذر إتمام الطلب (${res.status}). حاول مرة أخرى.`);
  }
  return json.data as T;
}

// LocalStorage Persistence Keys (clean v3 — zero pre-seeded mock data)
const STORAGE_KEYS = {
  COMPANIES: "revix_admin_companies_clean_v3",
  INCLUDED_FEATURES: "revix_admin_included_features_clean_v3",
  PAID_OPTIONS: "revix_admin_paid_options_clean_v3",
  VEHICLES: "revix_admin_vehicles_clean_v3",
  CATEGORIES: "revix_admin_categories_clean_v3",
  CUSTOMERS: "revix_admin_customers_clean_v3",
  BOOKINGS: "revix_admin_bookings_clean_v3",
  MARKUP_BANDS: "revix_admin_markup_bands_clean_v3",
  PROMOTIONS: "revix_admin_promotions_clean_v3",
  AWARDS: "revix_admin_awards_clean_v3",
  SETTINGS: "revix_admin_settings_clean_v3",
  NOTIFICATIONS: "revix_admin_notifications_clean_v3",
  ACTIVITY_LOG: "revix_admin_activity_log_clean_v3",
  VEHICLE_PHOTOS: "revix_admin_vehicle_photos_clean_v3",
  SPECIFICATIONS: "revix_admin_specifications_clean_v3",
};

function getStoredItem<T>(_key: string, fallback: T): T {
  // Pure backend mode: zero persistence to localStorage
  return fallback;
}

function setStoredItem<T>(_key: string, _data: T): void {
  // Pure backend mode: zero persistence to localStorage
}

// In-memory runtime cache for server/client consistency
let companiesCache: Company[] | null = null;
let vehiclesCache: Vehicle[] | null = null;
let bookingsCache: Booking[] | null = null;
let customersCache: Customer[] | null = null;
let markupCache: MarkupBand[] | null = null;
let includedFeaturesCache: IncludedFeature[] | null = null;
let paidOptionsCache: PaidBookingOption[] | null = null;
let promotionsCache: Promotion[] | null = null;
let awardsCache: AwardItem[] | null = null;
let settingsCache: WebsiteGeneralSettings | null = null;

// ==================== DASHBOARD SUMMARY ====================
export async function getDashboardSummary() {
  const apiSummary = await apiRequest<{
    kpis: {
      totalBookings: number;
      activeVehicles: number;
      partnerCompanies: number;
      registeredCustomers: number;
      totalBookingValue: number;
    };
    analytics: {
      websiteBookingsCount: number;
      externalBookingsCount: number;
      statusDistribution: Record<string, number>;
    };
    recentBookings: Booking[];
    recentPartnershipRequests: PartnershipRequest[];
  }>("/dashboard/summary");

  if (apiSummary) {
    return {
      ...apiSummary,
      recentActivity: await getActivityLog(),
    };
  }

  const bookings = await getAdminBookings();
  const vehicles = await getAdminVehicles();
  const companies = await getAdminCompanies();
  const customers = await getAdminCustomers();

  const totalBookingValue = bookings.reduce(
    (sum, b) => (b.status !== "CANCELLED" ? sum + b.priceSnapshot.customerGrandTotal : sum),
    0
  );

  const activeVehiclesCount = vehicles.filter((v) => v.isActive && v.isAvailable).length;
  const activeCompaniesCount = companies.filter((c) => c.isActive && c.status === "ACTIVE").length;

  const websiteBookingsCount = bookings.filter((b) => b.bookingSource === "REVIX_WEBSITE").length;
  const externalBookingsCount = bookings.filter((b) => b.bookingSource === "EXTERNAL_PARTNER").length;

  const statusDistribution = {
    CONFIRMED: bookings.filter((b) => b.status === "CONFIRMED").length,
    ACTIVE: bookings.filter((b) => b.status === "ACTIVE").length,
    COMPLETED: bookings.filter((b) => b.status === "COMPLETED").length,
    CANCELLED: bookings.filter((b) => b.status === "CANCELLED").length,
    PENDING: bookings.filter((b) => b.status === "PENDING").length,
  };

  return {
    kpis: {
      totalBookings: bookings.length,
      activeVehicles: activeVehiclesCount,
      partnerCompanies: activeCompaniesCount,
      registeredCustomers: customers.length,
      totalBookingValue,
    },
    analytics: {
      websiteBookingsCount,
      externalBookingsCount,
      statusDistribution,
    },
    recentBookings: bookings.slice(0, 5),
    recentPartnershipRequests: (await getPartnershipRequests()).slice(0, 4),
    recentActivity: await getActivityLog(),
  };
}

// ==================== BOOKINGS ====================
export async function getAdminBookings(): Promise<Booking[]> {
  const apiBookings = await apiRequest<Booking[]>("/bookings?pageSize=100");
  if (apiBookings && Array.isArray(apiBookings)) {
    bookingsCache = apiBookings;
    return [...apiBookings];
  }
  return bookingsCache || [];
}

export async function getAdminBookingById(id: string): Promise<Booking | null> {
  const apiBooking = await apiRequest<Booking>(`/bookings/${encodeURIComponent(id)}`);
  if (apiBooking) return apiBooking;

  const bookings = await getAdminBookings();
  return (
    bookings.find(
      (b) => b.id === id || b.referenceNumber.toLowerCase() === id.toLowerCase()
    ) || null
  );
}

export async function cancelBooking(id: string, reason?: string): Promise<Booking> {
  const apiCancelled = await apiRequest<Booking>(
    `/bookings/${encodeURIComponent(id)}/cancel`,
    { method: "POST", body: { reason } }
  );

  const bookings = await getAdminBookings();
  const index = bookings.findIndex((b) => b.id === id || b.referenceNumber === id);
  if (index === -1 && apiCancelled) {
    return apiCancelled;
  }
  if (index === -1) throw new Error("Booking not found");

  const existing = bookings[index];
  const updated: Booking = apiCancelled || {
    ...existing,
    status: "CANCELLED",
    paymentStatus: existing.paymentStatus === "PAID" ? "REFUNDED" : ("CANCELLED" as any),
    notes: reason ? `${existing.notes || ""}\n[Cancelled]: ${reason}`.trim() : existing.notes,
    updatedAt: new Date().toISOString(),
  };

  bookings[index] = updated;
  bookingsCache = bookings;
  setStoredItem(STORAGE_KEYS.BOOKINGS, bookings);

  await logActivity(
    "Super Admin",
    "Cancelled booking",
    "إلغاء حجز",
    updated.referenceNumber,
    "CANCEL"
  );
  return updated;
}

export async function updateBookingStatus(id: string, status: BookingStatus): Promise<Booking> {
  const apiUpdated = await apiRequest<Booking>(
    `/bookings/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: { status } }
  );

  const bookings = await getAdminBookings();
  const index = bookings.findIndex((b) => b.id === id);
  if (index === -1 && apiUpdated) return apiUpdated;
  if (index === -1) throw new Error("Booking not found");

  const updated: Booking = apiUpdated || {
    ...bookings[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  bookings[index] = updated;
  bookingsCache = bookings;
  setStoredItem(STORAGE_KEYS.BOOKINGS, bookings);

  await logActivity(
    "Super Admin",
    `Updated booking status to ${status}`,
    `تغيير حالة الحجز إلى ${status}`,
    updated.referenceNumber,
    "UPDATE"
  );
  return updated;
}

// ==================== VEHICLES ====================
export async function getAdminVehicles(
  companyIdOrOptions?: string | { companyId?: string; summary?: boolean },
): Promise<Vehicle[]> {
  const companyId = typeof companyIdOrOptions === "string" ? companyIdOrOptions : companyIdOrOptions?.companyId;
  const summary = typeof companyIdOrOptions === "object" && companyIdOrOptions !== null && Boolean(companyIdOrOptions.summary);
  const params = new URLSearchParams({ pageSize: "200" });
  if (companyId) params.set("companyId", companyId);
  if (summary) params.set("view", "summary");
  const query = `/vehicles?${params.toString()}`;
  const apiRes = await apiRequest<Vehicle[] | { data: Vehicle[] }>(query);
  const apiVehicles = Array.isArray(apiRes)
    ? apiRes
    : apiRes && Array.isArray((apiRes as { data?: Vehicle[] }).data)
      ? (apiRes as { data: Vehicle[] }).data
      : null;

  if (apiVehicles) {
    const cleaned = deduplicateVehicles(apiVehicles);
    if (!companyId && !summary) {
      vehiclesCache = cleaned;
    }
    return [...cleaned];
  }

  const stored = getStoredItem<Vehicle[]>(STORAGE_KEYS.VEHICLES, []);
  const all = (vehiclesCache && vehiclesCache.length > 0) ? vehiclesCache : stored;
  return companyId ? all.filter((v) => v.owningCompanyId === companyId) : all;
}

export async function getAdminVehicleById(id: string): Promise<Vehicle | null> {
  const apiVehicle = await apiRequest<Vehicle>(`/vehicles/${encodeURIComponent(id)}?mode=management`);
  if (apiVehicle) return apiVehicle;

  const vehicles = await getAdminVehicles();
  return vehicles.find((v) => v.id === id) || null;
}

export async function createVehicle(
  data: Omit<Vehicle, "id" | "createdAt" | "seats" | "doors" | "luggageCapacity" | "transmission" | "fuelType" | "hasAirConditioning">,
  endpointRole: "ADMIN" | "LOCAL_COMPANY" = "ADMIN"
): Promise<Vehicle> {
  const endpoint = endpointRole === "LOCAL_COMPANY" ? "/company/vehicles" : "/admin/vehicles";
  const created = await apiRequest<Vehicle>(endpoint, { method: "POST", body: { ...data, addedByRole: endpointRole } });
  vehiclesCache = null;
  await logActivity(endpointRole === "LOCAL_COMPANY" ? data.owningCompanyName || "Partner Company" : "Super Admin",
    "Added new vehicle", "إضافة سيارة جديدة للأسطول", created.displayName, "CREATE");
  return created;
}

export async function updateVehicle(id: string, data: Partial<Vehicle>): Promise<Vehicle> {
  const apiUpdated = await apiRequest<Vehicle>(`/vehicles/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: data,
  });

  const vehicles = await getAdminVehicles();
  const index = vehicles.findIndex((v) => v.id === id);
  if (index === -1 && apiUpdated) return apiUpdated;
  if (index === -1) throw new Error("Vehicle not found");

  const updated: Vehicle = apiUpdated || {
    ...vehicles[index],
    ...data,
  };

  vehicles[index] = updated;
  vehiclesCache = vehicles;
  setStoredItem(STORAGE_KEYS.VEHICLES, vehicles);

  await logActivity(
    "Super Admin",
    "Updated vehicle specifications",
    "تعديل بيانات ومواصفات سيارة",
    updated.displayName,
    "UPDATE"
  );
  return updated;
}

export async function toggleVehicleActive(id: string): Promise<Vehicle> {
  const apiToggled = await apiRequest<Vehicle>(
    `/vehicles/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );
  if (apiToggled) {
    const vehicles = await getAdminVehicles();
    const idx = vehicles.findIndex((v) => v.id === id);
    if (idx !== -1) {
      vehicles[idx] = apiToggled;
      vehiclesCache = vehicles;
      setStoredItem(STORAGE_KEYS.VEHICLES, vehicles);
    }
    return apiToggled;
  }

  const vehicle = await getAdminVehicleById(id);
  if (!vehicle) throw new Error("Vehicle not found");
  return updateVehicle(id, { isActive: !vehicle.isActive });
}

export async function deleteVehicle(id: string): Promise<void> {
  await apiRequest(`/vehicles/${encodeURIComponent(id)}`, { method: "DELETE" });
  const vehicles = await getAdminVehicles();
  const next = vehicles.filter((v) => v.id !== id);
  vehiclesCache = next;
  setStoredItem(STORAGE_KEYS.VEHICLES, next);
}

// ==================== VEHICLE CATEGORIES & COUNTRIES/AIRPORTS ====================
const DEFAULT_SUPPORTED_COUNTRIES: SupportedCountryConfig[] = [
  {
    code: "KW",
    name: "Kuwait",
    nameAr: "الكويت",
    currency: "KWD",
    currencyName: "Kuwaiti Dinar",
    currencyNameAr: "دينار كويتي",
    airports: [
      { code: "KWI", name: "Kuwait International Airport", nameAr: "مطار الكويت الدولي", city: "Kuwait City", cityAr: "مدينة الكويت" },
    ],
  },
  {
    code: "EG",
    name: "Egypt",
    nameAr: "مصر",
    currency: "EGP",
    currencyName: "Egyptian Pound",
    currencyNameAr: "جنيه مصري",
    airports: [
      { code: "CAI", name: "Cairo International Airport", nameAr: "مطار القاهرة الدولي", city: "Cairo", cityAr: "القاهرة" },
      { code: "HRG", name: "Hurghada International Airport", nameAr: "مطار الغردقة الدولي", city: "Hurghada", cityAr: "الغردقة" },
      { code: "SSH", name: "Sharm El Sheikh International Airport", nameAr: "مطار شرم الشيخ الدولي", city: "Sharm El Sheikh", cityAr: "شرم الشيخ" },
      { code: "HBE", name: "Borg El Arab International Airport", nameAr: "مطار برج العرب الدولي", city: "Alexandria", cityAr: "الإسكندرية" },
      { code: "LXR", name: "Luxor International Airport", nameAr: "مطار الأقصر الدولي", city: "Luxor", cityAr: "الأقصر" },
      { code: "ASW", name: "Aswan International Airport", nameAr: "مطار أسوان الدولي", city: "Aswan", cityAr: "أسوان" },
      { code: "SPX", name: "Sphinx International Airport", nameAr: "مطار سفنكس الدولي", city: "Giza", cityAr: "الجيزة" },
    ],
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    nameAr: "الإمارات",
    currency: "AED",
    currencyName: "UAE Dirham",
    currencyNameAr: "درهم إماراتي",
    airports: [
      { code: "DXB", name: "Dubai International Airport", nameAr: "مطار دبي الدولي", city: "Dubai", cityAr: "دبي" },
      { code: "DWC", name: "Al Maktoum International Airport", nameAr: "مطار آل مكتوم الدولي", city: "Dubai", cityAr: "دبي" },
      { code: "AUH", name: "Zayed International Airport (Abu Dhabi)", nameAr: "مطار زايد الدولي (أبوظبي)", city: "Abu Dhabi", cityAr: "أبوظبي" },
      { code: "SHJ", name: "Sharjah International Airport", nameAr: "مطار الشارقة الدولي", city: "Sharjah", cityAr: "الشارقة" },
      { code: "RKT", name: "Ras Al Khaimah International Airport", nameAr: "مطار رأس الخيمة الدولي", city: "Ras Al Khaimah", cityAr: "رأس الخيمة" },
    ],
  },
  {
    code: "OM",
    name: "Oman",
    nameAr: "عمان",
    currency: "OMR",
    currencyName: "Omani Rial",
    currencyNameAr: "ريال عماني",
    airports: [
      { code: "MCT", name: "Muscat International Airport", nameAr: "مطار مسقط الدولي", city: "Muscat", cityAr: "مسقط" },
      { code: "SLL", name: "Salalah International Airport", nameAr: "مطار صلالة الدولي", city: "Salalah", cityAr: "صلالة" },
      { code: "DQM", name: "Duqm Airport", nameAr: "مطار الدقم", city: "Duqm", cityAr: "الدقم" },
    ],
  },
  {
    code: "JO",
    name: "Jordan",
    nameAr: "الأردن",
    currency: "JOD",
    currencyName: "Jordanian Dinar",
    currencyNameAr: "دينار أردني",
    airports: [
      { code: "AMM", name: "Queen Alia International Airport", nameAr: "مطار الملكة علياء الدولي", city: "Amman", cityAr: "عمّان" },
      { code: "AQJ", name: "King Hussein International Airport", nameAr: "مطار الملك حسين الدولي", city: "Aqaba", cityAr: "العقبة" },
    ],
  },
  {
    code: "MA",
    name: "Morocco",
    nameAr: "المغرب",
    currency: "MAD",
    currencyName: "Moroccan Dirham",
    currencyNameAr: "درهم مغربي",
    airports: [
      { code: "CMN", name: "Mohammed V International Airport", nameAr: "مطار محمد الخامس الدولي", city: "Casablanca", cityAr: "الدار البيضاء" },
      { code: "RAK", name: "Marrakesh Menara Airport", nameAr: "مطار مراكش المنارة الدولي", city: "Marrakesh", cityAr: "مراكش" },
      { code: "RBA", name: "Rabat–Salé Airport", nameAr: "مطار الرباط سلا الدولي", city: "Rabat", cityAr: "الرباط" },
      { code: "TNG", name: "Tangier Ibn Battouta Airport", nameAr: "مطار طنجة ابن بطوطة الدولي", city: "Tangier", cityAr: "طنجة" },
      { code: "AGA", name: "Agadir–Al Massira Airport", nameAr: "مطار أكادير المسيرة الدولي", city: "Agadir", cityAr: "أكادير" },
    ],
  },
  {
    code: "QA",
    name: "Qatar",
    nameAr: "قطر",
    currency: "QAR",
    currencyName: "Qatari Riyal",
    currencyNameAr: "ريال قطري",
    airports: [
      { code: "DOH", name: "Hamad International Airport", nameAr: "مطار حمد الدولي", city: "Doha", cityAr: "الدوحة" },
    ],
  },
  {
    code: "SA",
    name: "Saudi Arabia",
    nameAr: "السعودية",
    currency: "SAR",
    currencyName: "Saudi Riyal",
    currencyNameAr: "ريال سعودي",
    airports: [
      { code: "RUH", name: "King Khalid International Airport", nameAr: "مطار الملك خالد الدولي", city: "Riyadh", cityAr: "الرياض" },
      { code: "JED", name: "King Abdulaziz International Airport", nameAr: "مطار الملك عبدالعزيز الدولي", city: "Jeddah", cityAr: "جدة" },
      { code: "DMM", name: "King Fahd International Airport", nameAr: "مطار الملك فهد الدولي", city: "Dammam", cityAr: "الدمام" },
      { code: "MED", name: "Prince Mohammad bin Abdulaziz Airport", nameAr: "مطار الأمير محمد بن عبدالعزيز الدولي", city: "Medina", cityAr: "المدينة المنورة" },
      { code: "AHB", name: "Abha International Airport", nameAr: "مطار أبها الدولي", city: "Abha", cityAr: "أبها" },
    ],
  },
];

export async function getCountriesAndAirports(): Promise<{
  countries: SupportedCountryConfig[];
  supportedCurrencies: string[];
}> {
  const apiData = await apiRequest<{
    countries: SupportedCountryConfig[];
    supportedCurrencies: string[];
  }>("/countries-airports");
  if (apiData) {
    if (Array.isArray(apiData.countries)) {
      return apiData;
    }
    if (Array.isArray(apiData)) {
      const normalizedCountries: SupportedCountryConfig[] = apiData.map((c: any) => ({
        code: c.code,
        name: c.name,
        nameAr: c.nameAr || c.name,
        currency: c.defaultCurrency || c.currency || "USD",
        currencyName: c.currencySymbol || c.defaultCurrency || "",
        currencyNameAr: c.currencyNameAr || "",
        phoneCode: c.phoneCode || "",
        airports: (c.airports || []).map((a: any) => ({
          code: a.code || a.id,
          name: a.name,
          nameAr: a.nameAr || a.name,
          city: a.city,
          cityAr: a.cityAr || a.city,
        })),
      }));
      return {
        countries: normalizedCountries,
        supportedCurrencies: [
          ...new Set(apiData.map((c: any) => c.defaultCurrency || c.currency).filter(Boolean)),
          "USD",
          "EUR",
        ] as string[],
      };
    }
  }
  if (false) {
    return apiData;
  }
  return {
    countries: DEFAULT_SUPPORTED_COUNTRIES,
    supportedCurrencies: ["KWD", "EGP", "AED", "OMR", "JOD", "MAD", "QAR", "SAR", "USD", "EUR"],
  };
}

export async function getVehicleCategories(): Promise<VehicleCategory[]> {
  const localCats = getStoredItem<VehicleCategory[]>(STORAGE_KEYS.CATEGORIES, []);
  const localMap = new Map(localCats.map((c) => [c.id, c]));

  const apiCats = await apiRequest<VehicleCategory[]>("/categories");
  if (apiCats && Array.isArray(apiCats)) {
    const merged: VehicleCategory[] = apiCats.map((apiCat) => {
      const loc = localMap.get(apiCat.id);
      return {
        ...apiCat,
        imageUrl: apiCat.imageUrl || loc?.imageUrl || "",
      };
    });
    // Retain any local categories created in offline mode or prior session
    const apiIds = new Set(apiCats.map((c) => c.id));
    for (const loc of localCats) {
      if (!apiIds.has(loc.id)) {
        merged.push(loc);
      }
    }
    setStoredItem(STORAGE_KEYS.CATEGORIES, merged);
    return merged;
  }
  return localCats;
}

export async function createVehicleCategory(
  category: {
    name: string;
    imageUrl?: string;
    slug?: string;
    sortOrder?: number;
    isActive?: boolean;
  }
): Promise<VehicleCategory> {
  const rawName = category.name.trim();

  const payload = {
    name: rawName,
    imageUrl: category.imageUrl || "",
    sortOrder: category.sortOrder ?? 0,
    isActive: category.isActive !== undefined ? category.isActive : true,
    ...(category.slug ? { slug: category.slug } : {}),
  };
  const apiCreated = await apiRequest<VehicleCategory>("/categories", {
    method: "POST",
    body: payload,
  });
  if (apiCreated) {
    const current = await getVehicleCategories();
    const finalItem = {
      ...apiCreated,
      imageUrl: apiCreated.imageUrl || payload.imageUrl,
    };
    setStoredItem(STORAGE_KEYS.CATEGORIES, [...current.filter((c) => c.id !== apiCreated.id), finalItem]);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("revix_categories_updated"));
    }
    return finalItem;
  }

  const current = await getVehicleCategories();
  const created: VehicleCategory = {
    id: `cat-${Date.now()}`,
    name: payload.name,
    imageUrl: payload.imageUrl,
    slug: payload.slug || payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    sortOrder: payload.sortOrder,
    isActive: payload.isActive,
    createdAt: new Date().toISOString().split("T")[0],
  };
  setStoredItem(STORAGE_KEYS.CATEGORIES, [...current, created]);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_categories_updated"));
  }
  return created;
}

export async function updateVehicleCategory(
  id: string,
  data: Partial<VehicleCategory>
): Promise<VehicleCategory> {
  const apiUpdated = await apiRequest<VehicleCategory>(`/categories/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: data,
  });
  const current = await getVehicleCategories();
  const index = current.findIndex((c) => c.id === id);
  if (index === -1 && !apiUpdated) throw new Error("Category not found");
  
  const updated = apiUpdated || { ...current[index], ...data };
  if (index !== -1) {
    current[index] = { ...current[index], ...updated };
    setStoredItem(STORAGE_KEYS.CATEGORIES, current);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_categories_updated"));
  }
  return updated;
}

export async function toggleVehicleCategoryStatus(id: string): Promise<VehicleCategory> {
  const apiToggled = await apiRequest<VehicleCategory>(
    `/categories/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );
  const current = await getVehicleCategories();
  const index = current.findIndex((c) => c.id === id);
  if (index === -1 && !apiToggled) throw new Error("Category not found");
  
  if (index !== -1) {
    current[index].isActive = apiToggled ? apiToggled.isActive : !current[index].isActive;
    setStoredItem(STORAGE_KEYS.CATEGORIES, current);
  }
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_categories_updated"));
  }
  return apiToggled || current[index];
}

export async function deleteVehicleCategory(id: string): Promise<void> {
  await apiRequest(`/categories/${encodeURIComponent(id)}`, { method: "DELETE" });
  const current = await getVehicleCategories();
  setStoredItem(
    STORAGE_KEYS.CATEGORIES,
    current.filter((c) => c.id !== id)
  );
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_categories_updated"));
  }
}

// ==================== VEHICLE PHOTOS CATALOG & SPECIFICATIONS ====================
export interface VehiclePhotoCatalogItem {
  id: string;
  name?: string;
  nameAr?: string;
  modelName: string;
  category: string;
  imageUrl: string;
  isActive: boolean;
  createdAt?: string;
}

export interface VehicleSpecificationDef {
  key?: string;
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  options: string[];
  sortOrder: number;
  isActive: boolean;
}

let vehiclePhotosCatalogCache: { items: VehiclePhotoCatalogItem[]; expiresAt: number } | null = null;
let vehiclePhotosCatalogInFlight: Promise<VehiclePhotoCatalogItem[]> | null = null;

export function invalidateVehiclePhotosCatalogCache(): void {
  vehiclePhotosCatalogCache = null;
}

export async function getVehiclePhotosCatalog(forceRefresh = false): Promise<VehiclePhotoCatalogItem[]> {
  if (!forceRefresh && vehiclePhotosCatalogCache && Date.now() < vehiclePhotosCatalogCache.expiresAt) {
    return vehiclePhotosCatalogCache.items;
  }
  if (!forceRefresh && vehiclePhotosCatalogInFlight) {
    return vehiclePhotosCatalogInFlight;
  }

  vehiclePhotosCatalogInFlight = (async () => {
    try {
      const apiPhotos = await apiRequest<VehiclePhotoCatalogItem[]>("/vehicle-photos");
      if (apiPhotos && Array.isArray(apiPhotos)) {
        const normalized = apiPhotos.map((p) => ({
          ...p,
          name: p.name || p.modelName || "Vehicle",
          nameAr: p.nameAr || p.name || p.modelName || "سيارة",
        }));
        vehiclePhotosCatalogCache = {
          items: normalized,
          expiresAt: Date.now() + 60_000,
        };
        return normalized;
      }
      return [];
    } finally {
      vehiclePhotosCatalogInFlight = null;
    }
  })();

  return vehiclePhotosCatalogInFlight;
}

export async function createVehiclePhotoCatalogItem(
  item: {
    modelName?: string;
    name?: string;
    nameAr?: string;
    category?: string;
    imageUrl: string;
    isActive?: boolean;
  }
): Promise<VehiclePhotoCatalogItem> {
  const resolvedName = item.name || item.modelName || "Vehicle";
  const payload = {
    ...item,
    modelName: resolvedName,
    name: resolvedName,
    nameAr: item.nameAr || item.name || item.modelName || "سيارة",
    category: item.category || "General",
    isActive: item.isActive !== undefined ? item.isActive : true,
  };

  try {
    const apiCreated = await apiRequest<VehiclePhotoCatalogItem>("/vehicle-photos", {
      method: "POST",
      body: payload,
    });

    if (apiCreated && apiCreated.id) {
      const finalItem: VehiclePhotoCatalogItem = {
        ...apiCreated,
        name: apiCreated.name || apiCreated.modelName || resolvedName,
        nameAr: apiCreated.nameAr || resolvedName,
      };

      invalidateVehiclePhotosCatalogCache();
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("revix_photos_updated"));
      }
      return finalItem;
    }
  } catch (error) {
    throw error;
  }

  const fallbackItem: VehiclePhotoCatalogItem = {
    ...payload,
    id: `photo-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_photos_updated"));
  }

  return fallbackItem;
}

export async function updateVehiclePhotoCatalog(id: string, data: { name: string; imageUrl: string; isActive?: boolean }): Promise<VehiclePhotoCatalogItem> {
  const updated = await apiRequest<VehiclePhotoCatalogItem>(`/vehicle-photos/${encodeURIComponent(id)}`, { method: "PUT", body: data });
  invalidateVehiclePhotosCatalogCache();
  return updated;
}

export const createVehiclePhotoCatalog = createVehiclePhotoCatalogItem;
export const deleteVehiclePhotoCatalog = deleteVehiclePhotoCatalogItem;

export async function deleteVehiclePhotoCatalogItem(id: string): Promise<void> {
  try {
    await apiRequest(`/vehicle-photos/${encodeURIComponent(id)}`, { method: "DELETE" });
    invalidateVehiclePhotosCatalogCache();
  } catch (error) {
    throw error;
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("revix_photos_updated"));
  }
}

export async function getVehicleSpecifications(): Promise<VehicleSpecificationDef[]> {
  const apiSpecs = await apiRequest<VehicleSpecificationDef[]>("/specifications");
  if (apiSpecs && Array.isArray(apiSpecs)) {
    return apiSpecs;
  }
  return [];
}

export async function createVehicleSpecification(
  spec: {
    name: string;
    nameAr?: string;
    icon?: string;
    options?: string[];
    sortOrder?: number;
    isActive?: boolean;
  }
): Promise<VehicleSpecificationDef> {
  const payload: Partial<VehicleSpecificationDef> = {
    name: spec.name,
    nameAr: spec.nameAr || spec.name,
    icon: spec.icon || "car",
    options: spec.options || [],
    sortOrder: spec.sortOrder ?? 0,
    isActive: spec.isActive !== undefined ? spec.isActive : true,
  };
  const apiCreated = await apiRequest<VehicleSpecificationDef>("/specifications", {
    method: "POST",
    body: payload,
  });
  if (apiCreated) return apiCreated;

  throw new Error('The server did not confirm saving the specification.');
}

export async function updateVehicleSpecification(
  id: string,
  spec: Partial<VehicleSpecificationDef>
): Promise<VehicleSpecificationDef | null> {
  const apiUpdated = await apiRequest<VehicleSpecificationDef>(
    `/specifications/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: spec,
    }
  );
  return apiUpdated;
}

export async function deleteVehicleSpecification(id: string): Promise<void> {
  await apiRequest(`/specifications/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ==================== COMPANIES & BRANCHES ====================
export async function getAdminCompanies(): Promise<Company[]> {
  const apiCompanies = await apiRequest<Company[]>("/companies");
  if (apiCompanies && Array.isArray(apiCompanies)) {
    companiesCache = apiCompanies;
    return [...apiCompanies];
  }
  return companiesCache || [];
}

export async function getAdminCompanyById(id: string): Promise<Company | null> {
  const companies = await getAdminCompanies();
  return companies.find((c) => c.id === id) || null;
}

export async function createAdminCompany(input: {
  name: string;
  nameAr?: string;
  contactPerson: string;
  email: string;
  password?: string;
  phone: string;
  address?: string;
  country?: string;
  countryCode?: string;
  city?: string;
  airportCode?: string;
  currency?: string;
  branchName?: string;
  branchNameAr?: string;
}): Promise<Company> {
  const apiCreated = await apiRequest<Company>("/companies", {
    method: "POST",
    body: input,
  });

  const companies = await getAdminCompanies();
  const created: Company = apiCreated || {
    id: `comp-${Date.now()}`,
    name: input.name,
    nameAr: input.nameAr || input.name,
    contactPerson: input.contactPerson,
    email: input.email,
    password: input.password || "password123",
    phone: input.phone,
    address: input.address || input.name,
    country: input.country || "Egypt",
    countryCode: input.countryCode,
    city: input.city,
    currency: input.currency,
    isActive: true,
    status: "ACTIVE",
    joinedDate: new Date().toISOString().split("T")[0],
    branches: [],
  };

  const next = [created, ...companies.filter((c) => c.id !== created.id)];
  companiesCache = next;
  setStoredItem(STORAGE_KEYS.COMPANIES, next);
  return created;
}

export async function updateAdminCompany(
  id: string,
  input: Partial<{
    name: string;
    nameAr?: string;
    contactPerson: string;
    email: string;
    phone: string;
    address?: string;
    country?: string;
    countryCode?: string;
    city?: string;
    currency?: string;
  }>
): Promise<Company> {
  const apiUpdated = await apiRequest<Company>(`/companies/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: input,
  });
  const companies = await getAdminCompanies();
  const next = companies.map((c) => (c.id === id ? { ...c, ...input, ...apiUpdated } : c));
  companiesCache = next;
  setStoredItem(STORAGE_KEYS.COMPANIES, next);
  return apiUpdated || next.find((c) => c.id === id)!;
}

export async function updateCompanyPricingModel(
  companyId: string,
  config: import("@storefront/types/admin").CompanyPricingModelConfig
): Promise<Company> {
  const apiUpdated = await apiRequest<Company>(`/companies/${encodeURIComponent(companyId)}/pricing-model`, {
    method: "PUT",
    body: config,
  });
  const companies = await getAdminCompanies();
  const next = companies.map((c) => (c.id === companyId ? { ...c, ...apiUpdated, pricingModelConfig: config } : c));
  companiesCache = next;
  setStoredItem(STORAGE_KEYS.COMPANIES, next);
  return apiUpdated || next.find((c) => c.id === companyId)!;
}

export function getCountryFlag(codeOrName?: string): string {
  if (!codeOrName) return "🌐";
  const trimmed = codeOrName.trim();
  const codeMap: Record<string, string> = {
    egypt: "EG",
    "saudi arabia": "SA",
    "united arab emirates": "AE",
    uae: "AE",
    kuwait: "KW",
    qatar: "QA",
    oman: "OM",
    omon: "OM",
    jordan: "JO",
    morocco: "MA",
    aruba: "AW",
    thailand: "TH",
    tailand: "TH",
    turkey: "TR",
    "united kingdom": "GB",
    uk: "GB",
    "united states": "US",
    usa: "US",
    "مصر": "EG",
    "السعودية": "SA",
    "المملكة العربية السعودية": "SA",
    "الإمارات": "AE",
    "الإمارات العربية المتحدة": "AE",
    "الكويت": "KW",
    "قطر": "QA",
    "عمان": "OM",
    "عُمان": "OM",
    "الأردن": "JO",
    "المغرب": "MA",
    "أروبا": "AW",
    "تايلاند": "TH",
  };
  const code =
    trimmed.length === 2
      ? trimmed.toUpperCase()
      : codeMap[trimmed.toLowerCase()] || "";
  if (!code || code.length !== 2) return "🌐";
  const codePoints = code
    .split("")
    .map((char) => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export function getCountryNameAr(countryNameOrCode?: string, fallbackCode?: string): string {
  const val = countryNameOrCode || fallbackCode;
  if (!val) return "مصر";
  const map: Record<string, string> = {
    EG: "مصر",
    Egypt: "مصر",
    SA: "السعودية",
    "Saudi Arabia": "السعودية",
    AE: "الإمارات",
    "United Arab Emirates": "الإمارات",
    KW: "الكويت",
    Kuwait: "الكويت",
    QA: "قطر",
    Qatar: "قطر",
    OM: "عُمان",
    Oman: "عُمان",
    Omon: "عُمان",
    JO: "الأردن",
    Jordan: "الأردن",
    MA: "المغرب",
    Morocco: "المغرب",
    AW: "أروبا",
    Aruba: "أروبا",
    TH: "تايلاند",
    Thailand: "تايلاند",
    Tailand: "تايلاند",
    TR: "تركيا",
    Turkey: "تركيا",
  };
  return map[val] || map[val.toUpperCase()] || val;
}

export async function deleteAdminCompany(id: string): Promise<void> {
  await apiRequest(`/companies/${encodeURIComponent(id)}`, { method: "DELETE" });
  const companies = await getAdminCompanies();
  const next = companies.filter((c) => c.id !== id);
  companiesCache = next;
  setStoredItem(STORAGE_KEYS.COMPANIES, next);
}

export async function updateCompanyStatus(
  id: string,
  status: "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED"
): Promise<Company> {
  const apiUpdated = await apiRequest<Company>(
    `/companies/${encodeURIComponent(id)}/status`,
    { method: "PATCH", body: { status } }
  );

  const companies = await getAdminCompanies();
  const index = companies.findIndex((c) => c.id === id);
  if (index === -1 && apiUpdated) return apiUpdated;
  if (index === -1) throw new Error("Company not found");

  const updated: Company = apiUpdated || {
    ...companies[index],
    status,
    isActive: status === "ACTIVE",
  };

  companies[index] = updated;
  companiesCache = companies;
  setStoredItem(STORAGE_KEYS.COMPANIES, companies);

  await logActivity(
    "Super Admin",
    `Changed company status to ${status}`,
    `تغيير حالة الشركة إلى ${status}`,
    updated.name,
    "UPDATE"
  );
  return updated;
}

export async function addCompanyBranch(
  companyId: string,
  branch: Omit<Branch, "id" | "companyId">
): Promise<Branch> {
  const apiBranch = await apiRequest<Branch>(
    `/companies/${encodeURIComponent(companyId)}/branches`,
    { method: "POST", body: branch }
  );

  const companies = await getAdminCompanies();
  const index = companies.findIndex((c) => c.id === companyId);
  if (index === -1 && apiBranch) return apiBranch;
  if (index === -1) throw new Error("Company not found");

  const newBranch: Branch = apiBranch || {
    ...branch,
    id: `br-${Date.now()}`,
    companyId,
  };

  companies[index].branches.push(newBranch);
  companiesCache = companies;
  setStoredItem(STORAGE_KEYS.COMPANIES, companies);

  await logActivity(
    "Super Admin",
    "Added new company branch",
    "إضافة فرع جديد للشركة",
    newBranch.name,
    "CREATE"
  );
  return newBranch;
}

export async function toggleBranchStatus(
  companyId: string,
  branchId: string
): Promise<Branch> {
  await apiRequest(
    `/companies/${encodeURIComponent(companyId)}/branches/${encodeURIComponent(branchId)}/toggle`,
    { method: "PATCH" }
  );

  const companies = await getAdminCompanies();
  const company = companies.find((c) => c.id === companyId);
  if (!company) throw new Error("Company not found");

  const branch = company.branches.find((b) => b.id === branchId);
  if (!branch) throw new Error("Branch not found");

  branch.isActive = !branch.isActive;
  companiesCache = companies;
  setStoredItem(STORAGE_KEYS.COMPANIES, companies);

  return branch;
}

// ==================== PARTNERSHIP REQUESTS ====================
export async function getPartnershipRequests(): Promise<PartnershipRequest[]> {
  return apiRequest<PartnershipRequest[]>("/partnership-requests");
}

export async function getPartnershipRequestById(id: string): Promise<PartnershipRequest> {
  return apiRequest<PartnershipRequest>(`/partnership-requests/${encodeURIComponent(id)}`);
}

export async function submitPartnershipRequest(data: Partial<PartnershipRequest>): Promise<PartnershipRequest> {
  return apiRequest<PartnershipRequest>("/partnership-requests", { method: "POST", body: data }, false);
}

export async function sendCompanyActivationEmail(
  companyId: string
): Promise<{ sent: boolean; email: string; companyName: string }> {
  return apiRequest<{ sent: boolean; email: string; companyName: string }>(
    `/companies/${encodeURIComponent(companyId)}/send-activation-email`,
    { method: "POST" }
  );
}

export async function getRentalTerms(params: {
  companyId?: string;
  country?: string;
  branchId?: string;
  q?: string;
}): Promise<RentalTerm[]> {
  const sp = new URLSearchParams();
  if (params.companyId) sp.set("companyId", params.companyId);
  if (params.country) sp.set("country", params.country);
  if (params.branchId) sp.set("branchId", params.branchId);
  if (params.q) sp.set("q", params.q);
  const qs = sp.toString();
  return apiRequest<RentalTerm[]>(`/rental-terms${qs ? `?${qs}` : ""}`);
}

export async function createRentalTerm(data: {
  companyId?: string;
  branchId?: string | null;
  country: string;
  title: string;
  description: string;
  sortOrder?: number;
}): Promise<RentalTerm> {
  return apiRequest<RentalTerm>("/rental-terms", { method: "POST", body: data });
}

export async function updateRentalTerm(
  id: string,
  data: {
    branchId?: string | null;
    country?: string;
    title?: string;
    description?: string;
    sortOrder?: number;
    isActive?: boolean;
  }
): Promise<RentalTerm> {
  return apiRequest<RentalTerm>(`/rental-terms/${encodeURIComponent(id)}`, {
    method: "PUT",
    body: data,
  });
}

export async function deleteRentalTerm(id: string): Promise<{ id: string; deleted: boolean }> {
  return apiRequest<{ id: string; deleted: boolean }>(
    `/rental-terms/${encodeURIComponent(id)}`,
    { method: "DELETE" }
  );
}

export async function bulkImportRentalTerms(data: {
  companyId?: string;
  branchId?: string | null;
  country: string;
  fileBase64: string;
  fileName?: string;
}): Promise<{ importedCount: number; terms: RentalTerm[] }> {
  return apiRequest<{ importedCount: number; terms: RentalTerm[] }>(
    "/rental-terms/bulk-import",
    { method: "POST", body: data }
  );
}

export function getRentalTermsTemplateUrl(): string {
  return `${API_BASE_URL}/rental-terms/template`;
}

export interface ContactInquiryPayload {
  name: string;
  email: string;
  phoneCode?: string;
  phone: string;
  subject: string;
  message: string;
}

export interface ContactInquiryResponse {
  recipient: string;
  submittedAt: string;
  sent: boolean;
}

export async function submitContactInquiry(
  data: ContactInquiryPayload
): Promise<ContactInquiryResponse> {
  return apiRequest<ContactInquiryResponse>(
    "/contact",
    { method: "POST", body: data },
    false
  );
}

export async function approvePartnershipRequest(requestId: string): Promise<PartnershipRequest> {
  return apiRequest<PartnershipRequest>(
    `/partnership-requests/${encodeURIComponent(requestId)}/approve`,
    { method: "POST" }
  );
}

export async function rejectPartnershipRequest(requestId: string, reason: string): Promise<PartnershipRequest> {
  return apiRequest<PartnershipRequest>(
    `/partnership-requests/${encodeURIComponent(requestId)}/reject`,
    { method: "POST", body: { reason } }
  );
}

// ==================== CUSTOMERS ====================
export async function getAdminCustomers(): Promise<Customer[]> {
  const apiCusts = await apiRequest<Customer[]>("/customers");
  if (apiCusts && Array.isArray(apiCusts)) {
    customersCache = apiCusts;
    setStoredItem(STORAGE_KEYS.CUSTOMERS, apiCusts);
    return [...apiCusts];
  }

  if (!customersCache) {
    customersCache = getStoredItem(STORAGE_KEYS.CUSTOMERS, initialCustomers);
  }
  return [...customersCache];
}

export async function getAdminCustomerById(id: string): Promise<Customer | null> {
  const customers = await getAdminCustomers();
  return customers.find((c) => c.id === id) || null;
}

export async function toggleCustomerStatus(id: string): Promise<Customer> {
  const apiToggled = await apiRequest<Customer>(
    `/customers/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );

  const customers = await getAdminCustomers();
  const index = customers.findIndex((c) => c.id === id);
  if (index === -1 && apiToggled) return apiToggled;
  if (index === -1) throw new Error("Customer not found");

  const updated: Customer = apiToggled || {
    ...customers[index],
    status: customers[index].status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
  };

  customers[index] = updated;
  customersCache = customers;
  setStoredItem(STORAGE_KEYS.CUSTOMERS, customers);

  return updated;
}

export async function deleteAdminCustomer(id: string): Promise<void> {
  await apiRequest(`/customers/${encodeURIComponent(id)}`, { method: "DELETE" });
  const customers = await getAdminCustomers();
  const next = customers.filter((c) => c.id !== id);
  customersCache = next;
  setStoredItem(STORAGE_KEYS.CUSTOMERS, next);
}

// ==================== PRICING & MARKUP ====================
export async function getMarkupBands(): Promise<MarkupBand[]> {
  const apiBands = await apiRequest<MarkupBand[]>("/markup-bands");
  if (apiBands && Array.isArray(apiBands)) {
    markupCache = apiBands;
    setStoredItem(STORAGE_KEYS.MARKUP_BANDS, apiBands);
    return [...apiBands];
  }

  if (!markupCache) {
    markupCache = getStoredItem(STORAGE_KEYS.MARKUP_BANDS, initialMarkupBands);
  }
  return [...markupCache];
}

export async function updateMarkupBand(
  bandIndex: number,
  newPercentage: number
): Promise<MarkupBand[]> {
  const bands = await getMarkupBands();
  if (!bands[bandIndex]) throw new Error("Band not found");

  await apiRequest("/markup-bands", {
    method: "PUT",
    body: { bandIndex, markupPercentage: newPercentage },
  });

  bands[bandIndex].markupPercentage = newPercentage;
  markupCache = bands;
  setStoredItem(STORAGE_KEYS.MARKUP_BANDS, bands);

  await logActivity(
    "Super Admin",
    `Adjusted Revix markup for ${bands[bandIndex].label}`,
    `تعديل هامش ربح ريفيكس لشريحة ${bands[bandIndex].labelAr}`,
    `${newPercentage}%`,
    "UPDATE"
  );
  return bands;
}

// ==================== INCLUDED FEATURES ====================
export async function getIncludedFeatures(): Promise<IncludedFeature[]> {
  const apiFeatures = await apiRequest<IncludedFeature[]>("/inclusions");
  if (apiFeatures && Array.isArray(apiFeatures)) {
    includedFeaturesCache = apiFeatures;
    setStoredItem(STORAGE_KEYS.INCLUDED_FEATURES, apiFeatures);
    return [...apiFeatures];
  }

  if (!includedFeaturesCache) {
    includedFeaturesCache = getStoredItem(
      STORAGE_KEYS.INCLUDED_FEATURES,
      initialIncludedFeatures
    );
  }
  return [...includedFeaturesCache];
}

export async function createIncludedFeature(
  feature: Omit<IncludedFeature, "id">
): Promise<IncludedFeature> {
  const apiCreated = await apiRequest<IncludedFeature>("/inclusions", {
    method: "POST",
    body: feature,
  });

  const features = await getIncludedFeatures();
  const newFeature: IncludedFeature = apiCreated || {
    ...feature,
    id: `inc-${Date.now()}`,
  };

  features.push(newFeature);
  includedFeaturesCache = features;
  setStoredItem(STORAGE_KEYS.INCLUDED_FEATURES, features);

  await logActivity(
    "Super Admin",
    "Added included rental feature",
    "إضافة ميزة مشمولة في السعر",
    newFeature.name,
    "CREATE"
  );
  return newFeature;
}

export async function toggleIncludedFeature(id: string): Promise<IncludedFeature> {
  const apiToggled = await apiRequest<IncludedFeature>(
    `/inclusions/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );

  const features = await getIncludedFeatures();
  const index = features.findIndex((f) => f.id === id);
  if (index === -1 && apiToggled) return apiToggled;
  if (index === -1) throw new Error("Feature not found");

  features[index].isActive = apiToggled ? apiToggled.isActive : !features[index].isActive;
  includedFeaturesCache = features;
  setStoredItem(STORAGE_KEYS.INCLUDED_FEATURES, features);

  return features[index];
}

export async function deleteIncludedFeature(id: string): Promise<void> {
  await apiRequest(`/inclusions/${encodeURIComponent(id)}`, { method: "DELETE" });
  includedFeaturesCache = null;
  const features = await getIncludedFeatures();
  const next = features.filter((f) => f.id !== id);
  includedFeaturesCache = next;
  setStoredItem(STORAGE_KEYS.INCLUDED_FEATURES, next);
}

// ==================== PROMOTIONAL INCLUSIONS ====================
export async function getPromotionalInclusions(): Promise<PromotionalInclusion[]> {
  const apiPromos = await apiRequest<PromotionalInclusion[]>("/promotional-inclusions");
  if (apiPromos && Array.isArray(apiPromos)) {
    setStoredItem("revix_admin_promotional_inclusions_clean_v3", apiPromos);
    return apiPromos;
  }
  return getStoredItem<PromotionalInclusion[]>("revix_admin_promotional_inclusions_clean_v3", []);
}

export async function createPromotionalInclusion(
  promo: Omit<PromotionalInclusion, "id">
): Promise<PromotionalInclusion> {
  const apiCreated = await apiRequest<PromotionalInclusion>("/promotional-inclusions", {
    method: "POST",
    body: promo,
  });
  if (apiCreated) {
    const list = await getPromotionalInclusions();
    setStoredItem("revix_admin_promotional_inclusions_clean_v3", [apiCreated, ...list]);
    return apiCreated;
  }
  const list = await getPromotionalInclusions();
  const created: PromotionalInclusion = {
    ...promo,
    id: `promo-inc-${Date.now()}`,
  };
  setStoredItem("revix_admin_promotional_inclusions_clean_v3", [created, ...list]);
  return created;
}

export async function deletePromotionalInclusion(id: string): Promise<void> {
  await apiRequest(`/promotional-inclusions/${encodeURIComponent(id)}`, { method: "DELETE" });
  const list = await getPromotionalInclusions();
  setStoredItem(
    "revix_admin_promotional_inclusions_clean_v3",
    list.filter((p) => p.id !== id)
  );
}

// ==================== PAID BOOKING OPTIONS ====================
export async function getPaidBookingOptions(): Promise<PaidBookingOption[]> {
  const apiOptions = await apiRequest<PaidBookingOption[]>("/booking-options");
  if (apiOptions && Array.isArray(apiOptions)) {
    paidOptionsCache = apiOptions;
    setStoredItem(STORAGE_KEYS.PAID_OPTIONS, apiOptions);
    return [...apiOptions];
  }

  if (!paidOptionsCache) {
    paidOptionsCache = getStoredItem(
      STORAGE_KEYS.PAID_OPTIONS,
      initialPaidBookingOptions
    );
  }
  return [...paidOptionsCache];
}

export async function createPaidBookingOption(
  option: Omit<PaidBookingOption, "id">
): Promise<PaidBookingOption> {
  const apiCreated = await apiRequest<PaidBookingOption>("/booking-options", {
    method: "POST",
    body: option,
  });

  const options = await getPaidBookingOptions();
  const newOption: PaidBookingOption = apiCreated || {
    ...option,
    id: `opt-${Date.now()}`,
  };

  options.push(newOption);
  paidOptionsCache = options;
  setStoredItem(STORAGE_KEYS.PAID_OPTIONS, options);

  await logActivity(
    "Super Admin",
    "Created paid booking extra",
    "إضافة خيار أو ملحق مدفوع للحجز",
    newOption.name,
    "CREATE"
  );
  return newOption;
}

export async function togglePaidBookingOption(id: string): Promise<PaidBookingOption> {
  const apiToggled = await apiRequest<PaidBookingOption>(
    `/booking-options/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );

  const options = await getPaidBookingOptions();
  const index = options.findIndex((o) => o.id === id);
  if (index === -1 && apiToggled) return apiToggled;
  if (index === -1) throw new Error("Option not found");

  options[index].isActive = apiToggled ? apiToggled.isActive : !options[index].isActive;
  paidOptionsCache = options;
  setStoredItem(STORAGE_KEYS.PAID_OPTIONS, options);

  return options[index];
}

export async function updatePaidBookingOption(
  id: string,
  option: Partial<PaidBookingOption>
): Promise<PaidBookingOption> {
  const apiUpdated = await apiRequest<PaidBookingOption>(
    `/booking-options/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: option,
    }
  );

  const options = await getPaidBookingOptions();
  const index = options.findIndex((o) => o.id === id);
  if (index !== -1) {
    options[index] = apiUpdated || { ...options[index], ...option };
    paidOptionsCache = options;
  }
  return apiUpdated || options[index];
}

export async function deletePaidBookingOption(id: string): Promise<void> {
  await apiRequest(`/booking-options/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const options = await getPaidBookingOptions();
  paidOptionsCache = options.filter((o) => o.id !== id);
}

export async function saveCompanyOptionPricings(
  companyId: string,
  branchId: string | undefined,
  pricings: Array<{
    optionId: string;
    price: number;
    profitMargin: number;
    currency: string;
    isActive: boolean;
  }>
): Promise<{ success: boolean; count: number } | null> {
  const result = await apiRequest<{ success: boolean; count: number }>(
    "/booking-options/company-pricing",
    {
      method: "POST",
      body: { companyId, branchId, pricings },
    }
  );

  const options = await getPaidBookingOptions();
  const isCompanyWide = !branchId || branchId === "ALL";
  for (const item of pricings) {
    const opt = options.find((o) => o.id === item.optionId);
    if (!opt) continue;
    const existing = (opt.companyPricings || []).filter(
      (cp) => !(cp.companyId === companyId && (isCompanyWide ? (!cp.branchId || cp.branchId === "ALL") : cp.branchId === branchId))
    );
    existing.push({
      companyId,
      ...(isCompanyWide ? { branchId: "ALL" } : { branchId }),
      price: Number(item.price) || 0,
      profitMargin: Number(item.profitMargin) || 0,
      currency: item.currency || "USD",
      isActive: item.isActive,
    });
    opt.companyPricings = existing;
    const currentCompanies = new Set(opt.applicableCompanyIds || []);
    if (item.isActive) {
      currentCompanies.add(companyId);
    }
    opt.applicableCompanyIds = Array.from(currentCompanies);
  }
  paidOptionsCache = options;
  setStoredItem(STORAGE_KEYS.PAID_OPTIONS, options);

  return result || { success: true, count: pricings.length };
}

// ==================== VEHICLE PROFIT MARGINS ====================
export interface VehicleProfitRecord {
  id: string;
  name: string;
  category: string;
  country: string;
  supplier: string;
  supplierStatus: "active" | "inactive";
  branch: string;
  currency: string;
  basePrice: number;
  imageUrl?: string;
  profit12: number;
  profit37: number;
  profit830: number;
  profitWeekend: number;
  isSaved?: boolean;
}

export interface VehicleProfitResponse {
  vehicles: VehicleProfitRecord[];
  stats: {
    totalVehicles: number;
    avgMargin: number;
    savedVehiclesCount: number;
    activeBranchesCount: number;
  };
  filterOptions: {
    countries: string[];
    suppliers: string[];
    branches: string[];
    categories: string[];
  };
}

export async function getVehicleProfitMargins(): Promise<VehicleProfitResponse | null> {
  const apiRes = await apiRequest<VehicleProfitResponse>("/pricing/profit-margins");
  if (apiRes && apiRes.vehicles && apiRes.vehicles.length > 0) {
    return apiRes;
  }
  const vehicles = await getAdminVehicles();
  if (vehicles && vehicles.length > 0) {
    const records = vehicles.map((v) => {
      const p = (v as any).profitOverride;
      return {
        id: v.id,
        name: v.displayName,
        category: v.category,
        country: (v as any).country || "Egypt",
        supplier: v.owningCompanyName || "Revix Fleet (Platform)",
        supplierStatus: "active" as const,
        branch: v.branchName || "Cairo International Airport Hub (CAI)",
        currency: (v as any).currency || "EGP",
        basePrice: v.basePriceTiers?.[0]?.dailyRate || 45,
        profit12: p?.profit1to2Days ?? 0,
        profit37: p?.profit3to7Days ?? 0,
        profit830: p?.profit8to30Days ?? 0,
        profitWeekend: p?.weekendProfit ?? 0,
        isSaved: Boolean(
          p &&
            (p.profit1to2Days !== undefined ||
              p.profit3to7Days !== undefined ||
              p.profit8to30Days !== undefined ||
              p.weekendProfit !== undefined)
        ),
      };
    });
    return {
      vehicles: records,
      stats: {
        totalVehicles: records.length,
        avgMargin:
          records.length > 0
            ? Number((records.reduce((acc, r) => acc + (r.profit37 || 0), 0) / records.length).toFixed(1))
            : 0,
        savedVehiclesCount: records.filter((r) => r.isSaved).length,
        activeBranchesCount: new Set(records.map((r) => r.branch)).size,
      },
      filterOptions: {
        countries: Array.from(new Set(records.map((r) => r.country).filter(Boolean))),
        suppliers: Array.from(new Set(records.map((r) => r.supplier).filter(Boolean))),
        branches: Array.from(new Set(records.map((r) => r.branch).filter(Boolean))),
        categories: Array.from(new Set(records.map((r) => r.category).filter(Boolean))),
      },
    };
  }
  return apiRes;
}

export async function updateVehicleProfitMargin(
  id: string,
  data: {
    profit12?: number;
    profit37?: number;
    profit830?: number;
    profitWeekend?: number;
  }
): Promise<{ id: string; profitOverride: any; isSaved: boolean } | null> {
  return apiRequest<{ id: string; profitOverride: any; isSaved: boolean }>(
    `/pricing/profit-margins/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: data,
    }
  );
}

export async function applyBulkProfitMargins(data: {
  vehicleIds?: string[];
  profit12?: number;
  profit37?: number;
  profit830?: number;
  profitWeekend?: number;
}): Promise<{ updatedCount: number; success: boolean } | null> {
  return apiRequest<{ updatedCount: number; success: boolean }>(
    "/pricing/profit-margins/bulk",
    {
      method: "POST",
      body: data,
    }
  );
}

export interface ProfitDefaultsResponse {
  defaultCarProfit: number;
}

export async function getProfitDefaults(): Promise<ProfitDefaultsResponse> {
  const apiRes = await apiRequest<ProfitDefaultsResponse>("/pricing/default-margins");
  if (apiRes) return apiRes;
  return {
    defaultCarProfit: 8,
  };
}

export async function updateProfitDefaults(data: {
  defaultCarProfit?: number;
  applyToExistingVehicles?: boolean;
}): Promise<ProfitDefaultsResponse | null> {
  return apiRequest<ProfitDefaultsResponse>("/pricing/default-margins", {
    method: "PUT",
    body: data,
  });
}

// ==================== PROMOTIONS ====================
export async function getAdminPromotions(): Promise<Promotion[]> {
  const apiPromos = await apiRequest<Promotion[]>("/promotions");
  if (apiPromos && Array.isArray(apiPromos)) {
    promotionsCache = apiPromos;
    setStoredItem(STORAGE_KEYS.PROMOTIONS, apiPromos);
    return [...apiPromos];
  }

  if (!promotionsCache) {
    promotionsCache = getStoredItem(STORAGE_KEYS.PROMOTIONS, initialPromotions);
  }
  return [...promotionsCache];
}

export async function createPromotion(
  promo: {
    name: string;
    description?: string;
    isActive?: boolean;
    assignedVehicleIds?: string[];
  }
): Promise<Promotion> {
  const apiCreated = await apiRequest<Promotion>("/promotions", {
    method: "POST",
    body: promo,
  });

  const promotions = await getAdminPromotions();
  const newPromo: Promotion = apiCreated || {
    ...promo,
    id: `promo-${Date.now()}`,
    name: promo.name,
    description: promo.description || "",
    isActive: promo.isActive !== false,
    assignedVehicleIds: promo.assignedVehicleIds || [],
  };

  promotions.unshift(newPromo);
  promotionsCache = promotions;
  setStoredItem(STORAGE_KEYS.PROMOTIONS, promotions);

  await logActivity(
    "Super Admin",
    "Created promo badge",
    "إنشاء برومو ترويجي جديد",
    newPromo.name,
    "CREATE"
  );
  return newPromo;
}

export async function togglePromotionStatus(id: string): Promise<Promotion> {
  const apiToggled = await apiRequest<Promotion>(
    `/promotions/${encodeURIComponent(id)}/toggle`,
    { method: "PATCH" }
  );

  const promotions = await getAdminPromotions();
  const index = promotions.findIndex((p) => p.id === id);
  if (index === -1 && apiToggled) return apiToggled;
  if (index === -1) throw new Error("Promo not found");

  const current = promotions[index];
  current.isActive = apiToggled ? apiToggled.isActive : !current.isActive;
  current.status = current.isActive ? "ACTIVE" : "INACTIVE";

  promotionsCache = promotions;
  setStoredItem(STORAGE_KEYS.PROMOTIONS, promotions);

  return current;
}

export async function updateAdminPromotion(
  id: string,
  promo: Partial<Promotion>
): Promise<Promotion> {
  const apiUpdated = await apiRequest<Promotion>(
    `/promotions/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      body: promo,
    }
  );
  const promotions = await getAdminPromotions();
  const index = promotions.findIndex((p) => p.id === id);
  if (index !== -1) {
    promotions[index] = apiUpdated || { ...promotions[index], ...promo };
    promotionsCache = promotions;
  }
  return apiUpdated || promotions[index];
}

export async function deleteAdminPromotion(id: string): Promise<void> {
  await apiRequest(`/promotions/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const promotions = await getAdminPromotions();
  promotionsCache = promotions.filter((p) => p.id !== id);
}

export async function assignAdminPromotionVehicles(
  id: string,
  vehicleIds: string[]
): Promise<Promotion> {
  const apiUpdated = await apiRequest<Promotion>(
    `/promotions/${encodeURIComponent(id)}/vehicles`,
    {
      method: "PUT",
      body: { vehicleIds },
    }
  );
  const promotions = await getAdminPromotions();
  const index = promotions.findIndex((p) => p.id === id);
  if (index !== -1) {
    promotions[index] = apiUpdated || { ...promotions[index], assignedVehicleIds: vehicleIds };
    promotionsCache = promotions;
  }
  return apiUpdated || promotions[index];
}

// ==================== BLOG POSTS ====================
export function getAdminBlogPosts(): Promise<BlogPost[]> {
  return apiRequest<BlogPost[]>("/admin/blog/posts");
}

export function getBlogPostById(id: string): Promise<BlogPost> {
  return apiRequest<BlogPost>(`/admin/blog/posts/${encodeURIComponent(id)}`);
}

export type BlogInput = Omit<BlogPost, "id" | "isPublished" | "publishedAt" | "updatedAt" | "viewsCount">;

export async function getAdminBlogCategories(): Promise<string[]> {
  const categories = await apiRequest<{ name: string }[]>("/admin/blog/categories");
  return categories.map(({ name }) => name);
}

export function createBlogCategory(name: string) {
  return apiRequest<{ name: string }>("/admin/blog/categories", { method: "POST", body: { name } });
}

export function deleteBlogCategory(name: string) {
  return apiRequest<{ name: string }>("/admin/blog/categories", { method: "DELETE", body: { name } });
}

export function createBlogPost(post: BlogInput): Promise<BlogPost> {
  return apiRequest<BlogPost>("/admin/blog/posts", { method: "POST", body: post });
}

export function updateBlogPost(id: string, post: BlogInput): Promise<BlogPost> {
  return apiRequest<BlogPost>(`/admin/blog/posts/${encodeURIComponent(id)}`, { method: "PUT", body: post });
}

export async function deleteBlogPost(id: string): Promise<void> {
  await apiRequest(`/admin/blog/posts/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// ==================== AWARDS & RECOGNITION ====================
export async function getAdminAwards(): Promise<AwardItem[]> {
  if (!awardsCache) {
    awardsCache = getStoredItem(STORAGE_KEYS.AWARDS, initialAwards);
  }
  return [...awardsCache].sort((a, b) => a.sortOrder - b.sortOrder);
}

export async function createAward(award: Omit<AwardItem, "id">): Promise<AwardItem> {
  const awards = await getAdminAwards();
  const newAward: AwardItem = {
    ...award,
    id: `award-${Date.now()}`,
  };

  awards.push(newAward);
  awardsCache = awards;
  setStoredItem(STORAGE_KEYS.AWARDS, awards);

  await logActivity(
    "Super Admin",
    "Added new award or recognition",
    "إضافة جائزة واعتماد جديد للمنصة",
    newAward.titleEn,
    "CREATE"
  );
  return newAward;
}

export async function toggleAwardVisibility(id: string): Promise<AwardItem> {
  const awards = await getAdminAwards();
  const index = awards.findIndex((a) => a.id === id);
  if (index === -1) throw new Error("Award not found");

  awards[index].isVisible = !awards[index].isVisible;
  awardsCache = awards;
  setStoredItem(STORAGE_KEYS.AWARDS, awards);

  return awards[index];
}

export async function deleteAward(id: string): Promise<void> {
  let awards = await getAdminAwards();
  awards = awards.filter((a) => a.id !== id);
  awardsCache = awards;
  setStoredItem(STORAGE_KEYS.AWARDS, awards);

  await logActivity("Super Admin", "Removed award", "حذف جائزة من العرض", id, "UPDATE");
}

// ==================== WEBSITE SETTINGS ====================
export async function getWebsiteSettings(): Promise<WebsiteGeneralSettings> {
  try {
    const live = await apiRequest<WebsiteGeneralSettings>("/settings/website");
    if (live) {
      settingsCache = live;
      setStoredItem(STORAGE_KEYS.SETTINGS, live);
      return { ...live };
    }
  } catch {
    // fallback to storage/mock
  }

  if (!settingsCache) {
    settingsCache = getStoredItem(STORAGE_KEYS.SETTINGS, initialWebsiteSettings);
  }
  return { ...settingsCache };
}

export async function updateWebsiteSettings(
  settings: Partial<WebsiteGeneralSettings>
): Promise<WebsiteGeneralSettings> {
  const updated = await apiRequest<WebsiteGeneralSettings>("/settings/website", {
    method: "PUT",
    body: settings,
  });

  settingsCache = updated;
  setStoredItem(STORAGE_KEYS.SETTINGS, updated);
  setLiveContactConfig(updated);

  await logActivity(
    "Super Admin",
    "Updated general website settings",
    "تحديث الإعدادات العامة للموقع",
    "General Settings",
    "UPDATE"
  );
  return updated;
}

// ==================== NOTIFICATIONS & ACTIVITY ====================
export async function getAdminNotifications(): Promise<AdminNotification[]> {
  const rows = await apiRequest<Array<{
    id: string; titleEn: string; titleAr: string; messageEn: string; messageAr: string;
    createdAt: string; isRead: boolean; type: AdminNotification["type"]; link: string | null;
  }>>("/notifications");
  return rows.map((row) => ({
    id: row.id, title: row.titleEn, titleAr: row.titleAr, description: row.messageEn,
    descriptionAr: row.messageAr, timestamp: row.createdAt, isRead: row.isRead,
    type: row.type, ...(row.link ? { link: row.link } : {}),
  }));
}

export async function markNotificationAsRead(id: string): Promise<void> {
  await apiRequest(`/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await apiRequest("/notifications/mark-all-read", { method: "POST" });
}

export async function getActivityLog(): Promise<ActivityLogItem[]> {
  return getStoredItem(STORAGE_KEYS.ACTIVITY_LOG, initialActivityLog);
}

async function logActivity(
  actorName: string,
  action: string,
  actionAr: string,
  target: string,
  type: ActivityLogItem["type"]
) {
  const log = await getActivityLog();
  const newEntry: ActivityLogItem = {
    id: `act-${Date.now()}`,
    actorName,
    action,
    actionAr,
    target,
    timestamp: "Just now",
    type,
  };
  const updated = [newEntry, ...log.slice(0, 24)];
  setStoredItem(STORAGE_KEYS.ACTIVITY_LOG, updated);
}
