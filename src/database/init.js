import config from "../config/index.js";
import createLogger from "../logger/index.js";
import { initializeDatabase, openDatabase } from "./connection.js";

const logger = createLogger("database");
const db = await openDatabase(config.database.filename);

await initializeDatabase(db);
await db.close();

logger.info("database initialized", { filename: config.database.filename });
