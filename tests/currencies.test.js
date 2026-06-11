import { afterEach, beforeEach, describe, expect, jest, test } from "@jest/globals";
import request from "supertest";

import { createApp } from "../src/app.js";
import createCurrencySqliteRepository from "../src/repositories/currencySqliteRepository.js";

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

function authorized(requestBuilder) {
  return requestBuilder.set("Authorization", `Bearer ${AUTH_TOKEN}`);
}

describe("currency CRUD API", () => {
  let app;
  let currencyRepository;

  beforeEach(async () => {
    currencyRepository = createCurrencySqliteRepository({ filename: ":memory:" });
    await currencyRepository.ready;

    app = createApp({
      authToken: AUTH_TOKEN,
      authLogger: createMockLogger(),
      currencyRepository,
    });
  });

  afterEach(async () => {
    await currencyRepository.close();
  });

  test("returns 403 when token is missing", async () => {
    const response = await request(app).get("/currencies");

    expect(response.status).toBe(403);
  });

  test("creates currency", async () => {
    const response = await authorized(
      request(app).post("/currencies")
    ).send({
      name: "Bitcoin",
      ticker: "btc",
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      name: "Bitcoin",
      ticker: "BTC",
    });
  });

  test("returns validation error when payload is invalid", async () => {
    const response = await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "name and ticker are required" });
  });

  test("returns conflict when currency already exists", async () => {
    await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "BTC",
    });

    const response = await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "btc",
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({ error: "Currency already exists" });
  });

  test("returns currency list", async () => {
    await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "BTC",
    });
    await authorized(request(app).post("/currencies")).send({
      name: "Ethereum",
      ticker: "ETH",
    });

    const response = await authorized(request(app).get("/currencies"));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { name: "Bitcoin", ticker: "BTC" },
      { name: "Ethereum", ticker: "ETH" },
    ]);
  });

  test("returns currency by ticker", async () => {
    await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "BTC",
    });

    const response = await authorized(request(app).get("/currencies/btc"));

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ name: "Bitcoin", ticker: "BTC" });
  });

  test("returns 404 when currency does not exist", async () => {
    const response = await authorized(request(app).get("/currencies/BTC"));

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Currency not found" });
  });

  test("updates currency", async () => {
    await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "BTC",
    });

    const response = await authorized(request(app).put("/currencies/btc")).send({
      name: "Bitcoin updated",
      ticker: "BTC",
    });

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      name: "Bitcoin updated",
      ticker: "BTC",
    });
  });

  test("deletes currency", async () => {
    await authorized(request(app).post("/currencies")).send({
      name: "Bitcoin",
      ticker: "BTC",
    });

    const deleteResponse = await authorized(
      request(app).delete("/currencies/btc")
    );
    const getResponse = await authorized(request(app).get("/currencies/BTC"));

    expect(deleteResponse.status).toBe(204);
    expect(getResponse.status).toBe(404);
  });
});
