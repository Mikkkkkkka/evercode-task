import { describe, expect, jest, test } from "@jest/globals";

import updateStoredPrices from "../src/services/priceUpdater.js";

describe("updateStoredPrices", () => {
  test("fetches Binance prices once and stores matches for all currencies", async () => {
    const currencyRepository = {
      list: jest.fn().mockResolvedValue([
        { name: "Bitcoin", ticker: "BTC" },
        { name: "Ethereum", ticker: "ETH" },
      ]),
      replacePrices: jest.fn().mockResolvedValue([]),
    };
    const binanceClient = {
      listPrices: jest.fn().mockResolvedValue([
        { symbol: "BTCUSDT", price: "68000.00000000" },
        { symbol: "ETHBTC", price: "0.05000000" },
        { symbol: "ETHUSDT", price: "3400.00000000" },
      ]),
    };

    await expect(
      updateStoredPrices({ currencyRepository, binanceClient })
    ).resolves.toEqual({ currencies: 2, prices: 4 });

    expect(binanceClient.listPrices).toHaveBeenCalledTimes(1);
    expect(currencyRepository.replacePrices).toHaveBeenNthCalledWith(1, "BTC", [
      { symbol: "BTCUSDT", price: "68000.00000000" },
      { symbol: "ETHBTC", price: "0.05000000" },
    ]);
    expect(currencyRepository.replacePrices).toHaveBeenNthCalledWith(2, "ETH", [
      { symbol: "ETHBTC", price: "0.05000000" },
      { symbol: "ETHUSDT", price: "3400.00000000" },
    ]);
  });

  test("skips Binance request when there are no currencies", async () => {
    const currencyRepository = {
      list: jest.fn().mockResolvedValue([]),
      replacePrices: jest.fn(),
    };
    const binanceClient = {
      listPrices: jest.fn(),
    };

    await expect(
      updateStoredPrices({ currencyRepository, binanceClient })
    ).resolves.toEqual({ currencies: 0, prices: 0 });

    expect(binanceClient.listPrices).not.toHaveBeenCalled();
    expect(currencyRepository.replacePrices).not.toHaveBeenCalled();
  });
});
