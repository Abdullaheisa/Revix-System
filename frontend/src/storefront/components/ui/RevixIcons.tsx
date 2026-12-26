import type { SVGProps } from "react";

export type RevixIconName =
  | "globe-2"
  | "car-front"
  | "key-round"
  | "route"
  | "check-circle-2"
  | "file-text"
  | "badge-check"
  | "file-check-2"
  | "users-round"
  | "messages-square"
  | "minus-circle"
  | "eligibility-square"
  | "menu"
  | "close"
  | "chevron-down"
  | "chevron-up"
  | "chevron-left"
  | "chevron-right"
  | "check"
  | "door"
  | "briefcase"
  | "fan"
  | "fuel"
  | "cog"
  | "settings"
  | "shield-check"
  | "clock"
  | "calendar"
  | "map-pin"
  | "plane"
  | "user"
  | "star"
  | "search"
  | "info"
  | "zap"
  | "arrow-right"
  | "arrow-left"
  | "lock"
  | "eye"
  | "eye-off"
  | "layout-dashboard"
  | "trending-up"
  | "bell"
  | "filter"
  | "download"
  | "plus"
  | "trash-2"
  | "trash"
  | "tag"
  | "building-2"
  | "layers"
  | "external-link"
  | "edit"
  | "pencil"
  | "pen"
  | "slash"
  | "phone"
  | "copy"
  | "image"
  | "car-seat"
  | "transmission"
  | "meet-greet"
  | "luggage"
  | "ac"
  | "credit-card"
  | "mail"
  | "gas-pump"
  | "facebook"
  | "instagram"
  | "twitter"
  | "x"
  | "linkedin"
  | "youtube"
  | "folder"
  | "alert-circle"
  | "plus-circle"
  | "arrow-down"
  | "log-out"
  | "home";

export interface RevixIconProps extends SVGProps<SVGSVGElement> {
  name: RevixIconName;
  size?: number;
}

