import express from "express";

import config from "./config/index.js";
import createLogger from "./logger/index.js";
import createAuthMiddleware from "./middleware/auth.js";
import createErrorHandler from "./middleware/errorHandler.js";
import createCurrencyRouter from "./routes/currencies.js";
import createCurrencyInMemoryRepo from "./stores/currencyInMemoryRepo.js";

export function createApp({
  authToken = config.auth.token,
  authLogger,
  errorLogger,
  currencyInMemoryRepo = createCurrencyInMemoryRepo(),
} = {}) {
  const app = express();
  const logger = createLogger("http");

  app.use(express.json());

  app.get("/status", (req, res) => {
    logger.info("status check requested");

    res.type("text").send("ok");
  });

  app.use(createAuthMiddleware(authToken, authLogger));
  app.use("/currencies", createCurrencyRouter(currencyInMemoryRepo));
  app.use(createErrorHandler(errorLogger));

  return app;
}

const app = createApp();

export default app;
