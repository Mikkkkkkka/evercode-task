import { afterEach, beforeEach, describe, expect, test } from "@jest/globals";

import createCurrencySqliteRepository from "../src/repositories/currencySqliteRepository.js";

describe("currency SQLite repository", () => {
  let repository;

  beforeEach(async () => {
    repository = createCurrencySqliteRepository({ filename: ":memory:" });
    await repository.ready;
  });

  afterEach(async () => {
    await repository.close();
  });

  test("stores and reads currencies from SQLite", async () => {
    await repository.create({ name: "Bitcoin", ticker: "btc" });
    await repository.create({ name: "Ethereum", ticker: "ETH" });

    await expect(repository.list()).resolves.toEqual([
      { name: "Bitcoin", ticker: "BTC" },
      { name: "Ethereum", ticker: "ETH" },
    ]);
    await expect(repository.find("btc")).resolves.toEqual({
      name: "Bitcoin",
      ticker: "BTC",
    });
  });

  test("returns null for duplicate creates and missing updates", async () => {
    await repository.create({ name: "Bitcoin", ticker: "BTC" });

    await expect(
      repository.create({ name: "Bitcoin duplicate", ticker: "btc" })
    ).resolves.toBeNull();
    await expect(
      repository.update("ETH", { name: "Ethereum", ticker: "ETH" })
    ).resolves.toBeNull();
  });

  test("updates and deletes inside repository transactions", async () => {
    await repository.create({ name: "Bitcoin", ticker: "BTC" });

    await expect(
      repository.update("btc", { name: "Bitcoin updated", ticker: "BTC" })
    ).resolves.toEqual({ name: "Bitcoin updated", ticker: "BTC" });
    await expect(repository.delete("btc")).resolves.toBe(true);
    await expect(repository.find("BTC")).resolves.toBeNull();
  });
});
