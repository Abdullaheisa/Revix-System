import type { DriverDetailsData } from "./types";
import { ALL_WORLD_COUNTRIES } from "@storefront/lib/constants/countries";

export const MOCK_COUNTRY_OPTIONS = ALL_WORLD_COUNTRIES.map((c) => c.name);

export const INITIAL_DRIVER_VALUES: Partial<DriverDetailsData> = {
  title: "Mr",
  firstName: "",
  lastName: "",
  email: "",
  phoneCode: "+20",
  phoneNumber: "",
  country: "Egypt",
  flightNumber: "",
  specialRequests: "",
  rememberMe: true,
  promoSubscribe: true,
};
