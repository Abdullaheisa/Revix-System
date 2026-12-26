import type { RevixIconName } from "@storefront/components/ui/RevixIcons";

export const EXTRA_ICON_OPTIONS: { value: RevixIconName; label: string; labelAr: string }[] = [
  { value: "map-pin", label: "GPS / Navigation", labelAr: "ملاحة / GPS" },
  { value: "car-seat", label: "Child seat", labelAr: "مقعد طفل" },
  { value: "users-round", label: "Additional driver", labelAr: "سائق إضافي" },
  { value: "shield-check", label: "Protection", labelAr: "حماية وتأمين" },
  { value: "plane", label: "Airport service", labelAr: "خدمة المطار" },
  { value: "luggage", label: "Luggage", labelAr: "أمتعة" },
  { value: "zap", label: "Charging", labelAr: "شحن كهربائي" },
  { value: "route", label: "Delivery / Mileage", labelAr: "توصيل / مسافات" },
  { value: "key-round", label: "Vehicle service", labelAr: "خدمة السيارة" },
  { value: "layers", label: "Other extra", labelAr: "إضافة أخرى" },
];

export function resolveExtraIcon(extra: { icon?: string; name?: string; nameAr?: string }): RevixIconName {
  const configured = EXTRA_ICON_OPTIONS.find((option) => option.value === extra.icon);
  if (configured) return configured.value;
  const name = `${extra.name || ""} ${extra.nameAr || ""}`.toLowerCase();
  if (/gps|navigation|ملاحة|جي بي اس/.test(name)) return "map-pin";
  if (/child|baby|booster|infant|طفل|أطفال|اطفال/.test(name)) return "car-seat";
  if (/driver|سائق/.test(name)) return "users-round";
  if (/insurance|protection|waiver|cdw|تأمين|حماية/.test(name)) return "shield-check";
  if (/airport|flight|مطار/.test(name)) return "plane";
  if (/luggage|baggage|أمتعة|امتعة|حقائب/.test(name)) return "luggage";
  if (/charg|شحن/.test(name)) return "zap";
  if (/delivery|mileage|توصيل|مسافات/.test(name)) return "route";
  return "layers";
}
