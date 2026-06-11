export async function updateStoredPrices({
  currencyRepository,
  binanceClient,
  logger,
}) {
  const currencies = await currencyRepository.list();

  if (currencies.length === 0) {
    logger?.info("price update skipped: no currencies");
    return { currencies: 0, prices: 0 };
  }

  const prices = await binanceClient.listPrices();
  let storedPrices = 0;

  for (const currency of currencies) {
    const matchingPrices = prices.filter((price) =>
      price.symbol.includes(currency.ticker)
    );

    await currencyRepository.replacePrices(currency.ticker, matchingPrices);
    storedPrices += matchingPrices.length;
  }

  logger?.info("price update finished", {
    currencies: currencies.length,
    prices: storedPrices,
  });

  return { currencies: currencies.length, prices: storedPrices };
}

export default updateStoredPrices;
