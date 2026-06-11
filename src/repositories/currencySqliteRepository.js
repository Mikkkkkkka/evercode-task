import config from "../config/index.js";
import {
  initializeDatabase,
  openDatabase,
  runInTransaction,
} from "../database/connection.js";

function normalizeTicker(ticker) {
  return ticker.trim().toUpperCase();
}

function mapCurrency(row) {
  if (!row) {
    return null;
  }

  return {
    name: row.name,
    ticker: row.ticker,
  };
}

function mapPrice(row) {
  return {
    symbol: row.symbol,
    price: row.price,
  };
}

export function createCurrencySqliteRepository({
  filename = config.database.filename,
  db,
  initialize = true,
} = {}) {
  let dbPromise;
  let readyPromise;

  function getDatabase() {
    if (!dbPromise) {
      dbPromise = db ? Promise.resolve(db) : openDatabase(filename);
    }

    return dbPromise;
  }

  function getReadyDatabase() {
    if (!readyPromise) {
      readyPromise = getDatabase().then(async (database) => {
        if (initialize) {
          await initializeDatabase(database);
        }

        return database;
      });
    }

    return readyPromise;
  }

  return {
    get ready() {
      return getReadyDatabase();
    },

    async close() {
      if (!dbPromise) {
        return;
      }

      const database = await dbPromise;
      await database.close();
    },

    async list() {
      const database = await getReadyDatabase();
      const rows = await database.all(
        "SELECT name, ticker FROM currencies ORDER BY rowid ASC"
      );

      return rows.map(mapCurrency);
    },

    async find(ticker) {
      const database = await getReadyDatabase();
      const row = await database.get(
        "SELECT name, ticker FROM currencies WHERE ticker = ?",
        normalizeTicker(ticker)
      );

      return mapCurrency(row);
    },

    async create(currency) {
      const database = await getReadyDatabase();
      const createdCurrency = {
        name: currency.name.trim(),
        ticker: normalizeTicker(currency.ticker),
      };

      return runInTransaction(database, async () => {
        const result = await database.run(
          "INSERT OR IGNORE INTO currencies (name, ticker) VALUES (?, ?)",
          createdCurrency.name,
          createdCurrency.ticker
        );

        if (result.changes === 0) {
          return null;
        }

        return createdCurrency;
      });
    },

    async update(ticker, currency) {
      const database = await getReadyDatabase();
      const normalizedTicker = normalizeTicker(ticker);
      const updatedCurrency = {
        name: currency.name.trim(),
        ticker: normalizedTicker,
      };

      return runInTransaction(database, async () => {
        const result = await database.run(
          `UPDATE currencies
           SET name = ?, updated_at = CURRENT_TIMESTAMP
           WHERE ticker = ?`,
          updatedCurrency.name,
          normalizedTicker
        );

        if (result.changes === 0) {
          return null;
        }

        return updatedCurrency;
      });
    },

    async delete(ticker) {
      const database = await getReadyDatabase();
      const result = await runInTransaction(database, () =>
        database.run(
          "DELETE FROM currencies WHERE ticker = ?",
          normalizeTicker(ticker)
        )
      );

      return result.changes > 0;
    },

    async replacePrices(ticker, prices) {
      const database = await getReadyDatabase();
      const normalizedTicker = normalizeTicker(ticker);

      return runInTransaction(database, async () => {
        const currency = await database.get(
          "SELECT ticker FROM currencies WHERE ticker = ?",
          normalizedTicker
        );

        if (!currency) {
          return null;
        }

        await database.run(
          "DELETE FROM currency_prices WHERE currency_ticker = ?",
          normalizedTicker
        );

        for (const price of prices) {
          await database.run(
            `INSERT INTO currency_prices (currency_ticker, symbol, price)
             VALUES (?, ?, ?)`,
            normalizedTicker,
            price.symbol,
            price.price
          );
        }

        return prices.map((price) => ({
          symbol: price.symbol,
          price: price.price,
        }));
      });
    },

    async listPrices(ticker) {
      const database = await getReadyDatabase();
      const rows = await database.all(
        `SELECT symbol, price
         FROM currency_prices
         WHERE currency_ticker = ?
         ORDER BY symbol ASC`,
        normalizeTicker(ticker)
      );

      return rows.map(mapPrice);
    },
  };
}

export default createCurrencySqliteRepository;
