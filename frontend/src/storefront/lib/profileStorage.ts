/**
 * Resilient localStorage management for user and company profiles.
 * Guarantees profile data (phone, address, names, etc.) is instantly preserved
 * in the browser across page reloads and portal navigation.
 */

export interface StoredProfileData {
  id?: string;
  phone?: string;
  companyName?: string;
  ownerName?: string;
  fullName?: string;
  name?: string;
  email?: string;
  address?: string;
  city?: string;
  country?: string;
  avatarUrl?: string;
}

const PROFILE_STORAGE_KEY = "revix_local_profile";
const PHONE_STORAGE_KEY = "revix_profile_phone";

export function getLocalProfileData(userId?: string): StoredProfileData {
  if (typeof window === "undefined") return {};
  try {
    const directPhone =
      localStorage.getItem(PHONE_STORAGE_KEY) ||
      localStorage.getItem("revix_user_phone") ||
      "";

    const userRaw = localStorage.getItem("revix_user");
    const parsedUser = userRaw ? (JSON.parse(userRaw) as StoredProfileData) : {};

    const profileRaw = localStorage.getItem(
      userId ? `${PROFILE_STORAGE_KEY}_${userId}` : PROFILE_STORAGE_KEY
    );
    const parsedProfile = profileRaw
      ? (JSON.parse(profileRaw) as StoredProfileData)
      : {};

    return {
      ...parsedUser,
      ...parsedProfile,
      phone: directPhone || parsedProfile.phone || parsedUser.phone || "",
    };
  } catch {
    return {};
  }
}

export function saveLocalProfileData(
  data: StoredProfileData,
  userId?: string
): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getLocalProfileData(userId);
    const merged: StoredProfileData = { ...existing, ...data };

    // 1. Dedicated profile storage
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(merged));
    if (userId) {
      localStorage.setItem(`${PROFILE_STORAGE_KEY}_${userId}`, JSON.stringify(merged));
    }

    // 2. Dedicated phone keys for immediate fallback
    if (data.phone !== undefined) {
      const cleanPhone = data.phone.trim();
      localStorage.setItem(PHONE_STORAGE_KEY, cleanPhone);
      localStorage.setItem("revix_user_phone", cleanPhone);
      if (userId) {
        localStorage.setItem(`revix_user_${userId}_phone`, cleanPhone);
      }
    }

    // 3. Keep revix_user in sync so Redux initial hydration and other pages read it
    const userRaw = localStorage.getItem("revix_user");
    if (userRaw) {
      const parsedUser = JSON.parse(userRaw) as StoredProfileData;
      const updatedUser = {
        ...parsedUser,
        ...merged,
      };
      localStorage.setItem("revix_user", JSON.stringify(updatedUser));
    }
  } catch {
    // Ignore storage quota or disabled localStorage exceptions
  }
}
