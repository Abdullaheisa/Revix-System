"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { useRouter, Link } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { useLocale } from "next-intl";
import { ResponsiveContainer } from "@storefront/components/shared/ResponsiveContainer";
import { Alert } from "@storefront/components/ui/Alert";
import { Button } from "@storefront/components/ui/Button";
import { signOutSession } from "@storefront/lib/api/session";
import { ALL_WORLD_COUNTRIES } from "@storefront/lib/constants/countries";
import {
  BookingProgressIndicator,
  BookingSummarySidebar,
  SelectedVehicleOfferCard,
  BookingSummarySkeleton,
  BookingChecklist,
  BookingSessionExpiredModal,
} from "../../_components";
import {
  useCreateBookingMutation,
  useGetVehicleByIdQuery,
} from "@storefront/lib/redux/services/bookingApi";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { useAppDispatch, useAppSelector } from "@storefront/lib/redux/hooks";
import { setCredentials, logout } from "@storefront/lib/redux/slices/authSlice";
import {
  DriverDetailsForm,
  type DriverDetailsData,
} from "./_components";

function formatDisplayDate(dateStr: string, timeStr = "10:00"): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return `${dateStr} · ${timeStr}`;
    const day = d.getDate().toString().padStart(2, "0");
    const month = d.toLocaleString("en-US", { month: "short" });
    const year = d.getFullYear();
    return `${day} ${month} ${year} · ${timeStr}`;
  } catch {
    return `${dateStr} · ${timeStr}`;
  }
}

