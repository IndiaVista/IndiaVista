import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { registerAndLogin } from "../support/auth.js";

test("creates lists fetches and deletes an itinerary", async ({ request }) => {
  const user = await registerAndLogin(request);
  const headers = { Authorization: `Bearer ${user.accessToken}` };
  const itineraryName = `API E2E ${randomUUID()}`;

  const createResponse = await request.post("/api/itinerary/create-Itinerary", {
    headers,
    data: { name: itineraryName, selectedPlaces: ["Ajanta Caves", "Ellora Caves"] },
  });
  const createBody = await createResponse.json();

  expect(createResponse.status()).toBe(201);
  expect(createBody).toMatchObject({
    success: true,
    message: "Itinerary created successfully!",
  });

  const itineraryId = createBody.data.iternary._id;
  expect(itineraryId).toBeTruthy();

  const listResponse = await request.get("/api/itinerary/user-itineraries", { headers });
  const listBody = await listResponse.json();

  expect(listResponse.status()).toBe(200);
  expect(listBody.data.itineraries).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ iternaryName: itineraryName }),
    ]),
  );

  const fetchResponse = await request.get(
    `/api/itinerary/get-Itinerary?name=${encodeURIComponent(itineraryName)}`,
    { headers },
  );
  const fetchBody = await fetchResponse.json();

  expect(fetchResponse.status()).toBe(200);
  expect(fetchBody.data.itinerary.iternaryName).toBe(itineraryName);

  const deleteResponse = await request.delete(`/api/itinerary/${itineraryId}`, {
    headers,
  });
  const deleteBody = await deleteResponse.json();

  expect(deleteResponse.status()).toBe(200);
  expect(deleteBody).toMatchObject({
    success: true,
    message: "Itinerary deleted successfully",
  });
});
