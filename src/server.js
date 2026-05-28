import app from "./app.js";
import config from "./config/index.js";
import { scheduleTask } from "./core/scheduler.js";
import createLogger from "./logger/index.js";

const appLogger = createLogger("app");
const port = process.env.PORT || 3000;

appLogger.info("server started");

scheduleTask(
  "running-task",
  config.settings.schedulerInterval,
  ({ requestId }) => {
    appLogger.info("running", { requestId });
  },
  { logger: createLogger("scheduler") }
);

app.listen(port, () => {
  appLogger.info(`Server is listening on port ${port}`);
});
