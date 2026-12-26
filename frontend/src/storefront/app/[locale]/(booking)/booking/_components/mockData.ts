import type {
  StationOption,
  RentalStep,
  AwardItem,
  FleetCategoryOverview,
  PopularDestination,
  ValuePropItem,
} from "./types";
import { ALL_WORLD_COUNTRIES } from "@storefront/lib/constants/countries";

export interface ResidenceCountry {
  code: string;
  name: string;
  nameAr: string;
  flag?: string;
  isTop?: boolean;
}

export const COUNTRIES: ResidenceCountry[] = ALL_WORLD_COUNTRIES || [];

export interface TimeSlotOption {
  value: string;
  label: string;
  simple: string;
}

export const TIME_SLOTS: TimeSlotOption[] = [
  { value: "00:00", label: "12:00 AM (Midnight)", simple: "12:00 AM" },
  { value: "00:30", label: "12:30 AM", simple: "12:30 AM" },
  { value: "01:00", label: "01:00 AM", simple: "01:00 AM" },
  { value: "02:00", label: "02:00 AM", simple: "02:00 AM" },
  { value: "03:00", label: "03:00 AM", simple: "03:00 AM" },
  { value: "04:00", label: "04:00 AM", simple: "04:00 AM" },
  { value: "05:00", label: "05:00 AM", simple: "05:00 AM" },
  { value: "06:00", label: "06:00 AM", simple: "06:00 AM" },
  { value: "07:00", label: "07:00 AM", simple: "07:00 AM" },
  { value: "08:00", label: "08:00 AM", simple: "08:00 AM" },
  { value: "08:30", label: "08:30 AM", simple: "08:30 AM" },
  { value: "09:00", label: "09:00 AM", simple: "09:00 AM" },
  { value: "09:30", label: "09:30 AM", simple: "09:30 AM" },
  { value: "10:00", label: "10:00 AM", simple: "10:00 AM" },
  { value: "10:30", label: "10:30 AM", simple: "10:30 AM" },
  { value: "11:00", label: "11:00 AM", simple: "11:00 AM" },
  { value: "11:30", label: "11:30 AM", simple: "11:30 AM" },
  { value: "12:00", label: "12:00 PM (Noon)", simple: "12:00 PM" },
  { value: "12:30", label: "12:30 PM", simple: "12:30 PM" },
  { value: "13:00", label: "01:00 PM", simple: "01:00 PM" },
  { value: "13:30", label: "01:30 PM", simple: "01:30 PM" },
  { value: "14:00", label: "02:00 PM", simple: "02:00 PM" },
  { value: "14:30", label: "02:30 PM", simple: "02:30 PM" },
  { value: "15:00", label: "03:00 PM", simple: "03:00 PM" },
  { value: "15:30", label: "03:30 PM", simple: "03:30 PM" },
  { value: "16:00", label: "04:00 PM", simple: "04:00 PM" },
  { value: "16:30", label: "04:30 PM", simple: "04:30 PM" },
  { value: "17:00", label: "05:00 PM", simple: "05:00 PM" },
  { value: "17:30", label: "05:30 PM", simple: "05:30 PM" },
  { value: "18:00", label: "06:00 PM", simple: "06:00 PM" },
  { value: "18:30", label: "06:30 PM", simple: "06:30 PM" },
  { value: "19:00", label: "07:00 PM", simple: "07:00 PM" },
  { value: "20:00", label: "08:00 PM", simple: "08:00 PM" },
  { value: "21:00", label: "09:00 PM", simple: "09:00 PM" },
  { value: "22:00", label: "10:00 PM", simple: "10:00 PM" },
  { value: "23:00", label: "11:00 PM", simple: "11:00 PM" },
  { value: "23:30", label: "11:30 PM", simple: "11:30 PM" },
];

// Registered stations come directly from backend GET /api/v1/stations
export const MOCK_STATIONS: StationOption[] = [];

export const MOCK_RENTAL_STEPS: RentalStep[] = [
  {
    stepNumber: "01",
    title: "Search & Compare",
    description: "Choose your dates, airport terminal or city pickup station with guaranteed direct fleet rates.",
    badge: "Step 1",
  },
  {
    stepNumber: "02",
    title: "Select Your Vehicle",
    description: "Pick from fuel-efficient compacts to spacious family SUVs with all inclusions shown upfront.",
    badge: "Step 2",
  },
  {
    stepNumber: "03",
    title: "Customize & Protect",
    description: "Add zero-excess CDW protection, GPS navigation, and additional drivers in a single click.",
    badge: "Step 3",
  },
  {
    stepNumber: "04",
    title: "Instant Confirmation",
    description: "Receive your guaranteed voucher instantly with direct terminal counter pickup instructions.",
    badge: "Step 4",
  },
];

