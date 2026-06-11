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

describe("GET /price", () => {
  let app;
  let currencyRepository;

  beforeEach(async () => {
    currencyRepository = createCurrencySqliteRepository({ filename: ":memory:" });
    await currencyRepository.ready;

    app = createApp({
      authToken: AUTH_TOKEN,
      authLogger: createMockLogger(),
      errorLogger: createMockLogger(),
      currencyRepository,
    });
  });

  afterEach(async () => {
    await currencyRepository.close();
  });

  test("returns 403 when token is missing", async () => {
    const response = await request(app).get("/price?currency=BTC");

    expect(response.status).toBe(403);
  });

  test("returns validation error when currency query is missing", async () => {
    const response = await authorized(request(app).get("/price"));

    expect(response.status).toBe(400);
    expect(response.body).toEqual({
      error: "currency query parameter is required",
    });
  });

  test("returns 404 when currency is not saved", async () => {
    const response = await authorized(request(app).get("/price?currency=BTC"));

    expect(response.status).toBe(404);
    expect(response.body).toEqual({ error: "Currency not found" });
  });

  test("returns prices saved in database", async () => {
    await currencyRepository.create({ name: "Bitcoin", ticker: "BTC" });
    await currencyRepository.replacePrices("BTC", [
      { symbol: "BTCUSDT", price: "68000.00000000" },
      { symbol: "ETHBTC", price: "0.05000000" },
    ]);

    const response = await authorized(request(app).get("/price?currency=btc"));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([
      { symbol: "BTCUSDT", price: "68000.00000000" },
      { symbol: "ETHBTC", price: "0.05000000" },
    ]);
  });

  test("does not call external services while handling price requests", async () => {
    await currencyRepository.create({ name: "Bitcoin", ticker: "BTC" });
    const listPrices = jest.fn();

    app = createApp({
      authToken: AUTH_TOKEN,
      authLogger: createMockLogger(),
      errorLogger: createMockLogger(),
      currencyRepository,
      binanceClient: { listPrices },
    });

    const response = await authorized(request(app).get("/price?currency=BTC"));

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
    expect(listPrices).not.toHaveBeenCalled();
  });
});
