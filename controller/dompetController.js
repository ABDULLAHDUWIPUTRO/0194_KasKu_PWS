const { Op } = require("sequelize");
const db = require("../models");
const {
  cleanString,
  parsePositiveInt,
  parseNonNegativeNumber,
} = require("../utils/validator");

async function getAll(req, res, next) {
  try {
    const q = cleanString(req.query.q);
    const where = { user_id: req.user.id };
    if (q) {
      where.nama = { [Op.iLike]: `%${q}%` };
    }

    const data = await db.Dompet.findAll({
      where,
      order: [["id", "DESC"]],
    });

    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID dompet tidak valid." });
    }

    const dompet = await db.Dompet.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    return res.status(200).json({ success: true, data: dompet });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const nama = cleanString(req.body.nama);
    const saldo = parseNonNegativeNumber(req.body.saldo ?? 0);

    if (!nama) {
      return res.status(400).json({ success: false, message: "Nama dompet wajib diisi." });
    }
    if (saldo === null) {
      return res.status(400).json({
        success: false,
        message: "Saldo harus berupa angka >= 0.",
      });
    }

    const data = await db.Dompet.create({
      user_id: req.user.id,
      nama,
      saldo,
    });

    return res.status(201).json({
      success: true,
      message: "Dompet berhasil ditambahkan.",
      data,
    });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID dompet tidak valid." });
    }

    const dompet = await db.Dompet.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    const nama = cleanString(req.body.nama);
    const saldo = parseNonNegativeNumber(req.body.saldo);

    if (!nama) {
      return res.status(400).json({ success: false, message: "Nama dompet wajib diisi." });
    }
    if (saldo === null) {
      return res.status(400).json({
        success: false,
        message: "Saldo harus berupa angka >= 0.",
      });
    }

    await dompet.update({ nama, saldo });
    return res.status(200).json({
      success: true,
      message: "Dompet berhasil diperbarui.",
      data: dompet,
    });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID dompet tidak valid." });
    }

    const dompet = await db.Dompet.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    await dompet.destroy();
    return res.status(200).json({
      success: true,
      message: "Dompet berhasil dihapus.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };