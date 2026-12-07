import { expect, test } from "@playwright/test";

test("event lookup returns a successful response", async ({ request }) => {
  const response = await request.get("/api/events/findEvent?date=2099-12-31");
  const body = await response.json();

  expect(response.status()).toBe(201);
  expect(body).toMatchObject({
    success: true,
    statusCode: 200,
  });

  console.log("Expected: 201 with a successful event lookup envelope");
  console.log("Actual:  ", response.status(), body);
});

test("saves and retrieves an event", async ({ request }) => {
  const date = "2099-12-31";
  const saveResponse = await request.post("/api/events/saveEventData", {
    data: {
      [date]: {
        event: "Playwright Test Event",
        type: "Testing",
        extras: "Automated test",
        region: "Test Region",
        religion: "Test",
        festive_type: "Test Festival",
        description: "Created by the API positive suite",
      },
    },
  });
  const saveBody = await saveResponse.json();

  expect(saveResponse.status()).toBe(201);
  expect(saveBody).toMatchObject({
    success: true,
    message: "Data saved successfully!",
  });

  const lookupResponse = await request.get(`/api/events/findEvent?date=${date}`);
  const lookupBody = await lookupResponse.json();

  expect(lookupResponse.status()).toBe(201);
  expect(lookupBody.data).toMatchObject({
    date,
    event: "Playwright Test Event",
  });
});
