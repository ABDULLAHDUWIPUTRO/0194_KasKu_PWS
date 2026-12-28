const { Op } = require("sequelize");
const db = require("../models");
const { cleanString, parsePositiveInt } = require("../utils/validator");

async function getAll(req, res, next) {
  try {
    const q = cleanString(req.query.q);
    const where = q
      ? {
          nama: { [Op.iLike]: `%${q}%` },
        }
      : {};

    const data = await db.Kategori.findAll({
      where,
      order: [["id", "ASC"]],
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
      return res.status(400).json({ success: false, message: "ID kategori tidak valid." });
    }

    const kategori = await db.Kategori.findByPk(id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    return res.status(200).json({ success: true, data: kategori });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const nama = cleanString(req.body.nama);
    const jenis = cleanString(req.body.jenis).toLowerCase();

    if (!nama) {
      return res.status(400).json({ success: false, message: "Nama kategori wajib diisi." });
    }
    if (!["pemasukan", "pengeluaran"].includes(jenis)) {
      return res.status(400).json({
        success: false,
        message: "Jenis harus 'pemasukan' atau 'pengeluaran'.",
      });
    }

    const data = await db.Kategori.create({ nama, jenis });
    return res.status(201).json({
      success: true,
      message: "Kategori berhasil ditambahkan.",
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
      return res.status(400).json({ success: false, message: "ID kategori tidak valid." });
    }

    const kategori = await db.Kategori.findByPk(id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    const nama = cleanString(req.body.nama);
    const jenis = cleanString(req.body.jenis).toLowerCase();

    if (!nama) {
      return res.status(400).json({ success: false, message: "Nama kategori wajib diisi." });
    }
    if (!["pemasukan", "pengeluaran"].includes(jenis)) {
      return res.status(400).json({
        success: false,
        message: "Jenis harus 'pemasukan' atau 'pengeluaran'.",
      });
    }

    await kategori.update({ nama, jenis });
    return res.status(200).json({
      success: true,
      message: "Kategori berhasil diperbarui.",
      data: kategori,
    });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID kategori tidak valid." });
    }

    const kategori = await db.Kategori.findByPk(id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    await kategori.destroy();
    return res.status(200).json({
      success: true,
      message: "Kategori berhasil dihapus.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };