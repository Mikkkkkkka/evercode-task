import AppError from "./AppError.js";

class ExternalServiceError extends AppError {
  constructor(message, options = {}) {
    super(message, {
      code: "EXTERNAL_SERVICE_ERROR",
      ...options,
    });
  }
}

export default ExternalServiceError;
