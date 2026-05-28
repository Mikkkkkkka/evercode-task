import express from "express";

import createLogger from "./logger/index.js";
import createAuthMiddleware from "./middleware/auth.js";

const app = express();
const logger = createLogger("http");

app.get("/status", (req, res) => {
  res.type("text").send("ok");
});

app.use(createAuthMiddleware());

export default app;
