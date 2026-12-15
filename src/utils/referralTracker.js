const REFERRAL_STORAGE_KEY = "kiyoniReferredBy";
const REFERRAL_SESSION_KEY = "kiyoniReferralVisitLogged";

export const getDistributorSheetUrl = () =>
  import.meta.env.DISTRIBUTOR_SHEET_URL ||
  import.meta.env.VITE_DISTRIBUTOR_SHEET_URL ||
  "";

export const generateDistributorId = (name = "") => {
  const cleanPrefix = name
    .replace(/[^a-zA-Z]/g, "")
    .toUpperCase()
    .slice(0, 3)
    .padEnd(3, "K");
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  return `KIY-${cleanPrefix}${randomDigits}`;
};

export const buildReferralLink = (distributorId) => {
  if (typeof window === "undefined") return "";
  return `${window.location.origin}/?ref=${encodeURIComponent(distributorId)}`;
};

export const getStoredReferralId = () => {
  if (typeof window === "undefined") return "";
  try {
    return localStorage.getItem(REFERRAL_STORAGE_KEY) || "";
  } catch {
    return "";
  }
};

export const sendToGoogleSheet = async (payload) => {
  const sheetUrl = getDistributorSheetUrl();
  if (!sheetUrl) {
    console.warn("DISTRIBUTOR_SHEET_URL is not configured.");
    return false;
  }

  await fetch(sheetUrl, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain;charset=utf-8",
    },
    body: JSON.stringify(payload),
  });

  return true;
};

export const captureReferralFromUrl = async () => {
  if (typeof window === "undefined") return "";

  const searchParams = new URLSearchParams(window.location.search);
  let refCode = (searchParams.get("ref") || "").trim();

  if (!refCode && window.location.hash.includes("?")) {
    const hashQuery = window.location.hash.split("?")[1];
    refCode = (new URLSearchParams(hashQuery).get("ref") || "").trim();
  }

  if (!refCode) {
    return getStoredReferralId();
  }

  try {
    localStorage.setItem(REFERRAL_STORAGE_KEY, refCode);
  } catch {
    // Ignore storage errors
  }

  try {
    const alreadyLogged = sessionStorage.getItem(REFERRAL_SESSION_KEY);
    if (alreadyLogged !== refCode) {
      sessionStorage.setItem(REFERRAL_SESSION_KEY, refCode);
      await sendToGoogleSheet({
        recordType: "referral_visit",
        referredBy: refCode,
        landingUrl: window.location.href,
        userAgent: navigator.userAgent,
        visitedAt: new Date().toISOString(),
      });
    }
  } catch {
    // Ignore network/sessionStorage errors
  }

  return refCode;
};

