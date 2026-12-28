const db = require("../models");

async function connectDatabase() {
  await db.sequelize.authenticate();
  await db.sequelize.sync();
  console.log("Database PostgreSQL berhasil terhubung & disinkronkan.");
}

module.exports = connectDatabase;