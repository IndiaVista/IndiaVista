import { expect, test } from "@playwright/test";
import { registerAndLogin } from "../support/auth.js";

test.describe("Map positive API cases", () => {
  test("returns heritage site data", async ({ request }) => {
    const response = await request.get("/api/map/sites-data");
    const body = await response.json();

    expect(response.status()).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: "Data fetched successfully!",
      statusCode: 200,
    });
    expect(Array.isArray(body.data)).toBe(true);

    console.log("Expected: 201 with an array of heritage sites");
    console.log("Actual:  ", response.status(), body.data.length);
  });

  test("returns paginated heritage sites", async ({ request }) => {
    const response = await request.get("/api/map/getPaginatedSites?page=1&limit=5");
    const body = await response.json();

    expect(response.status()).toBe(201);
    expect(body).toMatchObject({
      success: true,
      message: "Data fetched successfully!",
      statusCode: 200,
    });
    expect(body.data).toMatchObject({
      totalSites: expect.any(Number),
      pagecount: expect.any(Number),
      result: expect.any(Array),
    });

    console.log("Expected: 201 with paginated site metadata and results");
    console.log("Actual:  ", response.status(), body.data);
  });

  test("seeds, saves, lists, and unsaves a heritage site", async ({ request }) => {
    const seedResponse = await request.post("/api/map/sites");
    expect([200, 201]).toContain(seedResponse.status());

    const user = await registerAndLogin(request);
    const headers = { Authorization: `Bearer ${user.accessToken}` };

    const saveResponse = await request.post("/api/map/save-site", {
      headers,
      data: { siteId: "1" },
    });
    const saveBody = await saveResponse.json();

    expect(saveResponse.status()).toBe(200);
    expect(saveBody.success).toBe(true);

    const savedResponse = await request.get("/api/users/saved-sites", { headers });
    const savedBody = await savedResponse.json();

    expect(savedResponse.status()).toBe(200);
    expect(savedBody.data).toEqual(
      expect.arrayContaining([expect.objectContaining({ sr_no: "1" })]),
    );

    const unsaveResponse = await request.put("/api/users/unsave-site", {
      headers,
      data: { sr_no: "1" },
    });

    expect(unsaveResponse.status()).toBe(200);
  });
});
