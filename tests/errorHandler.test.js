import { describe, expect, jest, test } from "@jest/globals";
import express from "express";
import request from "supertest";

import ValidationError from "../src/errors/ValidationError.js";
import createErrorHandler from "../src/middleware/errorHandler.js";

function createMockLogger() {
  return {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}

function createAppWithError(error, logger) {
  const app = express();

  app.get("/error", () => {
    throw error;
  });
  app.use(createErrorHandler(logger));

  return app;
}

describe("error handler", () => {
  test("logs app errors with warning level", async () => {
    const logger = createMockLogger();
    const error = new ValidationError("Invalid input");

    const response = await request(createAppWithError(error, logger)).get(
      "/error"
    );

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Invalid input" });
    expect(logger.warn).toHaveBeenCalledWith("Invalid input", {
      error,
      code: "VALIDATION_ERROR",
      status: 400,
    });
  });

  test("logs unknown errors with error level", async () => {
    const logger = createMockLogger();
    const error = new Error("Unexpected failure");

    const response = await request(createAppWithError(error, logger)).get(
      "/error"
    );

    expect(response.status).toBe(500);
    expect(response.body).toEqual({ error: "Internal server error" });
    expect(logger.error).toHaveBeenCalledWith("Unhandled application error", {
      error,
      status: 500,
    });
  });
});
