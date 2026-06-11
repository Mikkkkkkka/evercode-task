import "dotenv/config";

const config = {
  appName: "Evercode test task",
  auth: {
    token: process.env.AUTH_TOKEN,
  },
  logger: {
    level: "debug",
  },
  database: {
    filename: process.env.DATABASE_FILE || "data/app.sqlite",
  },
  settings: {
    schedulerInterval: 10_000,
  },
};

export default config;
