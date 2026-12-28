const express = require("express");
const router = express.Router();

const { verifyToken, requireRole } = require("../middleware/authMiddleware");
const authController = require("../controller/authController");
const kategoriController = require("../controller/kategoriController");
const dompetController = require("../controller/dompetController");
const transaksiController = require("../controller/transaksiController");
const ringkasanController = require("../controller/ringkasanController");
const anggaranController = require("../controller/anggaranController");
const targetController = require("../controller/targetController");

// Auth
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/refresh", authController.refresh);
router.post("/auth/logout", verifyToken, authController.logout);

// Kategori (GET semua role login, tulis khusus admin)
router.get("/kategori", verifyToken, kategoriController.getAll);
router.get("/kategori/:id", verifyToken, kategoriController.getById);
router.post("/kategori", verifyToken, requireRole("admin"), kategoriController.create);
router.put("/kategori/:id", verifyToken, requireRole("admin"), kategoriController.update);
router.delete("/kategori/:id", verifyToken, requireRole("admin"), kategoriController.remove);

// Dompet
router.get("/dompet", verifyToken, dompetController.getAll);
router.get("/dompet/:id", verifyToken, dompetController.getById);
router.post("/dompet", verifyToken, dompetController.create);
router.put("/dompet/:id", verifyToken, dompetController.update);
router.delete("/dompet/:id", verifyToken, dompetController.remove);

// Transaksi
router.get("/transaksi", verifyToken, transaksiController.getAll);
router.get("/transaksi/:id", verifyToken, transaksiController.getById);
router.post("/transaksi", verifyToken, transaksiController.create);
router.put("/transaksi/:id", verifyToken, transaksiController.update);
router.delete("/transaksi/:id", verifyToken, transaksiController.remove);

// Ringkasan
router.get("/ringkasan", verifyToken, ringkasanController.getRingkasan);

// Anggaran
router.get("/anggaran", verifyToken, anggaranController.getAll);
router.get("/anggaran/:id", verifyToken, anggaranController.getById);
router.post("/anggaran", verifyToken, anggaranController.create);
router.put("/anggaran/:id", verifyToken, anggaranController.update);
router.delete("/anggaran/:id", verifyToken, anggaranController.remove);

// Target Tabungan
router.get("/target", verifyToken, targetController.getAll);
router.get("/target/:id", verifyToken, targetController.getById);
router.post("/target", verifyToken, targetController.create);
router.put("/target/:id", verifyToken, targetController.update);
router.delete("/target/:id", verifyToken, targetController.remove);

module.exports = router;