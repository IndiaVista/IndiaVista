import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";

test("user registration login profile and logout flow", async ({ request }) => {
  const uniqueId = randomUUID();
  const email = `e2e-${uniqueId}@example.gmail.com`;
  const password = "TestPassword123!";
  const fullName = "Playwright E2E User";

  const registerResponse = await request.post("/api/users/register", {
    data: { fullName, email, password },
  });
  const registerBody = await registerResponse.json();

  expect(registerResponse.status()).toBe(201);
  expect(registerBody).toMatchObject({
    success: true,
    message: "User registered successfully",
    data: { email, fullName },
  });

  const loginResponse = await request.post("/api/users/signin", {
    data: { email, password },
  });
  const loginBody = await loginResponse.json();

  expect(loginResponse.status()).toBe(200);
  expect(loginBody).toMatchObject({
    success: true,
    message: "User logged in successfully",
  });

  const accessToken = loginBody.data?.accessToken;
  expect(accessToken).toBeTruthy();

  const profileResponse = await request.get("/api/users/me", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const profileBody = await profileResponse.json();

  expect(profileResponse.status()).toBe(200);
  expect(profileBody).toMatchObject({
    success: true,
    message: "User data fetched successfully",
    data: { email, fullName },
  });

  const logoutResponse = await request.post("/api/users/logout", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const logoutBody = await logoutResponse.json();

  expect(logoutResponse.status()).toBe(200);
  expect(logoutBody).toMatchObject({
    success: true,
    message: "User logged Out",
  });

  console.log("Expected: register 201 -> login 200 -> me 200 -> logout 200");
  console.log("Actual:  ", {
    register: registerResponse.status(),
    login: loginResponse.status(),
    profile: profileResponse.status(),
    logout: logoutResponse.status(),
  });
});
