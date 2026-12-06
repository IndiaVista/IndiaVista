import { expect, test } from "@playwright/test";

test("health endpoint reports API and database readiness", async ({ request }) => {
  const response = await request.get("/health");
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/json");
  await expect(response).toBeOK();
  expect(body).toMatchObject({
    status: "ok",
    database: "connected",
  });

  console.log("Expected: status 200, body { status: 'ok', database: 'connected' }");
  console.log("Actual:  ", response.status(), body);
});
