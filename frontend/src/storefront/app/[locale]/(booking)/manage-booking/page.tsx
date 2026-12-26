"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useRouter } from "@storefront/i18n/navigation";
import { CustomerBookingList } from "@storefront/features/bookings/components/CustomerBookingList";
import { signOutSession } from "@storefront/lib/api/session";
import { useGetMyBookingsQuery } from "@storefront/lib/redux/services/bookingApi";
import { useAppSelector } from "@storefront/lib/redux/hooks";
import { withSitePrefix } from "@storefront/lib/sitePath";

export default function ManageBookingsPage() {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user } = useAppSelector((state) => state.auth);
  const customer = isAuthenticated && user ? user : null;

  useEffect(() => {
    if (!customer) {
      router.replace("/login");
    }
  }, [customer, router]);

  const { currentData: bookings = [], isLoading, isError, refetch } =
    useGetMyBookingsQuery(customer ? { email: customer.email } : undefined, { skip: !customer });

  if (!customer) return null;

  return (
    <CustomerBookingList
      customerName={customer.fullName || customer.email}
      bookings={bookings}
      loading={isLoading}
      failed={isError}
      onRetry={() => void refetch()}
      onSignOut={() => {
        void signOutSession().finally(() => {
          router.replace(withSitePrefix("/", pathname));
        });
      }}
    />
  );
}