export const MOCK_AWARDS: AwardItem[] = [
  {
    id: "award-feefo",
    title: "Platinum Trusted Service Award",
    issuer: "Feefo Global Customer Reviews",
    year: "2024",
    badgeText: "Customer Excellence",
    imageSrc: "/images/revix/awards/award-feefo.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-wta",
    title: "World's Leading Car Rental Network",
    issuer: "World Travel Awards",
    year: "2023",
    badgeText: "Winner",
    imageSrc: "/images/revix/awards/award-wta-1.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-wta-europe",
    title: "Europe's Leading Independent Car Rental",
    issuer: "World Travel Awards",
    year: "2022",
    badgeText: "Winner",
    imageSrc: "/images/revix/awards/award-wta-2.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-world-luxury",
    title: "Best Luxury Fleet Provider in Europe",
    issuer: "World Luxury Travel Awards",
    year: "2023",
    badgeText: "Excellence",
    imageSrc: "/images/revix/awards/award-world-luxury.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-magellan",
    title: "Gold Award for Ground Transportation",
    issuer: "Travel Weekly Magellan Awards",
    year: "2023",
    badgeText: "Gold Winner",
    imageSrc: "/images/revix/awards/award-magellan.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-travelmole",
    title: "Best Mobility Technology Innovation",
    issuer: "TravelMole Travel Innovation Awards",
    year: "2024",
    badgeText: "Innovation",
    imageSrc: "/images/revix/awards/award-travelmole.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-travolution",
    title: "Rising Star in Travel Distribution",
    issuer: "Travolution Awards UK",
    year: "2023",
    badgeText: "Special Commendation",
    imageSrc: "/images/revix/awards/award-travolution.png",
    dimensions: { width: 140, height: 72 },
  },
  {
    id: "award-bta",
    title: "Best Direct Car Rental Company",
    issuer: "British Travel Awards",
    year: "2023",
    badgeText: "Silver Award",
    imageSrc: "/images/revix/awards/award-bta.png",
    dimensions: { width: 140, height: 72 },
  },
];

export const MOCK_FLEET_CATEGORIES: FleetCategoryOverview[] = [
  {
    name: "Economy",
    example: "VW Polo, Toyota Yaris",
    seats: 4,
    doors: 5,
    luggage: "2 bags",
    transmission: "Manual / Auto",
    priceFrom: 32,
    badge: "Most Popular",
  },
  {
    name: "Compact & Crossover",
    example: "VW Golf, Ford Focus",
    seats: 5,
    doors: 5,
    luggage: "3 bags",
    transmission: "Automatic",
    priceFrom: 45,
    badge: "Great Value",
  },
  {
    name: "SUV & All-Wheel",
    example: "Hyundai Tucson, Nissan Qashqai",
    seats: 5,
    doors: 5,
    luggage: "4 bags",
    transmission: "Automatic",
    priceFrom: 59,
    badge: "Family Favorite",
  },
  {
    name: "Premium & Executive",
    example: "BMW 3 Series, Mercedes C-Class",
    seats: 5,
    doors: 4,
    luggage: "3 bags",
    transmission: "Automatic",
    priceFrom: 89,
    badge: "Executive",
  },
];

export const MOCK_DESTINATIONS: PopularDestination[] = [
  { city: "Vienna", country: "Austria", code: "VIE", tag: "Airport & Central" },
  { city: "Salzburg", country: "Austria", code: "SZG", tag: "Airport & Station" },
  { city: "Budapest", country: "Hungary", code: "BUD", tag: "Airport Terminal" },
  { city: "Milan", country: "Italy", code: "MXP", tag: "Malpensa Airport" },
  { city: "Rome", country: "Italy", code: "FCO", tag: "Fiumicino Airport" },
  { city: "Dubai", country: "UAE", code: "DXB", tag: "Airport Terminals 1-3" },
  { city: "Casablanca", country: "Morocco", code: "CMN", tag: "Mohammed V Airport" },
  { city: "Riyadh", country: "Saudi Arabia", code: "RUH", tag: "King Khalid Airport" },
];

export const MOCK_VALUE_PROPS: ValuePropItem[] = [
  {
    icon: "check-circle-2",
    title: "Zero Hidden Counter Fees",
    desc: "The total price you see is what you pay. No unexpected mandatory insurance fees upon key collection.",
  },
  {
    icon: "shield-check",
    title: "Verified Local Fleets",
    desc: "Every vehicle is operated by audited, professional rental companies with strict maintenance standards.",
  },
  {
    icon: "badge-check",
    title: "Free Cancellation & Changes",
    desc: "Plans change. Cancel or modify your reservation up to 48 hours before pick-up at no additional cost.",
  },
  {
    icon: "messages-square",
    title: "24/7 Dedicated Support",
    desc: "Our multilingual operations support team is available around the clock to assist you on your journey.",
  },
];
