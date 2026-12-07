import { expect, test } from "@playwright/test";
import { registerAndLogin } from "../support/auth.js";

test.describe("Password positive API cases", () => {
  test("changes a registered user's password", async ({ request }) => {
    const user = await registerAndLogin(request);
    const newPassword = "NewTestPassword123!";

    const response = await request.post("/api/users/change-password", {
      data: {
        email: user.email,
        newPassword,
        confirmNewPassword: newPassword,
      },
    });
    const body = await response.json();

    expect(response.status()).toBe(200);
    expect(body).toMatchObject({
      success: true,
      message: "Password updated successfully",
    });

    const loginResponse = await request.post("/api/users/signin", {
      data: { email: user.email, password: newPassword },
    });

    expect(loginResponse.status()).toBe(200);
  });

  test("creates a password-reset request for a registered user", async ({ request }) => {
    const user = await registerAndLogin(request);

    const response = await request.post("/api/users/forget-password", {
      data: { email: user.email },
    });
    const body = await response.json();

    expect(body).toMatchObject({
      success: true,
      message: "Email Sent Successfully, Please Check Your Email to Continue Further",
    });
  });
});
