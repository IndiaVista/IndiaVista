import { expect, test } from "@playwright/test";

const missingFieldPayloads = [
  { fullName: "Test User", email: "missing-password@example.test" },
  { fullName: "Test User", password: "TestPassword123!" },
  { email: "missing-name@example.test", password: "TestPassword123!" },
];

for (const payload of missingFieldPayloads) {
  test(`registration rejects missing fields: ${JSON.stringify(payload)}`, async ({
    request,
  }) => {
    const response = await request.post("/api/users/register", {
      data: payload,
    });
    const body = await response.json();

    expect(response.status()).toBe(400);
    expect(response.headers()["content-type"]).toContain("application/json");

    expect(body).toMatchObject({
      success: false,
      message: "All fields are required",
      statusCode: 400,
    });

    console.log("Expected: status 400, all fields are required");
    console.log("Actual:  ", response.status(), body);
  });
}
