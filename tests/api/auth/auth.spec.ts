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
