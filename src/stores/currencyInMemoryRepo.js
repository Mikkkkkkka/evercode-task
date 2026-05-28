function normalizeTicker(ticker) {
  return ticker.trim().toUpperCase();
}

export function createCurrencyInMemoryRepo() {
  const currencies = new Map();

  return {
    list() {
      return Array.from(currencies.values());
    },

    find(ticker) {
      return currencies.get(normalizeTicker(ticker)) ?? null;
    },

    create(currency) {
      const ticker = normalizeTicker(currency.ticker);

      if (currencies.has(ticker)) {
        return null;
      }

      const createdCurrency = {
        name: currency.name.trim(),
        ticker,
      };

      currencies.set(ticker, createdCurrency);

      return createdCurrency;
    },

    update(ticker, currency) {
      const normalizedTicker = normalizeTicker(ticker);

      if (!currencies.has(normalizedTicker)) {
        return null;
      }

      const updatedCurrency = {
        name: currency.name.trim(),
        ticker: normalizedTicker,
      };

      currencies.set(normalizedTicker, updatedCurrency);

      return updatedCurrency;
    },

    delete(ticker) {
      return currencies.delete(normalizeTicker(ticker));
    },
  };
}

export default createCurrencyInMemoryRepo;
