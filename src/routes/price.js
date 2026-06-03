import { Router } from "express";

import NotFoundError from "../errors/NotFoundError.js";
import ValidationError from "../errors/ValidationError.js";

const TICKER_PATTERN = /^[A-Za-z0-9]{1,20}$/;

function normalizeTicker(ticker) {
  return ticker.trim().toUpperCase();
}

function isValidTicker(ticker) {
  return typeof ticker === "string" && TICKER_PATTERN.test(ticker.trim());
}

export function createPriceRouter(currencyRepository, binanceClient) {
  const router = Router();

  router.get("/", async (req, res) => {
    const { currency } = req.query;

    if (!isValidTicker(currency)) {
      throw new ValidationError("currency query parameter is required");
    }

    const ticker = normalizeTicker(currency);
    const savedCurrency = await currencyRepository.find(ticker);

    if (!savedCurrency) {
      throw new NotFoundError("Currency not found");
    }

    const prices = await binanceClient.listPrices();
    const matchedPrices = prices.filter((price) => price.symbol.includes(ticker));

    return res.status(200).json(matchedPrices);
  });

  return router;
}

export default createPriceRouter;
