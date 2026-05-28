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

export function createCurrencyRouter(currencyInMemoryRepo) {
  const router = Router();

  router.get("/", (req, res) => {
    res.status(200).json(currencyInMemoryRepo.list());
  });

  router.get("/:ticker", (req, res) => {
    const currency = currencyInMemoryRepo.find(req.params.ticker);

    if (!currency) {
      throw new NotFoundError("Currency not found");
    }

    return res.status(200).json(currency);
  });

  router.post("/", (req, res) => {
    if (!validateCurrencyPayload(req.body)) {
      throw new ValidationError("name and ticker are required");
    }

    const currency = currencyInMemoryRepo.create(req.body);

    if (!currency) {
      throw new ConflictError("Currency already exists");
    }

    return res.status(201).json(currency);
  });

  router.put("/:ticker", (req, res) => {
    if (!validateCurrencyPayload(req.body)) {
      throw new ValidationError("name and ticker are required");
    }

    const currency = currencyInMemoryRepo.update(req.params.ticker, req.body);

    if (!currency) {
      throw new NotFoundError("Currency not found");
    }

    return res.status(200).json(currency);
  });

  router.delete("/:ticker", (req, res) => {
    const isDeleted = currencyInMemoryRepo.delete(req.params.ticker);

    if (!isDeleted) {
      throw new NotFoundError("Currency not found");
    }

    return res.sendStatus(204);
  });

  return router;
}

export default createCurrencyRouter;
