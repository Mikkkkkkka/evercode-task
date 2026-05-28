import ExternalServiceError from "../errors/ExternalServiceError.js";
import createLogger from "../logger/index.js";

const DEFAULT_BASE_URL = "https://api.binance.com";
const DEFAULT_RETRIES = 3;
const DEFAULT_RETRY_DELAY_MS = 100;
const binanceLogger = createLogger("binance");

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function validateTickerPrices(data) {
  return (
    Array.isArray(data) &&
    data.every(
      (item) => typeof item?.symbol === "string" && typeof item?.price === "string"
    )
  );
}

export function createBinanceClient({
  fetchFn = fetch,
  baseUrl = DEFAULT_BASE_URL,
  retries = DEFAULT_RETRIES,
  retryDelayMs = DEFAULT_RETRY_DELAY_MS,
  logger = binanceLogger,
} = {}) {
  return {
    async listPrices() {
      let lastError;
      const url = new URL("/api/v3/ticker/price", baseUrl);

      for (let attempt = 1; attempt <= retries; attempt += 1) {
        try {
          logger.debug("requesting Binance ticker prices", { attempt, retries });

          const response = await fetchFn(url);

          if (!response.ok) {
            throw new Error(`Binance responded with status ${response.status}`);
          }

          const data = await response.json();

          if (!validateTickerPrices(data)) {
            throw new Error("Binance response has invalid format");
          }

          logger.info("received Binance ticker prices", {
            count: data.length,
            attempt,
          });

          return data;
        } catch (error) {
          lastError = error;
          logger.warn("failed to fetch Binance ticker prices", {
            error,
            attempt,
            retries,
          });

          if (attempt < retries) {
            logger.debug("retrying Binance ticker prices request", {
              nextAttempt: attempt + 1,
              retryDelayMs,
            });

            await wait(retryDelayMs);
          }
        }
      }

      logger.error("Binance ticker prices request failed after retries", {
        error: lastError,
        retries,
      });

      throw new ExternalServiceError("Failed to fetch prices from Binance", {
        cause: lastError,
      });
    },
  };
}

export default createBinanceClient;
