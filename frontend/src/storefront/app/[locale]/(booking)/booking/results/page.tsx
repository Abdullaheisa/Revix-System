"use client";

import { useState, useEffect, useMemo } from "react";
import { useSearchParams, usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { useRouter } from "@storefront/i18n/navigation";
import { withSitePrefix } from "@storefront/lib/sitePath";
import { ResponsiveContainer } from "@storefront/components/shared/ResponsiveContainer";
import { RevixIcon } from "@storefront/components/ui/RevixIcons";
import { Select } from "@storefront/components/ui/Select";
import { useAppDispatch, useAppSelector } from "@storefront/lib/redux/hooks";
import {
  setFilters,
  resetFilters,
  setSortBy,
  setSelectedVehicleId,
  setSearchParams,
} from "@storefront/lib/redux/slices/bookingSearchSlice";
import { useGetVehiclesQuery } from "@storefront/lib/redux/services/bookingApi";
import { useCurrency } from "@storefront/lib/currency/CurrencyContext";
import { DEFAULT_EXCHANGE_RATES } from "@storefront/lib/currency/currencies";
import {
  BookingProgressIndicator,
  VehicleCardSkeleton,
  EmptyResultsState,
  ConnectionErrorState,
} from "../../_components";
import {
  VehicleResultCard,
  SearchToolsSidebar,
  MobileFilterDrawer,
  resolveDepositTier,
  type FilterState,
  type SortOption,
  type VehicleFleetItem,
} from "./_components";

export default function VehicleSearchResultsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const locale = useLocale();
  const isAr = locale.startsWith("ar");
  const { selectedCurrency, rates, convertPrice } = useCurrency();

  // Search parameters from URL / Redux fallback
  const reduxSearch = useAppSelector((state) => state.bookingSearch);
  const filters = reduxSearch.filters;
  const sortBy = reduxSearch.sortBy;

  const pickupLocation =
    searchParams.get("pickup") ||
    reduxSearch.pickupLocation ||
    "";
  const dropoffLocation =
    searchParams.get("dropoff") || reduxSearch.dropoffLocation || pickupLocation;
  const pickupDate =
    searchParams.get("pickupDate") || reduxSearch.pickupDate || "";
  const pickupTime =
    searchParams.get("pickupTime") || reduxSearch.pickupTime || "10:00";
  const dropoffDate =
    searchParams.get("dropoffDate") || reduxSearch.dropoffDate || "";
  const dropoffTime =
    searchParams.get("dropoffTime") || reduxSearch.dropoffTime || "10:00";
  const driverAge =
    searchParams.get("driverAge") || reduxSearch.driverAge || "30";
  const countryOfResidence =
    searchParams.get("country") || reduxSearch.countryOfResidence || "Egypt";

  const hasRequiredSearchParams = Boolean(
    pickupLocation.trim() && pickupDate.trim() && dropoffDate.trim()
  );

  // Calculate rental duration in days
  const days = hasRequiredSearchParams
    ? Math.max(
        1,
        Math.round(
          (new Date(dropoffDate).getTime() - new Date(pickupDate).getTime()) /
            (1000 * 60 * 60 * 24)
        ) || 1
      )
    : 1;

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  // Incremental pagination state (Load More)
  const [currentPage, setCurrentPage] = useState(1);
  const [allVehicles, setAllVehicles] = useState<VehicleFleetItem[]>([]);

  // Reset pagination to page 1 whenever search criteria change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    pickupLocation,
    dropoffLocation,
    pickupDate,
    dropoffDate,
    pickupTime,
    dropoffTime,
    driverAge,
    countryOfResidence,
    sortBy,
  ]);

  // Redux RTK Query API hook — live backend query for the full fleet at this location & dates
  const {
    data: apiResponse,
    isLoading,
    isFetching,
    isError,
    refetch,
  } = useGetVehiclesQuery(
    {
      pickupLocation,
      dropoffLocation,
      pickupDate,
      dropoffDate,
      pickupTime,
      dropoffTime,
      driverAge,
      sortBy,
      page: currentPage,
      pageSize: 50,
    },
    { skip: !hasRequiredSearchParams }
  );

  // Synchronize incremental vehicle items from backend response
  useEffect(() => {
    if (!hasRequiredSearchParams) {
      setAllVehicles([]);
      return;
    }
    if (!apiResponse?.data) return;

    const freshVehicles = apiResponse.data;
    if (currentPage === 1) {
      setAllVehicles(freshVehicles);
    } else {
      setAllVehicles((prev) => {
        const existingIds = new Set(prev.map((v) => v.id));
        const additions = freshVehicles.filter((v) => !existingIds.has(v.id));
        return [...prev, ...additions];
      });
    }
  }, [apiResponse, currentPage, hasRequiredSearchParams]);

  // Client-side faceted filter applied to all vehicles:
  const displayedVehicles = useMemo(() => {
    return allVehicles.filter((car) => {
      // 1. Vehicle Category
      if (filters.category && filters.category !== "All" && filters.category !== "ALL") {
        if (car.category?.toLowerCase() !== filters.category.toLowerCase()) {
          return false;
        }
      }

      // 2. Security Deposit Tier
      if (filters.depositTier && filters.depositTier !== "ALL") {
        const carTier = resolveDepositTier(car.securityDeposit, car.depositCurrency || car.currency, rates);
        if (carTier !== filters.depositTier) {
          return false;
        }
      }

      // 3. Transmission
      if (filters.transmission && filters.transmission !== "All" && filters.transmission !== "ALL") {
        if (car.specs?.transmission?.toLowerCase() !== filters.transmission.toLowerCase()) {
          return false;
        }
      }

      // 4. Seats
      if (filters.seats) {
        const seatCount = Number(filters.seats);
        if (Number(car.specs?.seats) !== seatCount) {
          return false;
        }
      }

      // 5. Doors
      if (filters.doors) {
        const doorCount = Number(filters.doors);
        if (Number(car.specs?.doors) !== doorCount) {
          return false;
        }
      }

      // 6. Fuel Type
      if (filters.fuel && filters.fuel !== "All" && filters.fuel !== "ALL") {
        if (car.specs?.fuel?.toLowerCase() !== filters.fuel.toLowerCase()) {
          return false;
        }
      }

      // 7. Air Conditioning
      if (filters.acIncluded) {
        if (car.specs?.ac === false) {
          return false;
        }
      }

      // 8. Instant Confirmation
      if (filters.instantOnly) {
        if (!car.instantConfirmation) {
          return false;
        }
      }

      // 9. Max Price
      if (filters.maxPrice && filters.maxPrice > 0) {
        if (car.dailyRate > filters.maxPrice) {
          return false;
        }
      }

      return true;
    });
  }, [allVehicles, filters, rates]);

  const totalVehiclesCount = displayedVehicles.length;

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (filters.category && filters.category !== "All" && filters.category !== "ALL") count++;
    if (filters.depositTier && filters.depositTier !== "ALL") count++;
    if (filters.transmission && filters.transmission !== "All" && filters.transmission !== "ALL") count++;
    if (filters.seats) count++;
    if (filters.fuel && filters.fuel !== "All" && filters.fuel !== "ALL") count++;
    if (filters.doors) count++;
    if (filters.acIncluded) count++;
    return count;
  }, [filters]);

  const hasNextPage = Boolean(
    apiResponse?.pagination?.hasNextPage ??
      (apiResponse?.totalCount ? allVehicles.length < apiResponse.totalCount : false)
  );

  const handleSelectVehicle = (car: VehicleFleetItem) => {
    dispatch(setSelectedVehicleId(car.id));
    const carRawCurrency = car.currency || "USD";
    const convertedDailyRate = convertPrice(car.dailyRate, carRawCurrency);
    const params = new URLSearchParams({
      pickup: car.address || pickupLocation,
      dropoff: car.address || dropoffLocation,
      pickupDate,
      pickupTime,
      dropoffDate,
      dropoffTime,
      days: String(car.durationDays || days),
      driverAge: String(driverAge),
      country: countryOfResidence,
      carTitle: car.displayName || car.title || "Vehicle",
      carCategory: car.category,
      dailyRate: String(convertedDailyRate),
      currency: selectedCurrency,
      originalDailyRate: String(car.dailyRate),
      originalCurrency: carRawCurrency,
      address: car.address || pickupLocation,
    });
    // Routing rule based on vehicle extras availability:
    // If vehicle has no available extras, skip extras page and route directly to checkout
    if (car.hasExtras === false || car.availableExtrasCount === 0) {
      router.push(withSitePrefix(`/booking/checkout?vehicleId=${car.id}&${params.toString()}`, pathname));
    } else {
      router.push(withSitePrefix(`/booking/cars/${car.id}/extras?${params.toString()}`, pathname));
    }
  };

  const handleFilterChange = (nextFilters: FilterState) => {
    dispatch(setFilters(nextFilters));
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
  };

  const handleSearchAgain = (newCriteria: {
    pickupLocation: string;
    pickupDate: string;
    pickupTime: string;
    dropoffDate: string;
    dropoffTime: string;
    driverAge: number | string;
  }) => {
    dispatch(
      setSearchParams({
        pickupLocation: newCriteria.pickupLocation,
        dropoffLocation: newCriteria.pickupLocation,
        pickupDate: newCriteria.pickupDate,
        dropoffDate: newCriteria.dropoffDate,
        pickupTime: newCriteria.pickupTime,
        dropoffTime: newCriteria.dropoffTime,
        driverAge: String(newCriteria.driverAge),
      })
    );

    const q = new URLSearchParams(searchParams.toString());
    q.set("pickup", newCriteria.pickupLocation);
    q.set("dropoff", newCriteria.pickupLocation);
    q.set("pickupDate", newCriteria.pickupDate);
    q.set("dropoffDate", newCriteria.dropoffDate);
    q.set("pickupTime", newCriteria.pickupTime);
    q.set("dropoffTime", newCriteria.dropoffTime);
    q.set("driverAge", String(newCriteria.driverAge));

    router.replace(withSitePrefix(`/booking/results?${q.toString()}`, pathname), { scroll: false });
  };

  const handleSortChange = (newSort: SortOption) => {
    dispatch(setSortBy(newSort));
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB] pb-20">
      {/* 1. Booking progress bar (1280 Fill × 44 Hug) */}
      <BookingProgressIndicator currentStep={1} />

      <ResponsiveContainer size="wide" className="mt-6 flex flex-col gap-4">
        {/* 2. Page Title Header + Count & Sort Row (aligned across the 2 columns) */}
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-[260px_1fr] lg:items-center lg:gap-6 xl:grid-cols-[275px_1fr]">
          <h1 className="text-[28px] sm:text-[32px] font-extrabold tracking-tight text-[#111827]">
            {isAr ? "نتائج البحث عن السيارات" : "Search results"}
          </h1>

          {/* Count + Sort dropdown + Mobile Filter Trigger aligned with Search results */}
          <div className="flex items-center justify-between gap-2.5">
            <span className="text-[13px] sm:text-[14px] font-extrabold text-[#111827] whitespace-nowrap">
              {isAr
                ? `${totalVehiclesCount} سيارة متوفرة`
                : `${totalVehiclesCount} available vehicles`}
            </span>

            <div className="flex items-center gap-2">
              {/* Mobile / Tablet Filter Button embedded right beside Sort */}
              <button
                type="button"
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 active:scale-95 px-2.5 py-1.5 text-xs font-bold text-slate-800 transition-all shadow-2xs cursor-pointer"
                aria-label={isAr ? "فتح الفلاتر" : "Open filters"}
              >
                <RevixIcon name="filter" size={13} className="text-[#14532D]" />
                <span className="whitespace-nowrap">{isAr ? "الفلاتر" : "Filters"}</span>
                {activeFiltersCount > 0 && (
                  <span className="flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-[#14532D] text-white text-[10px] font-bold">
                    {activeFiltersCount}
                  </span>
                )}
              </button>

              <span className="text-[12px] font-semibold text-[#6B7280] hidden md:inline">
                {isAr ? "الترتيب:" : "Sort:"}
              </span>
              <Select
                value={sortBy}
                onChange={(val) => handleSortChange(val as SortOption)}
                options={[
                  {
                    id: "price-asc",
                    name: isAr ? "الأقل سعراً" : "Lowest price",
                  },
                  {
                    id: "price-desc",
                    name: isAr ? "الأعلى سعراً" : "Highest price",
                  },
                ]}
                size="sm"
                align={isAr ? "start" : "end"}
                clearable={false}
                searchable={false}
                className="w-[125px] sm:w-[155px]"
              />
            </div>
          </div>
        </div>

        {/* 4. Two-Column Grid: Search tools (Left) + Vehicles (Right) */}
        <div className="mt-1 grid grid-cols-1 gap-6 lg:grid-cols-[260px_1fr] lg:items-start xl:grid-cols-[275px_1fr]">
          {/* Desktop Left Sidebar: Search Tools (Your Search + Filters) */}
          <aside className="hidden lg:block">
            <SearchToolsSidebar
              pickupLocation={pickupLocation}
              pickupDate={pickupDate}
              pickupTime={pickupTime}
              dropoffDate={dropoffDate}
              dropoffTime={dropoffTime}
              durationDays={days}
              driverAge={driverAge}
              filters={filters}
              onFilterChange={handleFilterChange}
              onResetFilters={handleResetFilters}
              onEditSearch={() => router.push(withSitePrefix("/", pathname))}
              onSearchAgain={handleSearchAgain}
              isAr={isAr}
              availableFilters={apiResponse?.availableFilters}
              vehicles={allVehicles}
            />
          </aside>

          {/* Right Main Column: Vehicle Cards */}
          <main className="flex flex-col">
            {/* Vehicles List / Skeletons / Error / Empty States */}
            <div className="flex flex-col gap-5">
              {!hasRequiredSearchParams ? (
                <EmptyResultsState
                  title={
                    isAr
                      ? "يرجى تحديد مكان الاستلام وتواريخ الحجز"
                      : "Pick-up Location and Dates Required"
                  }
                  description={
                    isAr
                      ? "يرجى اختيار مكان الاستلام، وتاريخ الاستلام وتاريخ الإرجاع لعرض السيارات المتاحة لهذه الفترة."
                      : "Please select a pick-up location, pick-up date, and return date from the search box to view available vehicles."
                  }
                  actionText={isAr ? "الانتقال لصندوق البحث" : "Go to Search Box"}
                  onAction={() => router.push(withSitePrefix("/", pathname))}
                />
              ) : currentPage === 1 && (isLoading || isFetching) ? (
                <div className="flex flex-col gap-4">
                  <VehicleCardSkeleton />
                  <VehicleCardSkeleton />
                  <VehicleCardSkeleton />
                </div>
              ) : isError ? (
                <ConnectionErrorState onRetry={refetch} />
              ) : displayedVehicles.length === 0 ? (
                <EmptyResultsState
                  title={
                    isAr
                      ? "لا توجد سيارات متوفرة للعنوان والتواريخ المحددة"
                      : "No vehicles available for your selected location and dates"
                  }
                  description={
                    isAr
                      ? "حاول تعديل فلاتر البحث أو اختيار فرع / مطار مسجل آخر."
                      : "Try adjusting your search filters or selecting another registered branch/airport."
                  }
                  actionText={isAr ? "إعادة ضبط كافة الفلاتر" : "Reset All Filters"}
                  onAction={handleResetFilters}
                />
              ) : (
                <>
                  {displayedVehicles.map((car) => {
                    const carRawCurrency = car.currency || "USD";
                    const carDepositCurrency = car.depositCurrency || carRawCurrency;
                    const carDays = car.durationDays || days;
                    const convertedDailyRate = convertPrice(car.dailyRate, carRawCurrency);
                    const rawTotalPrice = car.totalPrice ?? car.dailyRate * carDays;
                    const convertedTotalPrice = convertPrice(rawTotalPrice, carRawCurrency);

                    return (
                      <VehicleResultCard
                        key={car.id}
                        id={car.id}
                        title={car.displayName || car.title || "Vehicle"}
                        category={car.category}
                        imageSrc={car.imageUrl || car.imageSrc || ""}
                        specs={car.specs}
                        badges={car.badges}
                        promotions={car.promotions}
                        inclusions={car.inclusions}
                        currency={selectedCurrency}
                        pricePerDay={convertedDailyRate}
                        durationDays={carDays}
                        totalPrice={convertedTotalPrice}
                        pickupStation={car.address || pickupLocation}
                        locationName={car.address || pickupLocation}
                        pickupMode={car.deliveryPolicy || "Meet & Greet"}
                        fuelPolicy={car.fuelPolicy || "Same to Same"}
                        mileagePolicy={car.mileagePolicy}
                        mileage={car.mileage ?? car.includedKmPerDay}
                        includedKmPerDay={car.includedKmPerDay ?? (typeof car.mileage === 'number' ? car.mileage : null)}
                        extraKmPrice={car.extraKmPrice}
                        excess={car.excess}
                        securityDeposit={car.securityDeposit}
                        securityDepositPolicy={car.securityDepositPolicy}
                        depositSourceCurrency={carDepositCurrency}
                        branchCurrency={carRawCurrency}
                        rentalTerms={car.rentalTerms}
                        onSelect={() => handleSelectVehicle(car)}
                      />
                    );
                  })}

                  {/* Load More Button for incremental pagination */}
                  {hasNextPage && (
                    <div className="mt-6 flex flex-col items-center justify-center gap-2">
                      <button
                        type="button"
                        disabled={isFetching}
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#14532D] px-8 text-sm font-extrabold text-white shadow-sm transition-all hover:bg-[#0f3f22] disabled:cursor-not-allowed disabled:opacity-70 cursor-pointer"
                      >
                        {isFetching ? (
                          <>
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                            <span>
                              {isAr
                                ? "جاري تحميل المزيد من السيارات..."
                                : "Loading more vehicles..."}
                            </span>
                          </>
                        ) : (
                          <>
                            <RevixIcon name="arrow-down" size={16} />
                            <span>
                              {isAr
                                ? `عرض المزيد من السيارات (${Math.min(
                                    20,
                                    Math.max(0, totalVehiclesCount - allVehicles.length)
                                  )} سيارة إضافية)`
                                : `Load More Vehicles (${Math.min(
                                    20,
                                    Math.max(0, totalVehiclesCount - allVehicles.length)
                                  )} more)`}
                            </span>
                          </>
                        )}
                      </button>
                      <span className="text-xs font-medium text-slate-500">
                        {isAr
                          ? `تم عرض ${allVehicles.length} من أصل ${totalVehiclesCount} سيارة متوفرة`
                          : `Showing ${allVehicles.length} of ${totalVehiclesCount} available vehicles`}
                      </span>
                    </div>
                  )}

                  {!hasNextPage && allVehicles.length > 0 && (
                    <div className="mt-6 rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-4 text-center">
                      <p className="text-xs font-bold text-slate-600">
                        {isAr
                          ? `تم عرض كافة السيارات المتوفرة بالكامل (${allVehicles.length} سيارة)`
                          : `All available vehicles have been loaded (${allVehicles.length} vehicles)`}
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      </ResponsiveContainer>

      {/* Mobile & Tablet Drawer for Search Tools & Filters */}
      <MobileFilterDrawer
        isOpen={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        totalResultsCount={totalVehiclesCount}
        availableFilters={apiResponse?.availableFilters}
        vehicles={allVehicles}
        isAr={isAr}
        searchDetails={{
          pickupLocation,
          pickupDate,
          pickupTime,
          dropoffDate,
          dropoffTime,
          durationDays: days,
          driverAge,
          onEditSearch: () => router.push(withSitePrefix("/", pathname)),
          onSearchAgain: handleSearchAgain,
        }}
      />
    </div>
  );
}
