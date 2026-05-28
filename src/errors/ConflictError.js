import AppError from "./AppError.js";

class ConflictError extends AppError {
  constructor(message, options = {}) {
    super(message, {
      code: "CONFLICT",
      ...options,
    });
  }
}

export default ConflictError;
