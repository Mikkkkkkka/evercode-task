import { describe, expect, jest, test } from "@jest/globals";
import express from "express";
import request from "supertest";

import createAuthMiddleware from "../src/middleware/auth.js";

const AUTH_TOKEN =
  "0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

function createMockLogger() {
  return {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}

function createProtectedApp(authToken = AUTH_TOKEN, logger = createMockLogger()) {
  const app = express();

  app.use(createAuthMiddleware(authToken, logger));
  app.get("/protected", (req, res) => {
    res.status(200).json({ ok: true });
  });

  return app;
}

describe("auth middleware", () => {
  test("returns 403 when authorization header is missing", async () => {
    const logger = createMockLogger();
    const response = await request(createProtectedApp(AUTH_TOKEN, logger)).get(
      "/protected"
    );

    expect(response.status).toBe(403);
    expect(logger.warn).toHaveBeenCalledWith(
      "attempted authorization with no header"
    );
  });

  test("returns 403 when token is invalid", async () => {
    const logger = createMockLogger();
    const response = await request(createProtectedApp(AUTH_TOKEN, logger))
      .get("/protected")
      .set("Authorization", `Bearer ${"a".repeat(64)}`);

    expect(response.status).toBe(403);
    expect(logger.warn).toHaveBeenCalledWith(
      "attempted authorization with invalid token"
    );
  });

  test("returns 403 when configured token is not a 64-symbol hash", async () => {
    const logger = createMockLogger();
    const response = await request(createProtectedApp("short-token", logger))
      .get("/protected")
      .set("Authorization", "Bearer short-token");

    expect(response.status).toBe(403);
    expect(logger.error).toHaveBeenCalledWith(
      "authorization token is not configured correctly"
    );
  });

  test("passes request when token is valid", async () => {
    const logger = createMockLogger();
    const response = await request(createProtectedApp(AUTH_TOKEN, logger))
      .get("/protected")
      .set("Authorization", `Bearer ${AUTH_TOKEN}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ ok: true });
    expect(logger.debug).toHaveBeenCalledWith(
      "successful authorization attempt"
    );
  });
});
