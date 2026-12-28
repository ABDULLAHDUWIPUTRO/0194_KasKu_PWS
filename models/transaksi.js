module.exports = (sequelize, DataTypes) => {
  const Transaksi = sequelize.define(
    "Transaksi",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      dompet_id: { type: DataTypes.INTEGER, allowNull: false },
      kategori_id: { type: DataTypes.INTEGER, allowNull: false },
      jenis: {
        type: DataTypes.ENUM("pemasukan", "pengeluaran"),
        allowNull: false,
      },
      nominal: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      tanggal: { type: DataTypes.DATEONLY, allowNull: false },
      catatan: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "transaksi",
      timestamps: true,
      underscored: true,
    }
  );

  Transaksi.associate = (models) => {
    Transaksi.belongsTo(models.User, { foreignKey: "user_id", onDelete: "CASCADE" });
    Transaksi.belongsTo(models.Dompet, {
      foreignKey: "dompet_id",
      as: "dompet",
      onDelete: "RESTRICT",
    });
    Transaksi.belongsTo(models.Kategori, {
      foreignKey: "kategori_id",
      as: "kategori",
      onDelete: "RESTRICT",
    });
  };

  return Transaksi;
};