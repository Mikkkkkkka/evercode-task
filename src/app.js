import express from "express";

import createLogger from "./logger/index.js";

const app = express();
const logger = createLogger("http");

app.get("/status", (req, res) => {
  res.type("text").send("ok");
});

export default app;
