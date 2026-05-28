import AppError from "./AppError.js";

class NotFoundError extends AppError {
  constructor(message, options = {}) {
    super(message, {
      code: "NOT_FOUND",
      ...options,
    });
  }
}

export default NotFoundError;
