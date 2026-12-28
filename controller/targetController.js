const { Op } = require("sequelize");
const db = require("../models");
const {
  cleanString,
  parsePositiveInt,
  parsePositiveNumber,
  parseNonNegativeNumber,
  isValidDate,
} = require("../utils/validator");

const targetInclude = [
  { model: db.Dompet, as: "dompet", attributes: ["id", "nama"] },
];

const VALID_STATUS = ["berjalan", "tercapai", "dibatalkan"];

async function getAll(req, res, next) {
  try {
    const q = cleanString(req.query.q);
    const where = { user_id: req.user.id };

    if (q) {
      where[Op.or] = [
        { nama: { [Op.iLike]: `%${q}%` } },
        { "$dompet.nama$": { [Op.iLike]: `%${q}%` } },
      ];
    }

    const rows = await db.TargetTabungan.findAll({
      where,
      include: targetInclude,
      order: [["tenggat", "ASC"], ["id", "DESC"]],
    });

    const data = rows.map((row) => ({
      ...row.toJSON(),
      nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID target tidak valid." });
    }

    const row = await db.TargetTabungan.findOne({
      where: { id, user_id: req.user.id },
      include: targetInclude,
    });
    if (!row) {
      return res.status(404).json({ success: false, message: "Target tabungan tidak ditemukan." });
    }

    return res.status(200).json({
      success: true,
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function create(req, res, next) {
  try {
    const dompet_id = parsePositiveInt(req.body.dompet_id);
    const nama = cleanString(req.body.nama);
    const target_nominal = parsePositiveNumber(req.body.target_nominal);
    const terkumpul = parseNonNegativeNumber(req.body.terkumpul ?? 0);
    const tenggat = cleanString(req.body.tenggat);
    const status = cleanString(req.body.status || "berjalan").toLowerCase();

    if (!dompet_id || !nama) {
      return res.status(400).json({
        success: false,
        message: "dompet_id dan nama target wajib diisi.",
      });
    }
    if (target_nominal === null || terkumpul === null) {
      return res.status(400).json({
        success: false,
        message: "Nominal target harus > 0 dan terkumpul >= 0.",
      });
    }
    if (!isValidDate(tenggat)) {
      return res.status(400).json({ success: false, message: "Format tenggat harus YYYY-MM-DD." });
    }
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status harus 'berjalan', 'tercapai', atau 'dibatalkan'.",
      });
    }

    const dompet = await db.Dompet.findOne({
      where: { id: dompet_id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    const created = await db.TargetTabungan.create({
      user_id: req.user.id,
      dompet_id,
      nama,
      target_nominal,
      terkumpul,
      tenggat,
      status,
    });

    const row = await db.TargetTabungan.findByPk(created.id, { include: targetInclude });
    return res.status(201).json({
      success: true,
      message: "Target tabungan berhasil ditambahkan.",
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID target tidak valid." });
    }

    const target = await db.TargetTabungan.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!target) {
      return res.status(404).json({ success: false, message: "Target tabungan tidak ditemukan." });
    }

    const dompet_id = parsePositiveInt(req.body.dompet_id);
    const nama = cleanString(req.body.nama);
    const target_nominal = parsePositiveNumber(req.body.target_nominal);
    const terkumpul = parseNonNegativeNumber(req.body.terkumpul ?? 0);
    const tenggat = cleanString(req.body.tenggat);
    const status = cleanString(req.body.status || target.status).toLowerCase();

    if (!dompet_id || !nama || target_nominal === null || terkumpul === null) {
      return res.status(400).json({ success: false, message: "Data target tabungan tidak valid." });
    }
    if (!isValidDate(tenggat)) {
      return res.status(400).json({ success: false, message: "Format tenggat harus YYYY-MM-DD." });
    }
    if (!VALID_STATUS.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status harus 'berjalan', 'tercapai', atau 'dibatalkan'.",
      });
    }

    const dompet = await db.Dompet.findOne({
      where: { id: dompet_id, user_id: req.user.id },
    });
    if (!dompet) {
      return res.status(404).json({ success: false, message: "Dompet tidak ditemukan." });
    }

    await target.update({
      dompet_id,
      nama,
      target_nominal,
      terkumpul,
      tenggat,
      status,
    });

    const row = await db.TargetTabungan.findByPk(target.id, { include: targetInclude });
    return res.status(200).json({
      success: true,
      message: "Target tabungan berhasil diperbarui.",
      data: {
        ...row.toJSON(),
        nama_dompet: row.dompet?.nama || null,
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
      return res.status(400).json({ success: false, message: "ID target tidak valid." });
    }

    const target = await db.TargetTabungan.findOne({
      where: { id, user_id: req.user.id },
    });
    if (!target) {
      return res.status(404).json({ success: false, message: "Target tabungan tidak ditemukan." });
    }

    await target.destroy();
    return res.status(200).json({
      success: true,
      message: "Target tabungan berhasil dihapus.",
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getAll, getById, create, update, remove };