require("dotenv").config();

const useUrl = Boolean(process.env.POSTGRES_URL);

const urlConfig = {
  use_env_variable: "POSTGRES_URL",
  dialect: "postgres",
  logging: false,
  dialectOptions: {
    ssl: {
      require: true,
      rejectUnauthorized: false,
    },
  },
};

const localConfig = {
  username: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "kasku_pws",
  host: process.env.DB_HOST || "127.0.0.1",
  port: Number(process.env.DB_PORT) || 5432,
  dialect: "postgres",
  logging: false,
};

module.exports = {
  development: useUrl ? urlConfig : localConfig,
  test: useUrl ? urlConfig : localConfig,
  production: urlConfig,
};