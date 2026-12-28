function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Format JSON pada request body tidak valid.",
    });
  }

  if (err.name === "SequelizeUniqueConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Data sudah ada (duplikat).",
    });
  }

  if (err.name === "SequelizeForeignKeyConstraintError") {
    return res.status(409).json({
      success: false,
      message: "Data tidak bisa diproses karena masih berelasi dengan data lain.",
    });
  }

  if (err.name === "SequelizeValidationError") {
    return res.status(400).json({
      success: false,
      message: err.errors?.[0]?.message || "Validasi data gagal.",
    });
  }

  console.error("Unhandled error:", err);
  return res.status(err.statusCode || 500).json({
    success: false,
    message: err.statusCode ? err.message : "Terjadi kesalahan internal pada server.",
  });
}

module.exports = { notFoundHandler, errorHandler };