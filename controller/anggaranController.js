const { Op } = require("sequelize");
const db = require("../models");
const {
  cleanString,
  parsePositiveInt,
  parsePositiveNumber,
  parseNonNegativeNumber,
} = require("../utils/validator");

const anggaranInclude = [
  { model: db.Kategori, as: "kategori", attributes: ["id", "nama", "jenis"] },
];

async function getAll(req, res, next) {
  try {
    const q = cleanString(req.query.q);
    const where = { user_id: req.user.id };

    if (q) {
      where[Op.or] = [
        { bulan: { [Op.iLike]: `%${q}%` } },
        { "$kategori.nama$": { [Op.iLike]: `%${q}%` } },
      ];
    }

    const rows = await db.Anggaran.findAll({
      where,
      include: anggaranInclude,
      order: [["bulan", "DESC"], ["id", "DESC"]],
    });

    const data = rows.map((row) => ({
      ...row.toJSON(),
      nama_kategori: row.kategori?.nama || null,
    }));

    return res.status(200).json({ success: true, data });
  } catch (err) {
    return next(err);
  }
}

async function getById(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID anggaran tidak valid." });
    }

    const row = await db.Anggaran.findOne({
      where: { id, user_id: req.user.id },
      include: anggaranInclude,
    });
    if (!row) {
      return res.status(404).json({ success: false, message: "Anggaran tidak ditemukan." });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...row.toJSON(),
        nama_kategori: row.kategori?.nama || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const kategori_id = parsePositiveInt(req.body.kategori_id);
    const bulan = cleanString(req.body.bulan);
    const batas = parsePositiveNumber(req.body.batas);
    const terpakai = parseNonNegativeNumber(req.body.terpakai ?? 0);

    if (!kategori_id) {
      return res.status(400).json({ success: false, message: "kategori_id wajib valid." });
    }
    if (!/^\d{4}-\d{2}$/.test(bulan)) {
      return res.status(400).json({ success: false, message: "Format bulan harus YYYY-MM." });
    }
    if (batas === null) {
      return res.status(400).json({ success: false, message: "Batas anggaran harus > 0." });
    }
    if (terpakai === null) {
      return res.status(400).json({ success: false, message: "Nilai terpakai harus >= 0." });
    }

    const kategori = await db.Kategori.findByPk(kategori_id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    const created = await db.Anggaran.create({
      user_id: req.user.id,
      kategori_id,
      bulan,
      batas,
      terpakai,
    });

    const row = await db.Anggaran.findByPk(created.id, { include: anggaranInclude });
    return res.status(201).json({
      success: true,
      message: "Anggaran berhasil ditambahkan.",
      data: {
        ...row.toJSON(),
        nama_kategori: row.kategori?.nama || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID anggaran tidak valid." });
    }

    const anggaran = await db.Anggaran.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!anggaran) {
      return res.status(404).json({ success: false, message: "Anggaran tidak ditemukan." });
    }

    const kategori_id = parsePositiveInt(req.body.kategori_id);
    const bulan = cleanString(req.body.bulan);
    const batas = parsePositiveNumber(req.body.batas);
    const terpakai = parseNonNegativeNumber(req.body.terpakai ?? 0);

    if (!kategori_id) {
      return res.status(400).json({ success: false, message: "kategori_id wajib valid." });
    }
    if (!/^\d{4}-\d{2}$/.test(bulan)) {
      return res.status(400).json({ success: false, message: "Format bulan harus YYYY-MM." });
    }
    if (batas === null || terpakai === null) {
      return res.status(400).json({ success: false, message: "Nominal batas/terpakai tidak valid." });
    }

    const kategori = await db.Kategori.findByPk(kategori_id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    await anggaran.update({ kategori_id, bulan, batas, terpakai });
    const row = await db.Anggaran.findByPk(anggaran.id, { include: anggaranInclude });
    return res.status(200).json({
      success: true,
      message: "Anggaran berhasil diperbarui.",
      data: {
        ...row.toJSON(),
        nama_kategori: row.kategori?.nama || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function remove(req, res, next) {
  try {
    const id = parsePositiveInt(req.params.id);
    if (!id) {
      return res.status(400).json({ success: false, message: "ID anggaran tidak valid." });
    }

    const anggaran = await db.Anggaran.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!anggaran) {
      return res.status(404).json({ success: false, message: "Anggaran tidak ditemukan." });
    }

    await anggaran.destroy();
    return res.status(200).json({
      success: true,
      message: "Anggaran berhasil dihapus.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };