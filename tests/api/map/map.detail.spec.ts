import { expect, test } from "@playwright/test";

test.describe("Map site detail", () => {
  test("returns an existing heritage site", async ({ request }) => {
    const seedResponse = await request.post("/api/map/sites");
    expect([200, 201]).toContain(seedResponse.status());

    const response = await request.get("/api/map/getsite/1?sr_no=1");

    expect([200, 201]).toContain(response.status());
    const body = await response.json();
    expect(body).toMatchObject({
      success: true,
      message: "Site fetched successfully!",
      data: { sr_no: "1", name: "Ajanta Caves" },
    });
  });

  test("rejects an unknown heritage site serial number", async ({ request }) => {
    const response = await request.get("/api/map/getsite/999999?sr_no=999999");

    expect(response.status()).toBe(404);
    await expect(response.json()).resolves.toMatchObject({
      success: false,
      message: "Site not found!",
      statusCode: 404,
    });
  });
});
