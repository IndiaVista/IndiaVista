import fs from "node:fs";
import path from "node:path";
import { expect, test } from "@playwright/test";
import { registerAndLogin } from "../support/auth.js";

function readTestEnvironment(): Record<string, string> {
  const envPath = path.join(process.cwd(), "server", ".env.test");
  if (!fs.existsSync(envPath)) return {};

  return Object.fromEntries(
    fs.readFileSync(envPath, "utf8")
      .split(/\r?\n/)
      .filter((line) => line.includes("=") && !line.trimStart().startsWith("#"))
      .map((line) => {
        const separator = line.indexOf("=");
        return [
          line.slice(0, separator).trim(),
          line.slice(separator + 1).trim(),
        ];
      }),
  );
}

const testEnvironment = readTestEnvironment();

test("returns the public gallery list", async ({ request }) => {
  const response = await request.get("/api/gallery/public");
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(Array.isArray(body)).toBe(true);

  console.log("Expected: 200 with a public gallery array");
  console.log("Actual:  ", response.status(), body.length);
});

test("returns gallery database counts", async ({ request }) => {
  const response = await request.get("/api/gallery/check");
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(body).toMatchObject({
    publicCount: expect.any(Number),
    totalCount: expect.any(Number),
  });
});

test("makes all gallery records public", async ({ request }) => {
  const response = await request.get("/api/gallery/make-public");
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(body).toMatchObject({
    message: "All media items set to public",
  });
});

test("returns the authenticated user gallery", async ({ request }) => {
  const user = await registerAndLogin(request);
  const response = await request.get("/api/gallery/user", {
    headers: { Authorization: `Bearer ${user.accessToken}` },
  });
  const body = await response.json();

  expect(response.status()).toBe(200);
  expect(Array.isArray(body)).toBe(true);
});

test("uploads updates and deletes gallery media", async ({ request }, testInfo) => {
  if (
    !testEnvironment.CLOUDINARY_CLOUD_NAME ||
    !testEnvironment.CLOUDINARY_API_KEY ||
    !testEnvironment.CLOUDINARY_API_SECRET ||
    testEnvironment.CLOUDINARY_CLOUD_NAME.startsWith("<")
  ) {
    testInfo.skip(true, "CLOUDINARY_* test credentials are not configured in server/.env.test");
  }

  const user = await registerAndLogin(request);
  const headers = { Authorization: `Bearer ${user.accessToken}` };

  const uploadResponse = await request.post("/api/gallery/upload", {
    headers,
    multipart: {
      title: "Playwright API fixture",
      description: "Automated gallery lifecycle test",
      location: "Test",
      isPublic: "false",
      media: {
        name: "playwright-test.png",
        mimeType: "image/png",
        buffer: Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
          "base64",
        ),
      },
    },
  });

  const uploadBody = await uploadResponse.json();
  console.log("Upload expected: 201; actual:", uploadResponse.status(), uploadBody);
  expect(uploadResponse.status()).toBe(201);
  const uploaded = uploadBody;
  expect(Array.isArray(uploaded)).toBe(true);
  expect(uploaded.length).toBeGreaterThan(0);

  const mediaId = uploaded[0]._id;

  const updateResponse = await request.put(`/api/gallery/${mediaId}`, {
    headers,
    multipart: {
      title: "Updated Playwright fixture",
      description: "Updated by API automation",
      location: "Test",
      isPublic: "true",
    },
  });

  expect(updateResponse.status()).toBe(200);
  const updated = await updateResponse.json();
  expect(updated).toMatchObject({
    _id: mediaId,
    title: "Updated Playwright fixture",
  });

  const deleteResponse = await request.delete(`/api/gallery/${mediaId}`, {
    headers,
  });

  expect(deleteResponse.status()).toBe(200);
  await expect(deleteResponse.json()).resolves.toMatchObject({
    message: "Media deleted successfully",
  });
});
