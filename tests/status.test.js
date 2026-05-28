import { describe, expect, test } from "@jest/globals";
import request from "supertest";

import app from "../src/app.js";

describe("GET /status", () => {
  test('returns "ok"', async () => {
    const response = await request(app).get("/status");

    expect(response.status).toBe(200);
    expect(response.text).toBe("ok");
  });
});