export function RevixIcon({
  name,
  size = 24,
  className = "",
  ...props
}: RevixIconProps) {
  switch (name) {
    case "globe-2":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M21.54 15H17a2 2 0 0 0-2 2v4.54" />
          <path d="M7 3.34V5a3 3 0 0 0 3 3a2 2 0 0 1 2 2c0 1.1.9 2 2 2a2 2 0 0 0 2-2c0-1.1.9-2 2-2h3.17" />
          <path d="M11 21.95V18a2 2 0 0 0-2-2a2 2 0 0 1-2-2v-1a2 2 0 0 0-2-2H2.05" />
          <circle cx="12" cy="12" r="10" />
        </svg>
      );

    case "car-front":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m21 8-2 2-1.5-3.7A2 2 0 0 0 15.646 5H8.4a2 2 0 0 0-1.903 1.257L5 10 3 8" />
          <path d="M7 14h.01" />
          <path d="M17 14h.01" />
          <rect width="18" height="8" x="3" y="10" rx="2" />
          <path d="M5 18v2" />
          <path d="M19 18v2" />
        </svg>
      );

    case "key-round":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
          <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
        </svg>
      );

    case "route":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="6" cy="19" r="3" />
          <path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" />
          <circle cx="18" cy="5" r="3" />
        </svg>
      );

    case "check-circle-2":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "file-text":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="M10 9H8" />
          <path d="M16 13H8" />
          <path d="M16 17H8" />
        </svg>
      );

    case "badge-check":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "file-check-2":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M4 22h14a2 2 0 0 0 2-2V7l-5-5H6a2 2 0 0 0-2 2v4" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="m3 15 2 2 4-4" />
        </svg>
      );

    case "users-round":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M18 21a8 8 0 0 0-16 0" />
          <circle cx="10" cy="8" r="5" />
          <path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3" />
        </svg>
      );

    case "messages-square":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z" />
          <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
        </svg>
      );

    case "minus-circle":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8" />
        </svg>
      );

    case "eligibility-square":
      return (
        <svg
          width={size === 24 ? 20 : size}
          height={size === 24 ? 20 : size}
          viewBox="0 0 20 20"
          fill="none"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path
            d="M4.167 10.833H15.833V9.167H4.167V10.833ZM4.167 17.5C3.708 17.5 3.316 17.337 2.99 17.01C2.663 16.684 2.5 16.292 2.5 15.833V4.167C2.5 3.708 2.663 3.316 2.99 2.99C3.316 2.663 3.708 2.5 4.167 2.5H15.833C16.292 2.5 16.684 2.663 17.01 2.99C17.337 3.316 17.5 3.708 17.5 4.167V15.833C17.5 16.292 17.337 16.684 17.01 17.01C16.684 17.337 16.292 17.5 15.833 17.5H4.167Z"
            fill="currentColor"
          />
        </svg>
      );

    case "menu":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <line x1="3" x2="21" y1="6" y2="6" />
          <line x1="3" x2="21" y1="12" y2="12" />
          <line x1="3" x2="21" y1="18" y2="18" />
        </svg>
      );

    case "close":
    case "x":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Signature geometric REVIX brand "X" glyph */}
          <path d="M 4.75 6.13 L 9.00 12.00 L 4.50 17.88 L 9.00 17.88 L 12.00 14.00 L 15.00 17.88 L 19.50 17.88 L 15.00 12.00 L 19.25 6.13 L 14.75 6.13 L 12.00 10.00 L 9.00 6.13 Z" />
        </svg>
      );

    case "chevron-down":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      );

    case "chevron-up":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m18 15-6-6-6 6" />
        </svg>
      );

    case "check":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M20 6 9 17l-5-5" />
        </svg>
      );

    case "chevron-left":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m15 18-6-6 6-6" />
        </svg>
      );

    case "chevron-right":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m9 18 6-6-6-6" />
        </svg>
      );

    case "door":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Solid car door with window and handle cutouts matching automotive reference */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8 2h14a1 1 0 0 1 1 1v16a2.5 2.5 0 0 1-2.5 2.5H4a2.5 2.5 0 0 1-2.5-2.5l1.3-7.5L8 2Zm1.5 2.5h11.5V11H4.4L8 4.8a2 2 0 0 1 1.5-.3Zm8.5 10h4.5v2.2H18v-2.2Z"
          />
        </svg>
      );

    case "briefcase":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
          <rect width="20" height="14" x="2" y="6" rx="2" />
        </svg>
      );

    case "fan":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Automotive AC Blower Fan with 4 curved blades and center hub cutout matching reference */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8.5 0.2L9.9 0.1L10.1 0.2L10.9 0.4L11.6 0.8L11.7 0.8L12.2 1.4L12.5 2.0L12.5 2.3L12.7 2.4L12.7 3.6L12.5 3.8L12.4 4.8L12.2 4.9L12.2 5.3L11.9 5.8L11.9 6.3L11.6 6.9L11.6 7.6L11.5 7.8L11.5 8.6L11.6 8.7L11.7 9.2L12.1 9.2L12.4 9.0L12.5 8.4L13.0 7.6L13.0 7.4L13.9 5.7L15.5 4.1L16.4 3.7L16.8 3.7L17.0 3.5L18.6 3.5L18.8 3.7L19.2 3.7L20.1 4.1L20.4 4.1L21.5 4.9L21.6 4.9L22.9 6.1L22.9 6.3L23.5 7.1L23.8 7.6L23.9 8.4L24.1 8.6L24.1 9.9L23.9 10.1L23.8 10.9L23.3 11.6L23.3 11.7L23.0 12.1L22.8 12.1L22.2 12.5L21.9 12.5L21.8 12.7L20.7 12.7L20.5 12.5L20.0 12.5L19.8 12.4L19.4 12.4L19.2 12.2L18.9 12.2L18.3 11.9L17.9 11.9L17.3 11.6L16.5 11.6L16.4 11.5L15.5 11.5L15.3 11.6L14.9 11.7L14.9 12.1L15.1 12.4L15.5 12.4L16.4 12.8L16.6 12.8L17.3 13.1L17.5 13.4L18.0 13.6L18.3 13.9L18.5 13.9L20.0 15.5L20.5 16.4L20.5 16.8L20.6 17.0L20.6 18.6L20.5 18.8L20.5 19.2L20.3 19.4L20.3 19.6L20.0 20.1L19.9 20.7L19.6 21.0L19.3 21.6L18.0 22.9L17.9 22.9L17.1 23.5L16.5 23.8L16.2 23.8L16.0 23.9L15.6 23.9L15.5 24.1L14.3 24.1L14.1 23.9L13.2 23.8L12.6 23.3L12.5 23.3L12.1 23.0L12.1 22.8L11.6 22.2L11.6 21.9L11.5 21.8L11.5 20.7L11.6 20.5L11.8 19.4L11.9 19.2L11.9 18.9L12.2 18.3L12.2 17.9L12.4 17.7L12.4 17.4L12.5 17.3L12.5 16.6L12.7 16.5L12.7 15.5L12.5 15.3L12.5 14.9L11.9 15.0L10.9 17.5L10.6 17.9L10.3 18.5L9.7 19.0L9.7 19.2L9.4 19.3L8.4 20.2L7.8 20.5L7.4 20.5L7.2 20.6L5.6 20.6L5.4 20.5L4.5 20.3L3.0 19.6L1.3 18.0L1.3 17.9L0.7 17.1L0.4 16.5L0.4 16.2L0.2 16.0L0.2 15.6L0.1 15.5L0.1 14.3L0.2 14.1L0.4 13.2L0.8 12.6L0.8 12.5L1.2 12.1L1.4 12.1L2.0 11.6L2.3 11.6L2.4 11.5L3.6 11.5L3.8 11.6L4.8 11.8L4.9 11.9L5.3 11.9L5.8 12.2L6.3 12.2L6.9 12.5L7.6 12.5L7.8 12.7L8.7 12.7L8.9 12.5L9.2 12.5L9.2 12.0L9.0 11.8L8.7 11.8L7.8 11.3L7.5 11.3L6.9 11.0L6.6 10.7L6.1 10.6L5.7 10.1L5.6 10.1L4.3 8.9L3.7 7.8L3.7 7.4L3.5 7.2L3.5 5.6L3.7 5.4L3.7 4.9L4.9 2.5L6.1 1.3L7.1 0.8L7.4 0.5L7.6 0.5L8.1 0.2L8.5 0.2ZM8.5 1.4L10.1 1.3L10.9 1.7L11.5 2.4L11.5 3.6L11.3 3.8L11.2 4.8L10.9 5.4L10.9 5.8L10.7 6.0L10.7 6.3L10.4 6.9L10.4 9.3L10.6 9.6L9.4 10.7L9.1 10.7L8.7 10.4L8.4 10.4L6.4 9.4L5.2 8.1L4.7 7.2L4.7 5.6L4.9 5.4L5.0 4.7L5.5 3.8L5.8 3.4L5.8 3.3L6.9 2.2L8.5 1.4ZM16.9 4.8L18.8 4.7L18.9 4.9L19.2 4.9L20.9 5.8L22.1 7.1L22.9 8.6L22.9 9.9L22.7 10.1L22.7 10.4L22.4 10.9L22.2 11.2L21.6 11.5L20.5 11.5L20.4 11.3L19.4 11.2L18.8 10.9L18.3 10.9L18.1 10.7L17.9 10.7L17.3 10.4L14.9 10.4L14.5 10.6L13.4 9.4L13.4 9.1L13.7 8.7L13.7 8.4L14.8 6.4L15.4 5.8L15.5 5.6L15.6 5.6L16.5 4.9L16.9 4.8ZM11.5 10.5L12.6 10.4L13.2 10.7L13.7 11.6L13.7 12.6L13.4 13.2L12.6 13.7L11.6 13.7L11.3 13.6L10.6 12.9L10.4 12.6L10.4 11.6L10.6 11.3L11.3 10.6L11.5 10.5ZM2.3 12.8L3.6 12.7L3.8 12.8L4.8 13.0L4.9 13.1L5.3 13.1L5.8 13.4L6.3 13.4L6.4 13.6L6.9 13.6L7.1 13.7L9.3 13.7L9.4 13.6L9.8 13.7L10.7 14.7L10.7 15.0L10.1 16.2L10.0 16.8L9.7 17.1L9.5 17.5L8.6 18.7L8.4 18.7L7.9 19.1L7.4 19.3L7.2 19.4L5.4 19.4L3.3 18.4L2.2 17.3L1.4 15.9L1.4 15.6L1.3 15.5L1.3 14.3L1.4 14.1L1.4 13.8L1.7 13.2L2.3 12.8ZM14.6 13.5L15.0 13.4L15.1 13.6L15.5 13.6L17.7 14.8L18.7 15.6L18.7 15.8L19.1 16.2L19.3 16.8L19.4 17.0L19.4 18.8L18.7 20.4L18.4 20.7L18.4 20.9L17.1 22.1L15.6 22.9L14.3 22.9L14.1 22.7L13.8 22.7L13.2 22.4L12.7 21.8L12.7 20.5L12.8 20.4L13.0 19.4L13.1 19.2L13.1 18.9L13.3 18.8L13.3 18.5L13.6 17.9L13.6 17.4L13.7 17.3L13.7 14.4L14.6 13.5Z"
          />
        </svg>
      );

    case "fuel":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Fuel dispenser pump matching reference media_1793614011839_b1404cfe.png */}
          <rect x="2" y="2" width="16" height="1.8" rx="0.3" />
          <rect x="3.8" y="3.8" width="1.6" height="3" />
          <rect x="14.6" y="3.8" width="1.6" height="3" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.2 6.8h13.6a0.5 0.5 0 0 1 0.5 0.5v13.2h-14.6V7.3a0.5 0.5 0 0 1 0.5-0.5Zm1.8 2h10v4h-10V8.8Zm1.2 5.5h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm-5.6 2.5h1.5v1.5H5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Z"
          />
          <rect x="2" y="20.5" width="16" height="1.8" rx="0.3" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M17.3 8.5h1.8v8.2a2 2 0 0 0 2 2h0.9v-1.8H21a0.5 0.5 0 0 1-.5-.5V8.5a1.5 1.5 0 0 0-1.2-1.5l-2-0.8V8.5Z"
          />
          <polygon points="16.8,5.2 18.2,3.8 20.2,5.8 18.8,7.2" />
        </svg>
      );

    case "settings":
    case "cog":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 ${className}`}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z" />
          <path d="M12 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
          <path d="M12 2v2" />
          <path d="M12 20v2" />
          <path d="m4.93 4.93 1.41 1.41" />
          <path d="m17.66 17.66 1.41 1.41" />
          <path d="M2 12h2" />
          <path d="M20 12h2" />
          <path d="m6.34 17.66-1.41 1.41" />
          <path d="m19.07 4.93-1.41 1.41" />
        </svg>
      );

    case "shield-check":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      );

    case "clock":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      );

    case "calendar":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="18" height="18" x="3" y="4" rx="2" />
          <line x1="16" x2="16" y1="2" y2="6" />
          <line x1="8" x2="8" y1="2" y2="6" />
          <line x1="3" x2="21" y1="10" y2="10" />
        </svg>
      );

    case "map-pin":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
          <circle cx="12" cy="10" r="3" />
        </svg>
      );

    case "plane":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
        </svg>
      );

    case "user":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );

    case "star":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      );

    case "search":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );

    case "info":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4" />
          <path d="M12 8h.01" />
        </svg>
      );

    case "zap":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.7}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      );

    case "arrow-right":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M5 12h14" />
          <path d="m12 5 7 7-7 7" />
        </svg>
      );

    case "arrow-left":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m12 19-7-7 7-7" />
          <path d="M19 12H5" />
        </svg>
      );

    case "lock":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      );

    case "eye":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );

    case "eye-off":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m2 2 20 20" />
          <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
          <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
          <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
        </svg>
      );

    case "layout-dashboard":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="7" height="9" x="3" y="3" rx="1" />
          <rect width="7" height="5" x="14" y="3" rx="1" />
          <rect width="7" height="9" x="14" y="12" rx="1" />
          <rect width="7" height="5" x="3" y="16" rx="1" />
        </svg>
      );

    case "trending-up":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
          <polyline points="16 7 22 7 22 13" />
        </svg>
      );

    case "bell":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );

    case "filter":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
        </svg>
      );

    case "download":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
          <polyline points="7 10 12 15 17 10" />
          <line x1="12" x2="12" y1="15" y2="3" />
        </svg>
      );

    case "plus":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
      );

    case "trash":
    case "trash-2":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M3 6h18" />
          <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
          <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
          <line x1="10" x2="10" y1="11" y2="17" />
          <line x1="14" x2="14" y1="11" y2="17" />
        </svg>
      );

    case "tag":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 2H2v10l9.29 9.29c.94.94 2.48.94 3.42 0l6.58-6.58c.94-.94.94-2.48 0-3.42L12 2Z" />
          <path d="M7 7h.01" />
        </svg>
      );

    case "building-2":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" />
          <path d="M6 12H4a2 2 0 0 0-2 2v8h4" />
          <path d="M18 9h2a2 2 0 0 1 2 2v11h-4" />
          <path d="M10 6h4" />
          <path d="M10 10h4" />
          <path d="M10 14h4" />
          <path d="M10 18h4" />
        </svg>
      );

    case "layers":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      );

    case "external-link":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M15 3h6v6" />
          <path d="M10 14 21 3" />
          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
        </svg>
      );

    case "image":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
          <circle cx="9" cy="9" r="2" />
          <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
        </svg>
      );

    case "car-seat":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Ergonomic contoured car seat bucket with headrest and runner */}
          <rect x="3.8" y="2" width="2.8" height="4.5" rx="1.4" transform="rotate(-12 5.2 4.25)" />
          <path d="M5.2 8.2c0.2-0.7 0.8-1.2 1.5-1.2h0.8c0.8 0 1.5 0.6 1.6 1.4l1.2 6.8c0.1 0.6 0.6 1 1.2 1h7.8c1.2 0 2.1 1 1.9 2.2l-0.3 1.2c-0.2 0.8-0.9 1.4-1.7 1.4H8.8c-1.2 0-2.3-0.7-2.7-1.8L4.2 9.8c-0.1-0.5 0.2-1.1 0.7-1.5l0.3-0.1Z" />
          <rect x="5.5" y="21.5" width="13" height="1.5" rx="0.75" />
        </svg>
      );

    case "transmission":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Gear shift selector matching reference media_1793614054228_7afec958.png */}
          <circle cx="3.8" cy="3.8" r="2.8" />
          <circle cx="3.8" cy="20.2" r="2.8" />
          <circle cx="12" cy="3.8" r="2.8" />
          <circle cx="12" cy="20.2" r="2.8" />
          <circle cx="20.2" cy="3.8" r="2.8" />
          <circle cx="12" cy="12" r="2.8" />
          <path d="M3.8 3.8v16.4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M12 3.8v16.4" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
          <path
            d="M3.8 12h11.4a5 5 0 0 0 5-5V3.8"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "meet-greet":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="9" cy="7" r="4" />
          <path d="M2 21v-2a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v2" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
          <path d="M21 21v-2a4 4 0 0 0-3-3.85" />
        </svg>
      );

    case "luggage":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Hatchback car rear with open trunk lid matching reference */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M5.5 1.5h13l-1.2 6.5h-1.8V4.5H8.5V8H6.7L5.5 1.5ZM8 3h8l0.6 3H7.4L8 3Z"
          />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M4.5 8h15l1.8 5v4.5a1.5 1.5 0 0 1-1.5 1.5H19v2a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1v-2H9v2a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-2h-0.8A1.5 1.5 0 0 1 2.7 17.5V13L4.5 8Zm1.5 2h12v5.5H6V10Zm-2 3.8h1.2v2.2H4v-2.2Zm14.8 0h1.2v2.2h-1.2v-2.2ZM4 17h16v1.2H4V17Z"
          />
        </svg>
      );

    case "ac":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Automotive AC Blower Fan with 4 curved blades and center hub cutout matching reference */}
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M8.5 0.2L9.9 0.1L10.1 0.2L10.9 0.4L11.6 0.8L11.7 0.8L12.2 1.4L12.5 2.0L12.5 2.3L12.7 2.4L12.7 3.6L12.5 3.8L12.4 4.8L12.2 4.9L12.2 5.3L11.9 5.8L11.9 6.3L11.6 6.9L11.6 7.6L11.5 7.8L11.5 8.6L11.6 8.7L11.7 9.2L12.1 9.2L12.4 9.0L12.5 8.4L13.0 7.6L13.0 7.4L13.9 5.7L15.5 4.1L16.4 3.7L16.8 3.7L17.0 3.5L18.6 3.5L18.8 3.7L19.2 3.7L20.1 4.1L20.4 4.1L21.5 4.9L21.6 4.9L22.9 6.1L22.9 6.3L23.5 7.1L23.8 7.6L23.9 8.4L24.1 8.6L24.1 9.9L23.9 10.1L23.8 10.9L23.3 11.6L23.3 11.7L23.0 12.1L22.8 12.1L22.2 12.5L21.9 12.5L21.8 12.7L20.7 12.7L20.5 12.5L20.0 12.5L19.8 12.4L19.4 12.4L19.2 12.2L18.9 12.2L18.3 11.9L17.9 11.9L17.3 11.6L16.5 11.6L16.4 11.5L15.5 11.5L15.3 11.6L14.9 11.7L14.9 12.1L15.1 12.4L15.5 12.4L16.4 12.8L16.6 12.8L17.3 13.1L17.5 13.4L18.0 13.6L18.3 13.9L18.5 13.9L20.0 15.5L20.5 16.4L20.5 16.8L20.6 17.0L20.6 18.6L20.5 18.8L20.5 19.2L20.3 19.4L20.3 19.6L20.0 20.1L19.9 20.7L19.6 21.0L19.3 21.6L18.0 22.9L17.9 22.9L17.1 23.5L16.5 23.8L16.2 23.8L16.0 23.9L15.6 23.9L15.5 24.1L14.3 24.1L14.1 23.9L13.2 23.8L12.6 23.3L12.5 23.3L12.1 23.0L12.1 22.8L11.6 22.2L11.6 21.9L11.5 21.8L11.5 20.7L11.6 20.5L11.8 19.4L11.9 19.2L11.9 18.9L12.2 18.3L12.2 17.9L12.4 17.7L12.4 17.4L12.5 17.3L12.5 16.6L12.7 16.5L12.7 15.5L12.5 15.3L12.5 14.9L11.9 15.0L10.9 17.5L10.6 17.9L10.3 18.5L9.7 19.0L9.7 19.2L9.4 19.3L8.4 20.2L7.8 20.5L7.4 20.5L7.2 20.6L5.6 20.6L5.4 20.5L4.5 20.3L3.0 19.6L1.3 18.0L1.3 17.9L0.7 17.1L0.4 16.5L0.4 16.2L0.2 16.0L0.2 15.6L0.1 15.5L0.1 14.3L0.2 14.1L0.4 13.2L0.8 12.6L0.8 12.5L1.2 12.1L1.4 12.1L2.0 11.6L2.3 11.6L2.4 11.5L3.6 11.5L3.8 11.6L4.8 11.8L4.9 11.9L5.3 11.9L5.8 12.2L6.3 12.2L6.9 12.5L7.6 12.5L7.8 12.7L8.7 12.7L8.9 12.5L9.2 12.5L9.2 12.0L9.0 11.8L8.7 11.8L7.8 11.3L7.5 11.3L6.9 11.0L6.6 10.7L6.1 10.6L5.7 10.1L5.6 10.1L4.3 8.9L3.7 7.8L3.7 7.4L3.5 7.2L3.5 5.6L3.7 5.4L3.7 4.9L4.9 2.5L6.1 1.3L7.1 0.8L7.4 0.5L7.6 0.5L8.1 0.2L8.5 0.2ZM8.5 1.4L10.1 1.3L10.9 1.7L11.5 2.4L11.5 3.6L11.3 3.8L11.2 4.8L10.9 5.4L10.9 5.8L10.7 6.0L10.7 6.3L10.4 6.9L10.4 9.3L10.6 9.6L9.4 10.7L9.1 10.7L8.7 10.4L8.4 10.4L6.4 9.4L5.2 8.1L4.7 7.2L4.7 5.6L4.9 5.4L5.0 4.7L5.5 3.8L5.8 3.4L5.8 3.3L6.9 2.2L8.5 1.4ZM16.9 4.8L18.8 4.7L18.9 4.9L19.2 4.9L20.9 5.8L22.1 7.1L22.9 8.6L22.9 9.9L22.7 10.1L22.7 10.4L22.4 10.9L22.2 11.2L21.6 11.5L20.5 11.5L20.4 11.3L19.4 11.2L18.8 10.9L18.3 10.9L18.1 10.7L17.9 10.7L17.3 10.4L14.9 10.4L14.5 10.6L13.4 9.4L13.4 9.1L13.7 8.7L13.7 8.4L14.8 6.4L15.4 5.8L15.5 5.6L15.6 5.6L16.5 4.9L16.9 4.8ZM11.5 10.5L12.6 10.4L13.2 10.7L13.7 11.6L13.7 12.6L13.4 13.2L12.6 13.7L11.6 13.7L11.3 13.6L10.6 12.9L10.4 12.6L10.4 11.6L10.6 11.3L11.3 10.6L11.5 10.5ZM2.3 12.8L3.6 12.7L3.8 12.8L4.8 13.0L4.9 13.1L5.3 13.1L5.8 13.4L6.3 13.4L6.4 13.6L6.9 13.6L7.1 13.7L9.3 13.7L9.4 13.6L9.8 13.7L10.7 14.7L10.7 15.0L10.1 16.2L10.0 16.8L9.7 17.1L9.5 17.5L8.6 18.7L8.4 18.7L7.9 19.1L7.4 19.3L7.2 19.4L5.4 19.4L3.3 18.4L2.2 17.3L1.4 15.9L1.4 15.6L1.3 15.5L1.3 14.3L1.4 14.1L1.4 13.8L1.7 13.2L2.3 12.8ZM14.6 13.5L15.0 13.4L15.1 13.6L15.5 13.6L17.7 14.8L18.7 15.6L18.7 15.8L19.1 16.2L19.3 16.8L19.4 17.0L19.4 18.8L18.7 20.4L18.4 20.7L18.4 20.9L17.1 22.1L15.6 22.9L14.3 22.9L14.1 22.7L13.8 22.7L13.2 22.4L12.7 21.8L12.7 20.5L12.8 20.4L13.0 19.4L13.1 19.2L13.1 18.9L13.3 18.8L13.3 18.5L13.6 17.9L13.6 17.4L13.7 17.3L13.7 14.4L14.6 13.5Z"
          />
        </svg>
      );

    case "gas-pump":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          {/* Fuel dispenser pump matching reference media_1793614011839_b1404cfe.png */}
          <rect x="2" y="2" width="16" height="1.8" rx="0.3" />
          <rect x="3.8" y="3.8" width="1.6" height="3" />
          <rect x="14.6" y="3.8" width="1.6" height="3" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M3.2 6.8h13.6a0.5 0.5 0 0 1 0.5 0.5v13.2h-14.6V7.3a0.5 0.5 0 0 1 0.5-0.5Zm1.8 2h10v4h-10V8.8Zm1.2 5.5h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm-5.6 2.5h1.5v1.5H5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Zm2.8 0h1.5v1.5h-1.5v-1.5Z"
          />
          <rect x="2" y="20.5" width="16" height="1.8" rx="0.3" />
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M17.3 8.5h1.8v8.2a2 2 0 0 0 2 2h0.9v-1.8H21a0.5 0.5 0 0 1-.5-.5V8.5a1.5 1.5 0 0 0-1.2-1.5l-2-0.8V8.5Z"
          />
          <polygon points="16.8,5.2 18.2,3.8 20.2,5.8 18.8,7.2" />
        </svg>
      );

    case "pencil":
    case "pen":
    case "edit":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`shrink-0 ${className}`}
          aria-hidden="true"
          {...props}
        >
          <path d="M17 3a2.85 2.85 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
          <path d="m15 5 4 4" />
        </svg>
      );

    case "phone":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      );

    case "slash":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M22 2 2 22" />
        </svg>
      );

    case "log-out":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
          <polyline points="16 17 21 12 16 7" />
          <line x1="21" x2="9" y1="12" y2="12" />
        </svg>
      );

    case "credit-card":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="20" height="14" x="2" y="5" rx="2" />
          <line x1="2" x2="22" y1="10" y2="10" />
        </svg>
      );

    case "mail":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );

    case "facebook":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
        </svg>
      );

    case "instagram":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.9}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
        </svg>
      );

    case "twitter":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      );

    case "linkedin":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
          <rect width="4" height="12" x="2" y="9" />
          <circle cx="4" cy="4" r="2" />
        </svg>
      );

    case "youtube":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="currentColor"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"
          />
        </svg>
      );

    case "folder":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z" />
        </svg>
      );

    case "alert-circle":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <line x1="12" x2="12" y1="8" y2="12" />
          <line x1="12" x2="12.01" y1="16" y2="16" />
        </svg>
      );

    case "plus-circle":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M8 12h8" />
          <path d="M12 8v8" />
        </svg>
      );

    case "arrow-down":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="M12 5v14" />
          <path d="m19 12-7 7-7-7" />
        </svg>
      );

    case "copy":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
          <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
        </svg>
      );

    case "home":
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          className={className}
          aria-hidden="true"
          {...props}
        >
          <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      );

    default:
      return null;
  }
}
