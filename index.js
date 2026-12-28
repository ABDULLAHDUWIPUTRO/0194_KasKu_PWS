require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");
const { notFoundHandler, errorHandler } = require("./middleware/errorMiddleware");

const app = express();

app.use(cors());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true }));

// Health check & dokumentasi Swagger dapat diakses tanpa login dan tanpa menunggu koneksi DB.
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "KasKu PWS API berjalan. Buka /api-docs untuk dokumentasi Swagger UI.",
  });
});

app.get("/health", (req, res) => {
  res.json({ success: true, status: "ok" });
});

app.use(require("./docs/swagger"));

// Inisialisasi database lazily agar kompatibel dengan serverless Vercel.
let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        databasePromise = connectDatabase();
      }
      await databasePromise;
      databaseReady = true;
    }
    return next();
  } catch (error) {
    console.error("Database initialization failed:", error.message);
    databasePromise = null;
    return res.status(500).json({
      success: false,
      message: "Koneksi database gagal.",
    });
  }
});

app.use("/api", require("./routes/api"));

app.use(notFoundHandler);
app.use(errorHandler);

if (require.main === module && !process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server berjalan di http://localhost:${port}`);
    console.log(`Swagger UI: http://localhost:${port}/api-docs`);
  });
}

module.exports = app;