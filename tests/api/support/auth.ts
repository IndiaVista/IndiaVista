import { randomUUID } from "node:crypto";
import type { APIRequestContext } from "@playwright/test";

export interface TestUser {
  fullName: string;
  email: string;
  password: string;
  accessToken: string;
}

export async function registerAndLogin(request: APIRequestContext): Promise<TestUser> {
  const id = randomUUID();
  const fullName = "Playwright API User";
  const email = `api-${id}@example.test`;
  const password = "TestPassword123!";

  const registration = await request.post("/api/users/register", {
    data: { fullName, email, password },
  });

  if (registration.status() !== 201) {
    throw new Error(
      `Test user registration failed: ${registration.status()} ${await registration.text()}`,
    );
  }

  const login = await request.post("/api/users/signin", {
    data: { email, password },
  });
  const loginBody = await login.json();

  if (login.status() !== 200 || !loginBody.data?.accessToken) {
    throw new Error(
      `Test user login failed: ${login.status()} ${await login.text()}`,
    );
  }

  return { fullName, email, password, accessToken: loginBody.data.accessToken };
}