export default function BookingReviewAndFormPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const locale = useLocale();
  const isRtl = locale === "ar";
  const { selectedCurrency, convertPrice } = useCurrency();
  const dispatch = useAppDispatch();

  const authState = useAppSelector((state) => state.auth);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const isBusinessAccount = Boolean(authState.isAuthenticated && authState.user && authState.user.role !== "CUSTOMER");
  const isCustomerLoggedIn = Boolean(
    authState.isAuthenticated && authState.user?.role === "CUSTOMER" &&
      authState.accessToken &&
      !authState.accessToken.startsWith("mock-token-") &&
      authState.user
  );

  const [hasBookedBefore, setHasBookedBefore] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<{
    reference: string;
    confirmed: boolean;
    currency: string;
    total: number;
  } | null>(null);
  const bookingPath = completedBooking
    ? withSitePrefix(`/manage-booking/${encodeURIComponent(completedBooking.reference)}`, pathname)
    : null;

  useEffect(() => {
    if (!bookingPath) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
    const redirect = window.setTimeout(() => router.replace(bookingPath), 900);
    return () => window.clearTimeout(redirect);
  }, [bookingPath, router]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const booked =
        localStorage.getItem("revix_has_booked_before") === "true" ||
        localStorage.getItem("revix_customer_has_booked") === "true" ||
        Boolean(localStorage.getItem("revix_access_token"));
      setHasBookedBefore(booked);
    }
  }, []);

  const vehicleId = searchParams.get("vehicleId") || "";
  const { currentData: liveVehicle, isFetching, isError, refetch } = useGetVehicleByIdQuery({
    id: vehicleId, pickupDate: searchParams.get("pickupDate") || undefined,
    dropoffDate: searchParams.get("dropoffDate") || undefined,
    pickupTime: searchParams.get("pickupTime") || "10:00", dropoffTime: searchParams.get("dropoffTime") || "10:00",
    driverAge: searchParams.get("driverAge") || "30",
    dropoffLocation: searchParams.get("dropoff") || searchParams.get("pickup") || undefined,
  }, {
    skip: !vehicleId || Boolean(completedBooking),
    refetchOnMountOrArgChange: true,
  });
  const isVehicleReady = Boolean(liveVehicle) && !isFetching && !isError;

  const pickupLocation =
    searchParams.get("pickup") || liveVehicle?.address || "";
  const dropoffLocation =
    searchParams.get("dropoff") || pickupLocation;
  const address =
    searchParams.get("address") || liveVehicle?.address || pickupLocation;
  const pickupDate = searchParams.get("pickupDate") || "";
  const dropoffDate = searchParams.get("dropoffDate") || "";
  const pickupTime = searchParams.get("pickupTime") || searchParams.get("time") || "10:00";
  const dropoffTime = searchParams.get("dropoffTime") || pickupTime;
  const days = liveVehicle?.durationDays ?? (parseInt(searchParams.get("days") || "1", 10) || 1);
  const driverAge = searchParams.get("driverAge") || "30";
  const countryOfResidence = searchParams.get("country") || "Egypt";
  const owningCompanyId = searchParams.get("owningCompanyId") || "";
  const owningCompanyName = searchParams.get("owningCompanyName") || "";
  const rawCurrency = liveVehicle?.currency || searchParams.get("originalCurrency") || searchParams.get("currency") || "USD";
  const carTitle = liveVehicle?.displayName || liveVehicle?.title || "";
  const carCategory = liveVehicle?.category || "";
  const dailyRate = liveVehicle?.dailyRate ?? (parseFloat(searchParams.get("originalDailyRate") || searchParams.get("dailyRate") || "0") || 0);
  const protection = searchParams.get("protection") || "included";

  const imageSrc =
    liveVehicle?.imageUrl ||
    liveVehicle?.imageSrc ||
    "";

  const vehicleSubtotal = liveVehicle?.totalPrice ?? (dailyRate * days);

  const convertedDailyRate = convertPrice(dailyRate, rawCurrency);
  const convertedVehicleSubtotal = convertPrice(vehicleSubtotal, rawCurrency);

  let extrasObj: Record<string, number> = {};
  try {
    const rawExtras = searchParams.get("extras");
    if (rawExtras) extrasObj = JSON.parse(rawExtras);
  } catch {
    extrasObj = {};
  }

  const availableExtras = useMemo(
    () => (Array.isArray(liveVehicle?.availableExtras) ? liveVehicle.availableExtras : []),
    [liveVehicle?.availableExtras]
  );

  const activeExtras = Object.entries(extrasObj)
    .filter(([, qty]) => qty > 0)
    .map(([id, qty]) => {
      const def = availableExtras.find((e: any) => e.id === id);
      const unit = def
        ? def.pricingBasis === "PER_BOOKING"
          ? Number(def.price)
          : Number((Number(def.price) * days).toFixed(2))
        : 0;
      const convertedUnit = convertPrice(unit, rawCurrency);
      return {
        id,
        name: `${def?.name || id} · quantity ${qty}`,
        quantity: qty,
        totalPrice: convertedUnit * qty,
      };
    });

  const loggedInInitialDriverValues: Partial<DriverDetailsData> | undefined = useMemo(() => {
    if (!isCustomerLoggedIn || !authState.user) return { country: countryOfResidence };

    const fullNameTrimmed = (authState.user.fullName || "").trim();
    const parts = fullNameTrimmed.split(/\s+/u);
    const firstName = parts[0] || "Customer";
    const lastName = parts.slice(1).join(" ") || "";

    const rawPhone = (authState.user.phone || "").trim();
    let detectedPhoneCode = "+20";
    let detectedPhoneNumber = rawPhone;

    if (rawPhone.startsWith("+")) {
      const sorted = [...ALL_WORLD_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length);
      const match = sorted.find((c) => rawPhone.startsWith(c.dialCode));
      if (match) {
        detectedPhoneCode = match.dialCode;
        detectedPhoneNumber = rawPhone.slice(match.dialCode.length).trim();
      }
    }

    const rawCountry = (authState.user.country || countryOfResidence || "Egypt").trim();
    const matchedCountry = ALL_WORLD_COUNTRIES.find(
      (c) =>
        c.name.toLowerCase() === rawCountry.toLowerCase() ||
        c.code.toLowerCase() === rawCountry.toLowerCase() ||
        c.nameAr === rawCountry
    );
    const countryName = matchedCountry ? matchedCountry.name : rawCountry;

    return {
      title: ((authState.user as any)?.title as any) || "Mr",
      firstName,
      lastName,
      email: authState.user.email || "",
      phoneCode: detectedPhoneCode,
      phoneNumber: detectedPhoneNumber,
      country: countryName,
    };
  }, [isCustomerLoggedIn, authState.user, countryOfResidence]);

  const [bookingAlert, setBookingAlert] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const [createBooking, { isLoading: isBookingSubmitting }] =
    useCreateBookingMutation();
  const attempt = useRef({ fingerprint: '', key: '' });

  const handleFormSubmit = async (data: DriverDetailsData) => {
    if (!isVehicleReady || isBusinessAccount || isSigningOut || isBookingSubmitting || completedBooking) return;
    setBookingAlert(null);
    const fingerprint = JSON.stringify({ vehicleId, pickupLocation, dropoffLocation, pickupDate, pickupTime, dropoffDate, dropoffTime, extrasObj, driverAge, email: data.email });
    if (attempt.current.fingerprint !== fingerprint) attempt.current = { fingerprint, key: crypto.randomUUID() };
    const rawExtrasTotal = Object.entries(extrasObj)
      .filter(([, qty]) => qty > 0)
      .reduce((sum, [id, qty]) => {
        const def = availableExtras.find((e: any) => e.id === id);
        if (!def) return sum;
        const unit =
          def.pricingBasis === "PER_BOOKING" || def.pricingType === "per_booking"
            ? Number(def.price)
            : Number((Number(def.price) * days).toFixed(2));
        return sum + unit * qty;
      }, 0);
    const expectedTotal = Number((vehicleSubtotal + rawExtrasTotal).toFixed(2));
    try {
      const res = await createBooking({
        vehicleId,
        idempotencyKey: attempt.current.key,
        pickupLocation,
        dropoffLocation,
        address,
        pickupDate,
        pickupTime,
        dropoffDate,
        dropoffTime,
        driverAge,
        countryOfResidence,
        protectionTier: protection,
        extras: extrasObj,
        currency: rawCurrency,
        expectedTotal,
        driver: data,
      }).unwrap();

      const reference = res.bookingReference;
      if (!reference) throw new Error("Missing booking reference");
      setCompletedBooking({
        reference,
        confirmed: res.status === "Confirmed",
        currency: res.financialBreakdown?.currency || selectedCurrency,
        total: res.financialBreakdown?.grandTotal ?? res.totalAmount,
      });

      const email = data.email.trim().toLowerCase();
      if (res.auth?.accessToken && res.auth.user) {
        const credentials = { user: res.auth.user, accessToken: res.auth.accessToken };
        dispatch(setCredentials(credentials));
        window.dispatchEvent(new CustomEvent("revix_auth_updated", { detail: credentials }));
      } else if (!isCustomerLoggedIn) {
        try {
          sessionStorage.setItem(`revix_booking_email:${reference}`, email);
        } catch {
          // The booking is saved even if guest storage is unavailable.
        }
      }
      try {
        localStorage.setItem("revix_has_booked_before", "true");
        localStorage.setItem("revix_customer_has_booked", "true");
        localStorage.setItem("revix_previous_email", email);
      } catch {
        // Ignore storage quota or permission errors.
      }
    } catch (err) {
      const { status, data } = (err ?? {}) as {
        status?: number | string;
        data?: { error?: { code?: string; message?: unknown }; code?: string; message?: unknown };
      };
      const code = data?.error?.code || data?.code;
      const message = data?.error?.message || data?.message;
      if (status === 409 || code === "SUPPLIER_REJECTED") attempt.current = { fingerprint: "", key: "" };

      const incorrectPassword = code === "ACCOUNT_CREDENTIALS_INVALID";
      const englishMessage = typeof message === "string" && !/\p{Script=Arabic}/u.test(message) ? message : "";
      setBookingAlert({
        title: incorrectPassword ? "Account Exists — Incorrect Password" : "Booking Submission Error",
        message: englishMessage || (incorrectPassword
          ? "An account with this email already exists. Enter your current password to complete the booking."
          : "Unable to complete booking. Please verify your details and try again."),
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  if (completedBooking && bookingPath) {
    const { confirmed, reference, currency, total } = completedBooking;
    const title = confirmed
      ? (isRtl ? "تم تأكيد الحجز بنجاح!" : "Booking Confirmed Successfully!")
      : (isRtl ? "طلب الحجز قيد التأكيد" : "Awaiting booking confirmation");
    const message = confirmed
      ? (isRtl ? `رقم المرجع #${reference} — الإجمالي ${currency} ${total}. جاري نقلك لصفحة حجزك...`
        : `Reference #${reference} — Total ${currency} ${total}. Redirecting to your booking...`)
      : (isRtl ? `استلمنا طلبك برقم #${reference}، وجارٍ التأكد من تأكيد المورد. جاري نقلك لصفحة حجزك...`
        : `Your request #${reference} is saved and awaiting supplier confirmation. Redirecting to your booking...`);

    return (
      <div className="min-h-screen bg-[#F9FAFB] pb-20" dir={isRtl ? "rtl" : "ltr"}>
        <BookingProgressIndicator currentStep={4} />
        <ResponsiveContainer size="wide" className="mt-6">
          <Alert variant={confirmed ? "success" : "info"} title={title} message={message} action={
            <Link href={bookingPath} replace className="inline-flex items-center gap-1.5 rounded-lg bg-[#14532D] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#0f3d20] whitespace-nowrap">
              {isRtl ? "عرض تفاصيل الحجز" : "View Booking"}
              <span className={isRtl ? "rotate-180" : ""}>→</span>
            </Link>
          } />
        </ResponsiveContainer>
      </div>
    );
  }

  const pickupDateFormatted = formatDisplayDate(pickupDate, pickupTime);
  const returnDateFormatted = formatDisplayDate(dropoffDate, dropoffTime);

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-20" dir={isRtl ? "rtl" : "ltr"}>
      {/* 1. Booking progress bar */}
      <BookingProgressIndicator currentStep={3} vehicleId={vehicleId} searchQuery={searchParams.toString()} />

      <ResponsiveContainer size="wide" className="mt-6 flex flex-col gap-4">
        {/* System Alert Response */}
        {bookingAlert && (
          <div dir="ltr" lang="en" className="animate-in fade-in slide-in-from-top-3 duration-300">
            <Alert
              variant="error"
              title={bookingAlert.title}
              message={bookingAlert.message}
              onClose={() => setBookingAlert(null)}
            />
          </div>
        )}

        {/* 2. Page Title Header */}
        <div>
          <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-slate-900">
            {isRtl ? "بيانات السائق وتأكيد الحجز" : "Your details"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isRtl
              ? "أدخل بيانات السائق الرئيسي كما تظهر في رخصة القيادة لتأكيد الحجز"
              : "Enter the main driver's details as shown on official license to confirm booking"}
          </p>
        </div>

        {/* 3. Two-Column Grid: Main Details (Left) + Summary Sidebar (Right) */}
        <div className="mt-2 grid grid-cols-1 gap-6 lg:grid-cols-[1fr_330px] xl:grid-cols-[1fr_350px]">
          {/* Main Left Content */}
          <main className="flex flex-col gap-6">
            {/* Your Selection Card */}
            <SelectedVehicleOfferCard
              vehicle={liveVehicle}
              isLoading={isFetching}
              isError={isError || !vehicleId}
              onRetry={vehicleId ? () => { void refetch(); } : undefined}
              locationName={pickupLocation}
              selectedExtra={
                activeExtras.length > 0
                  ? activeExtras.map((e) => `${e.name} · ${e.totalPrice} ${selectedCurrency}`).join(", ")
                  : undefined
              }
            />

            {liveVehicle && (
              /* Your Checklist Card Component */
              <BookingChecklist pickupTime={pickupTime} />
            )}

            {/* Customer Details Form Card */}
            {isBusinessAccount ? (
              <Alert
                variant="warning"
                title={isRtl ? "الحجز متاح لحسابات العملاء فقط" : "Customer account required"}
                message={
                  <div className="space-y-3">
                    <p>
                      {isRtl
                        ? `يوجد حساب إدارة أو شركة محفوظ في هذا المتصفح (${authState.user?.email}). سجّل خروجه للمتابعة ببيانات العميل.`
                        : `This browser has a saved admin or company session (${authState.user?.email}). Sign out to continue with customer details.`}
                    </p>
                    <Button
                      isLoading={isSigningOut}
                      onClick={async () => {
                        setIsSigningOut(true);
                        try {
                          await signOutSession();
                          dispatch(logout());
                        } finally {
                          setIsSigningOut(false);
                        }
                      }}
                    >
                      {isRtl ? "تسجيل الخروج والمتابعة كضيف" : "Sign out and continue as guest"}
                    </Button>
                  </div>
                }
              />
            ) : (
              <DriverDetailsForm
                initialValues={loggedInInitialDriverValues}
                isCustomerLoggedIn={isCustomerLoggedIn}
                hasBookedBefore={isCustomerLoggedIn || hasBookedBefore}
                isSubmitting={isBookingSubmitting || isSigningOut}
                onSubmit={handleFormSubmit}
              />
            )}
          </main>

          {/* Right Summary Sidebar */}
          <aside className="lg:sticky lg:top-6 lg:h-fit">
            {isVehicleReady ? <BookingSummarySidebar
              locationName={pickupLocation}
              pickupDateFormatted={pickupDateFormatted}
              returnDateFormatted={returnDateFormatted}
              durationDays={days}
              driverAge={driverAge}
              dailyRate={convertedDailyRate}
              vehicleSubtotal={convertedVehicleSubtotal}
              extras={activeExtras}
              protectionSubtotal={0}
              currency={selectedCurrency}
              primaryActionText={
                isBusinessAccount ? (isRtl ? "الدخول بحساب عميل" : "Sign in as a customer") : isBookingSubmitting
                  ? (isRtl ? "جارٍ تأكيد الحجز..." : "Confirming...")
                  : (isRtl ? "تأكيد الحجز" : "CONFIRM BOOKING")
              }
              onPrimaryAction={() => {
                if (isBusinessAccount) { router.push("/login"); return; }
                const form = document.getElementById(
                  "driver-details-form"
                ) as HTMLFormElement | null;
                if (form) {
                  form.requestSubmit();
                }
              }}
              secondaryActionText={isRtl ? "العودة للإضافات" : "Back to extras"}
              onSecondaryAction={() => {
                const params = new URLSearchParams({
                  pickup: pickupLocation,
                  dropoff: dropoffLocation,
                  address,
                  pickupDate,
                  dropoffDate,
                  pickupTime,
                  dropoffTime,
                  days: String(days),
                  driverAge: String(driverAge),
                  country: countryOfResidence,
                  owningCompanyId,
                  owningCompanyName,
                  currency: selectedCurrency,
                  originalCurrency: rawCurrency,
                  carTitle,
                  carCategory,
                  dailyRate: String(convertedDailyRate),
                  originalDailyRate: String(dailyRate),
                });
                router.push(
                  withSitePrefix(`/booking/cars/${encodeURIComponent(vehicleId)}/extras?${params.toString()}`, pathname)
                );
              }}
              helperText={
                isRtl
                  ? "معاينة فقط — لن يتم خصم أي مبالغ الآن."
                  : "Review only — no immediate deposit charged."
              }
            /> : isFetching ? <BookingSummarySkeleton /> : null}
          </aside>
        </div>
      </ResponsiveContainer>

      {/* Session timeout or past date expired modal */}
      <BookingSessionExpiredModal pickupDate={pickupDate} isArabic={isRtl} />
    </div>
  );
}
