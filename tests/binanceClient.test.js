import { describe, expect, jest, test } from "@jest/globals";

import ExternalServiceError from "../src/errors/ExternalServiceError.js";
import createBinanceClient from "../src/clients/binanceClient.js";

function createJsonResponse({ ok = true, status = 200, body = [] } = {}) {
  return {
    ok,
    status,
    json: jest.fn().mockResolvedValue(body),
  };
}

function createMockLogger() {
  return {
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  };
}

describe("binance client", () => {
  test("returns ticker prices", async () => {
    const logger = createMockLogger();
    const fetchFn = jest.fn().mockResolvedValue(
      createJsonResponse({
        body: [{ symbol: "BTCUSDT", price: "68000.00000000" }],
      })
    );
    const client = createBinanceClient({ fetchFn, retryDelayMs: 0, logger });

    await expect(client.listPrices()).resolves.toEqual([
      { symbol: "BTCUSDT", price: "68000.00000000" },
    ]);
    expect(fetchFn).toHaveBeenCalledWith(
      new URL("https://api.binance.com/api/v3/ticker/price")
    );
  });

  test("retries failed requests", async () => {
    const logger = createMockLogger();
    const networkError = new Error("Network error");
    const fetchFn = jest
      .fn()
      .mockRejectedValueOnce(networkError)
      .mockResolvedValue(
        createJsonResponse({
          body: [{ symbol: "BTCUSDT", price: "68000.00000000" }],
        })
      );
    const client = createBinanceClient({
      fetchFn,
      retries: 2,
      retryDelayMs: 0,
      logger,
    });

    await expect(client.listPrices()).resolves.toEqual([
      { symbol: "BTCUSDT", price: "68000.00000000" },
    ]);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  test("throws ExternalServiceError after all retries fail", async () => {
    const logger = createMockLogger();
    const fetchFn = jest
      .fn()
      .mockResolvedValue(createJsonResponse({ ok: false, status: 503 }));
    const client = createBinanceClient({
      fetchFn,
      retries: 2,
      retryDelayMs: 0,
      logger,
    });

    await expect(client.listPrices()).rejects.toBeInstanceOf(
      ExternalServiceError
    );
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  test("throws ExternalServiceError for invalid response format", async () => {
    const logger = createMockLogger();
    const fetchFn = jest.fn().mockResolvedValue(
      createJsonResponse({
        body: { symbol: "BTCUSDT", price: "68000.00000000" },
      })
    );
    const client = createBinanceClient({ fetchFn, retries: 1, logger });

    await expect(client.listPrices()).rejects.toBeInstanceOf(
      ExternalServiceError
    );
  });
});
