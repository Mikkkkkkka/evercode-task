import { Router } from "express";

import ConflictError from "../errors/ConflictError.js";
import NotFoundError from "../errors/NotFoundError.js";
import ValidationError from "../errors/ValidationError.js";

function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function validateCurrencyPayload(payload) {
  return isNonEmptyString(payload?.name) && isNonEmptyString(payload?.ticker);
}

export function createCurrencyRouter(currencyRepository) {
  const router = Router();

  router.get("/", async (req, res) => {
    res.status(200).json(await currencyRepository.list());
  });

  router.get("/:ticker", async (req, res) => {
    const currency = await currencyRepository.find(req.params.ticker);

    if (!currency) {
      throw new NotFoundError("Currency not found");
    }

    return res.status(200).json(currency);
  });

  router.post("/", async (req, res) => {
    if (!validateCurrencyPayload(req.body)) {
      throw new ValidationError("name and ticker are required");
    }

    const currency = await currencyRepository.create(req.body);

    if (!currency) {
      throw new ConflictError("Currency already exists");
    }

    return res.status(201).json(currency);
  });

  router.put("/:ticker", async (req, res) => {
    if (!validateCurrencyPayload(req.body)) {
      throw new ValidationError("name and ticker are required");
    }

    const currency = await currencyRepository.update(req.params.ticker, req.body);

    if (!currency) {
      throw new NotFoundError("Currency not found");
    }

    return res.status(200).json(currency);
  });

  router.delete("/:ticker", async (req, res) => {
    const isDeleted = await currencyRepository.delete(req.params.ticker);

    if (!isDeleted) {
      throw new NotFoundError("Currency not found");
    }

    return res.sendStatus(204);
  });

  return router;
}

export default createCurrencyRouter;
