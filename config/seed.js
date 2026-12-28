require("dotenv").config();
const bcrypt = require("bcrypt");
const db = require("../models");

async function seed() {
  await db.sequelize.authenticate();
  await db.sequelize.sync();

  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  await db.User.findOrCreate({
    where: { email: "admin@kasku.com" },
    defaults: {
      nama: "Admin KasKu",
      password: adminPassword,
      role: "admin",
    },
  });

  await db.User.findOrCreate({
    where: { email: "user@kasku.com" },
    defaults: {
      nama: "Pengguna Demo",
      password: userPassword,
      role: "pengguna",
    },
  });

  const kategoriList = [
    { nama: "Gaji", jenis: "pemasukan" },
    { nama: "Uang Saku", jenis: "pemasukan" },
    { nama: "Makan", jenis: "pengeluaran" },
    { nama: "Transportasi", jenis: "pengeluaran" },
    { nama: "Belanja", jenis: "pengeluaran" },
  ];

  for (const item of kategoriList) {
    await db.Kategori.findOrCreate({
      where: { nama: item.nama },
      defaults: item,
    });
  }

  console.log("Seed database KasKu PWS selesai.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Gagal menjalankan seed:", err);
  process.exit(1);
});