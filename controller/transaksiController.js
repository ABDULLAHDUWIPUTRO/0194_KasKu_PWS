const { Op } = require("sequelize");
const db = require("../models");
const {
  cleanString,
  parsePositiveInt,
  parsePositiveNumber,
  isValidDate,
} = require("../utils/validator");

const transaksiInclude = [
  { model: db.Dompet, as: "dompet", attributes: ["id", "nama"] },
  { model: db.Kategori, as: "kategori", attributes: ["id", "nama", "jenis"] },
];

async function getAll(req, res, next) {
  try {
    const q = cleanString(req.query.q);
    const where = { user_id: req.user.id };

    if (q) {
      where[Op.or] = [
        { catatan: { [Op.iLike]: `%${q}%` } },
        { "$dompet.nama$": { [Op.iLike]: `%${q}%` } },
        { "$kategori.nama$": { [Op.iLike]: `%${q}%` } },
      ];
    }

    const rows = await db.Transaksi.findAll({
      where,
      include: transaksiInclude,
      order: [
        ["tanggal", "DESC"],
        ["id", "DESC"],
      ],
    });

    const data = rows.map((row) => ({
      ...row.toJSON(),
      nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID transaksi tidak valid." });
    }

    const row = await db.Transaksi.findOne({
      where: { id, user_id: req.user.id },
      include: transaksiInclude,
    });
    if (!row) {
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan." });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
        nama_kategori: row.kategori?.nama || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const dompet_id = parsePositiveInt(req.body.dompet_id);
    const kategori_id = parsePositiveInt(req.body.kategori_id);
    const jenis = cleanString(req.body.jenis).toLowerCase();
    const nominal = parsePositiveNumber(req.body.nominal);
    const tanggal = cleanString(req.body.tanggal);
    const catatan = cleanString(req.body.catatan);

    if (!dompet_id || !kategori_id) {
      return res.status(400).json({
        success: false,
        message: "dompet_id dan kategori_id wajib valid.",
      });
    }
    if (!["pemasukan", "pengeluaran"].includes(jenis)) {
      return res.status(400).json({
        success: false,
        message: "Jenis harus 'pemasukan' atau 'pengeluaran'.",
      });
    }
    if (nominal === null) {
      return res.status(400).json({
        success: false,
        message: "Nominal harus berupa angka > 0.",
      });
    }
    if (!isValidDate(tanggal)) {
      return res.status(400).json({
        success: false,
        message: "Format tanggal harus YYYY-MM-DD.",
      });
    }

    const dompet = await db.Dompet.findOne({
      where: { id: dompet_id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    const kategori = await db.Kategori.findByPk(kategori_id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    const created = await db.Transaksi.create({
      user_id: req.user.id,
      dompet_id,
      kategori_id,
      jenis,
      nominal,
      tanggal,
      catatan: catatan || null,
    });

    const row = await db.Transaksi.findByPk(created.id, { include: transaksiInclude });
    return res.status(201).json({
      success: true,
      message: "Transaksi berhasil ditambahkan.",
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID transaksi tidak valid." });
    }

    const transaksi = await db.Transaksi.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!transaksi) {
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan." });
    }

    const dompet_id = parsePositiveInt(req.body.dompet_id);
    const kategori_id = parsePositiveInt(req.body.kategori_id);
    const jenis = cleanString(req.body.jenis).toLowerCase();
    const nominal = parsePositiveNumber(req.body.nominal);
    const tanggal = cleanString(req.body.tanggal);
    const catatan = cleanString(req.body.catatan);

    if (!dompet_id || !kategori_id) {
      return res.status(400).json({
        success: false,
        message: "dompet_id dan kategori_id wajib valid.",
      });
    }
    if (!["pemasukan", "pengeluaran"].includes(jenis)) {
      return res.status(400).json({
        success: false,
        message: "Jenis harus 'pemasukan' atau 'pengeluaran'.",
      });
    }
    if (nominal === null) {
      return res.status(400).json({
        success: false,
        message: "Nominal harus berupa angka > 0.",
      });
    }
    if (!isValidDate(tanggal)) {
      return res.status(400).json({
        success: false,
        message: "Format tanggal harus YYYY-MM-DD.",
      });
    }

    const dompet = await db.Dompet.findOne({
      where: { id: dompet_id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    const kategori = await db.Kategori.findByPk(kategori_id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: "Kategori tidak ditemukan." });
    }

    await transaksi.update({
      dompet_id,
      kategori_id,
      jenis,
      nominal,
      tanggal,
      catatan: catatan || null,
    });

    const row = await db.Transaksi.findByPk(transaksi.id, { include: transaksiInclude });
    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil diperbarui.",
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID transaksi tidak valid." });
    }

    const transaksi = await db.Transaksi.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!transaksi) {
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan." });
    }

    await transaksi.destroy();
    return res.status(200).json({
      success: true,
      message: "Transaksi berhasil dihapus.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };