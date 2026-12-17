import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ADMIN_RECOVERY_EMAIL,
  ADMIN_USER_ID,
  isAllowedRecoveryEmail,
  resetPasswordWithOtp,
  sendAdminPasswordResetOtp,
  verifyAdminCredentials,
} from "../adminAuth";

describe("adminAuth", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("authenticates the configured Admin ID and password and rejects invalid credentials", async () => {
    expect(await verifyAdminCredentials(ADMIN_USER_ID, "Super@1234$")).toBe(true);
    expect(await verifyAdminCredentials("WRONG", "Super@1234$")).toBe(false);
    expect(await verifyAdminCredentials("IMS9643", "WrongPass")).toBe(false);
  });

  it("sends password reset OTP only to rockpawanchauhan@gmail.com and resets password on verification", async () => {
    expect(isAllowedRecoveryEmail("other@gmail.com")).toBe(false);
    expect(isAllowedRecoveryEmail(ADMIN_RECOVERY_EMAIL)).toBe(true);

    const rejected = await sendAdminPasswordResetOtp("other@gmail.com");
    expect(rejected.ok).toBe(false);

    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ success: "true" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const sent = await sendAdminPasswordResetOtp(ADMIN_RECOVERY_EMAIL);
    expect(sent).toEqual({ ok: true });
    expect(fetchSpy).toHaveBeenCalledTimes(1);

    const [, init] = fetchSpy.mock.calls[0];
    const body = JSON.parse(String(init?.body)) as Record<string, string>;
    const otpMatch = body.message.match(/OTP is:\s*(\d{6})/);
    expect(otpMatch).not.toBeNull();
    const otp = otpMatch![1];

    const wrongOtp = await resetPasswordWithOtp("000000", "NewPass@99");
    expect(wrongOtp.ok).toBe(false);

    const reset = await resetPasswordWithOtp(otp, "NewPass@99");
    expect(reset).toEqual({ ok: true });
    expect(await verifyAdminCredentials("IMS9643", "Super@1234$")).toBe(false);
    expect(await verifyAdminCredentials("IMS9643", "NewPass@99")).toBe(true);
  });
});
