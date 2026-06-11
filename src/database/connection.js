import fs from "node:fs/promises";
import path from "node:path";

import sqlite3 from "sqlite3";
import { open } from "sqlite";

const migrations = [
  `CREATE TABLE IF NOT EXISTS currencies (
    ticker TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS currency_prices (
    currency_ticker TEXT NOT NULL,
    symbol TEXT NOT NULL,
    price TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (currency_ticker, symbol),
    FOREIGN KEY (currency_ticker) REFERENCES currencies(ticker) ON DELETE CASCADE
  )`,
];

export async function openDatabase(filename) {
  if (filename !== ":memory:") {
    await fs.mkdir(path.dirname(filename), { recursive: true });
  }

  return open({
    filename,
    driver: sqlite3.Database,
  });
}

export async function initializeDatabase(db) {
  await db.exec("PRAGMA foreign_keys = ON");

  for (const migration of migrations) {
    await db.exec(migration);
  }
}

export async function runInTransaction(db, action) {
  await db.exec("BEGIN IMMEDIATE TRANSACTION");

  try {
    const result = await action();
    await db.exec("COMMIT");

    return result;
  } catch (error) {
    await db.exec("ROLLBACK");
    throw error;
  }
}
