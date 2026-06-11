import { createApp } from "./app.js";
import createBinanceClient from "./clients/binanceClient.js";
import config from "./config/index.js";
import { scheduleTask } from "./core/scheduler.js";
import createLogger from "./logger/index.js";
import createCurrencySqliteRepository from "./repositories/currencySqliteRepository.js";
import updateStoredPrices from "./services/priceUpdater.js";

const appLogger = createLogger("app");
const currencyRepository = createCurrencySqliteRepository();
const binanceClient = createBinanceClient();
const app = createApp({ currencyRepository });
const port = process.env.PORT || 3000;

appLogger.info("server started");

scheduleTask(
  "update-prices",
  config.settings.schedulerInterval,
  ({ logger }) =>
    updateStoredPrices({
      currencyRepository,
      binanceClient,
      logger,
    }),
  { logger: createLogger("scheduler") }
);

app.listen(port, () => {
  appLogger.info(`Server is listening on port ${port}`);
});
