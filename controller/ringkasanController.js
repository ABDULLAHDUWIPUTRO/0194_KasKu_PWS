const db = require("../models");

async function getRingkasan(req, res, next) {
  try {
    const rows = await db.Transaksi.findAll({
      where: { user_id: req.user.id },
      attributes: ["jenis", "nominal"],
    });

    let total_pemasukan = 0;
    let total_pengeluaran = 0;

    for (const row of rows) {
      const value = Number(row.nominal) || 0;
      if (row.jenis === "pemasukan") total_pemasukan += value;
      else if (row.jenis === "pengeluaran") total_pengeluaran += value;
    }

    const selisih = total_pemasukan - total_pengeluaran;

    return res.status(200).json({
      success: true,
      data: {
        total_pemasukan,
        total_pengeluaran,
        selisih,
      },
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = { getRingkasan };