import { expect, test } from "@playwright/test";

test("protected user profile rejects requests without authentication", async ({
  request,
}) => {
  const response = await request.get("/api/users/me");
  const body = await response.json();

  expect(response.status()).toBe(401);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(body).toMatchObject({
    success: false,
    message: "Unauthorized request - No Token Found",
    statusCode: 401,
  });

  console.log("Expected: status 401, unauthorized with no token");
  console.log("Actual:  ", response.status(), body);
});

test("login rejects a request without an email", async ({ request }) => {
  const response = await request.post("/api/users/signin", {
    data: { password: "TestPassword123!" },
  });
  const body = await response.json();

  expect(response.status()).toBe(400);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(body).toMatchObject({
    success: false,
    message: "email is required",
    statusCode: 400,
  });

  console.log("Expected: status 400, email is required");
  console.log("Actual:  ", response.status(), body);
});
