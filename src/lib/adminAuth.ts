import { PROFILE } from "@/data/profile";
import { CONTACT_ENDPOINT } from "@/lib/contact";

export const ADMIN_USER_ID = "IMS9643";
export const ADMIN_RECOVERY_EMAIL = PROFILE.email;
/** SHA-256 hex digest of default password ("Super@1234$") with site salt */
const PASSWORD_SALT = "pawan-portfolio-admin-v1:";
const DEFAULT_PASSWORD_HASH = "917069780d8dbae2feaa57327cc59636e3e09433317b94b5e3a699c43f125a50";

const SESSION_KEY = "pawan_admin_session_v1";
const OVERRIDE_HASH_KEY = "pawan_admin_pw_hash_v1";
const OTP_STATE_KEY = "pawan_admin_otp_v1";
const OTP_TTL_MS = 10 * 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;

export interface StoredOtpChallenge {
  hash: string;
  expiresAt: number;
  attempts: number;
}

/** Deterministic SHA-256 hex hash using Web Crypto, with a tiny JS fallback for non-secure test contexts */
export const sha256Hex = async (plain: string): Promise<string> => {
  const input = `${PASSWORD_SALT}${plain}`;
  if (typeof globalThis.crypto?.subtle?.digest === "function") {
    const encoded = new TextEncoder().encode(input);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  throw new Error("Web Crypto subtle digest is required for authentication.");
};

const getActivePasswordHash = (): string => {
  try {
    return localStorage.getItem(OVERRIDE_HASH_KEY) || DEFAULT_PASSWORD_HASH;
  } catch {
    return DEFAULT_PASSWORD_HASH;
  }
};

export const verifyAdminCredentials = async (userId: string, password: string): Promise<boolean> => {
  if (userId.trim() !== ADMIN_USER_ID) return false;
  const candidate = await sha256Hex(password);
  return candidate === getActivePasswordHash();
};

export const isAdminAuthenticated = (): boolean => {
  try {
    return sessionStorage.getItem(SESSION_KEY) === ADMIN_USER_ID;
  } catch {
    return false;
  }
};

export const setAdminSession = (authenticated: boolean): void => {
  try {
    if (authenticated) sessionStorage.setItem(SESSION_KEY, ADMIN_USER_ID);
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore storage errors
  }
};

export const generateSixDigitOtp = (): string => {
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return String(100000 + (buf[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
};

export const isAllowedRecoveryEmail = (email: string): boolean =>
  email.trim().toLowerCase() === ADMIN_RECOVERY_EMAIL.toLowerCase();

/**
 * Generates a 6-digit OTP, stores its SHA-256 hash + 10-minute expiry locally, and dispatches the
 * OTP to rockpawanchauhan@gmail.com. Never returns or reveals the raw OTP in UI state.
 */
export const sendAdminPasswordResetOtp = async (
  emailInput: string,
): Promise<{ ok: true } | { ok: false; message: string }> => {
  if (!isAllowedRecoveryEmail(emailInput)) {
    return { ok: false, message: "Entered email does not match the registered admin recovery email." };
  }

  const otp = generateSixDigitOtp();
  const otpHash = await sha256Hex(`otp:${otp}`);

  try {
    const response = await fetch(CONTACT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        name: "Portfolio Admin Recovery",
        email: ADMIN_RECOVERY_EMAIL,
        _replyto: ADMIN_RECOVERY_EMAIL,
        _subject: `[Portfolio Admin] Your password reset OTP: ${otp}`,
        message: `Admin ID: ${ADMIN_USER_ID}\nYour 6-digit password reset OTP is: ${otp}\n\nThis OTP is valid for 10 minutes. If you did not request a reset, you can safely ignore this email.`,
        _template: "box",
      }),
    });

    if (!response.ok) {
      return { ok: false, message: "Could not send OTP right now. Please try again shortly." };
    }

    const data = (await response.json().catch(() => null)) as { success?: string | boolean; message?: string } | null;
    const delivered = Boolean(data && (data.success === "true" || data.success === true));
    if (!delivered) {
      const serverMsg = data?.message?.trim() ?? "";
      if (/activation/i.test(serverMsg)) {
        return {
          ok: false,
          message: `One-time email activation is pending in ${ADMIN_RECOVERY_EMAIL}. Please click 'Activate Form' in the FormSubmit email first, then request OTP again.`,
        };
      }
      return { ok: false, message: serverMsg || "Unable to deliver OTP email right now." };
    }

    const challenge: StoredOtpChallenge = {
      hash: otpHash,
      expiresAt: Date.now() + OTP_TTL_MS,
      attempts: 0,
    };
    sessionStorage.setItem(OTP_STATE_KEY, JSON.stringify(challenge));
    return { ok: true };
  } catch {
    return { ok: false, message: "Network error while sending OTP. Check your connection and try again." };
  }
};

export const resetPasswordWithOtp = async (
  otpInput: string,
  newPassword: string,
): Promise<{ ok: true } | { ok: false; message: string }> => {
  const cleanOtp = otpInput.replace(/\D/g, "");
  if (cleanOtp.length !== 6) {
    return { ok: false, message: "Enter the 6-digit OTP sent to your email." };
  }
  if (newPassword.length < 8) {
    return { ok: false, message: "New password must be at least 8 characters." };
  }

  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(OTP_STATE_KEY);
  } catch {
    raw = null;
  }
  if (!raw) {
    return { ok: false, message: "No active OTP request found. Request a new OTP first." };
  }

  const challenge = JSON.parse(raw) as StoredOtpChallenge;
  if (Date.now() > challenge.expiresAt) {
    sessionStorage.removeItem(OTP_STATE_KEY);
    return { ok: false, message: "OTP has expired. Please request a new one." };
  }
  if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
    sessionStorage.removeItem(OTP_STATE_KEY);
    return { ok: false, message: "Too many incorrect attempts. Please request a new OTP." };
  }

  const candidateHash = await sha256Hex(`otp:${cleanOtp}`);
  if (candidateHash !== challenge.hash) {
    challenge.attempts += 1;
    sessionStorage.setItem(OTP_STATE_KEY, JSON.stringify(challenge));
    return { ok: false, message: "Incorrect OTP. Check your inbox and try again." };
  }

  const nextPasswordHash = await sha256Hex(newPassword);
  localStorage.setItem(OVERRIDE_HASH_KEY, nextPasswordHash);
  sessionStorage.removeItem(OTP_STATE_KEY);
  return { ok: true };
};
