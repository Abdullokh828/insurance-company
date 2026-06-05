const fs = require("fs/promises");
const path = require("path");
const mysql = require("mysql2/promise");
require("dotenv").config();

async function runSql(connection, fileName) {
  const sql = await fs.readFile(path.join(__dirname, "..", "database", fileName), "utf8");
  const statements = sql
    .split(/;\s*(?:\r?\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await connection.query(statement);
  }
}

async function seed() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    multipleStatements: false
  });

  await runSql(connection, "schema.sql");
  await runSql(connection, "seed.sql");
  await connection.end();

  console.log("Database schema and seed data are ready.");
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
