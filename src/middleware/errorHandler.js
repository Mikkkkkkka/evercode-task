import AppError from "../errors/AppError.js";
import createLogger from "../logger/index.js";

const STATUS_BY_ERROR_CODE = {
  VALIDATION_ERROR: 400,
  NOT_FOUND: 404,
  CONFLICT: 409,
  EXTERNAL_SERVICE_ERROR: 502,
};

const errorLogger = createLogger("errors");

export function createErrorHandler(logger = errorLogger) {
  return function errorHandler(error, req, res, next) {
    if (error instanceof AppError) {
      const status = STATUS_BY_ERROR_CODE[error.code] ?? 500;

      logger.warn(error.message, {
        error,
        code: error.code,
        status,
      });

      return res.status(status).json({ error: error.message });
    }

    logger.error("Unhandled application error", { error, status: 500 });

    return res.status(500).json({ error: "Internal server error" });
  };
}

export default createErrorHandler;
