import config from "../config/index.js";
import createLogger from "../logger/index.js";

const TOKEN_PATTERN = /^[a-fA-F0-9]{64}$/;
const authLogger = createLogger("auth");

function extractBearerToken(headerValue) {
  if (!headerValue?.startsWith("Bearer ")) {
    return null;
  }

  return headerValue.slice("Bearer ".length);
}

export function createAuthMiddleware(authToken = config.auth.token, logger = authLogger) {
  return function authMiddleware(req, res, next) {
    const authorizationHeader = req.get("authorization");
    const requestToken = extractBearerToken(authorizationHeader);

    if (!authorizationHeader) {
      logger.warn("attempted authorization with no header");
      return res.sendStatus(403);
    }

    if (!requestToken) {
      logger.warn("attempted authorization with header of invalid format");
      return res.sendStatus(403);
    }

    if (!authToken || !TOKEN_PATTERN.test(authToken)) {
      logger.error("authorization token is not configured correctly");
      return res.sendStatus(403);
    }

    if (requestToken !== authToken) {
      logger.warn("attempted authorization with invalid token");
      return res.sendStatus(403);
    }

    logger.debug("successful authorization attempt");

    return next();
  };
}

export default createAuthMiddleware;
