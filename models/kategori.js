module.exports = (sequelize, DataTypes) => {
  const Kategori = sequelize.define(
    "Kategori",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nama: { type: DataTypes.STRING(100), allowNull: false, unique: true },
      jenis: {
        type: DataTypes.ENUM("pemasukan", "pengeluaran"),
        allowNull: false,
      },
    },
    {
      tableName: "kategori",
      timestamps: true,
      underscored: true,
    }
  );

  Kategori.associate = (models) => {
    Kategori.hasMany(models.Transaksi, {
      foreignKey: "kategori_id",
      onDelete: "RESTRICT",
    });
    Kategori.hasMany(models.Anggaran, {
      foreignKey: "kategori_id",
      onDelete: "RESTRICT",
    });
  };

  return Kategori;
};