import express from "express";
import swaggerUi from "swagger-ui-express";

import createBinanceClient from "./clients/binanceClient.js";
import config from "./config/index.js";
import openApiDocument from "./docs/openapi.js";
import createLogger from "./logger/index.js";
import createAuthMiddleware from "./middleware/auth.js";
import createErrorHandler from "./middleware/errorHandler.js";
import createCurrencySqliteRepository from "./repositories/currencySqliteRepository.js";
import createCurrencyRouter from "./routes/currencies.js";
import createPriceRouter from "./routes/price.js";

export function createApp({
  authToken = config.auth.token,
  authLogger,
  errorLogger,
  currencyRepository = createCurrencySqliteRepository(),
  binanceClient = createBinanceClient(),
} = {}) {
  const app = express();
  const logger = createLogger("http");

  app.use(express.json());
  app.use("/docs", swaggerUi.serve, swaggerUi.setup(openApiDocument));

  app.get("/status", (req, res) => {
    logger.info("status check requested");

    res.type("text").send("ok");
  });

  app.get("/openapi.json", (req, res) => {
    res.status(200).json(openApiDocument);
  });

  app.use(createAuthMiddleware(authToken, authLogger));
  app.use("/currencies", createCurrencyRouter(currencyRepository));
  app.use("/price", createPriceRouter(currencyRepository, binanceClient));
  app.use(createErrorHandler(errorLogger));

  return app;
}

const app = createApp();

export default app;
