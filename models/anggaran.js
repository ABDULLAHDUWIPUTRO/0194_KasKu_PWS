module.exports = (sequelize, DataTypes) => {
  const Anggaran = sequelize.define(
    "Anggaran",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      kategori_id: { type: DataTypes.INTEGER, allowNull: false },
      bulan: { type: DataTypes.STRING(7), allowNull: false },
      batas: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      terpakai: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "anggaran",
      timestamps: true,
      underscored: true,
    }
  );

  Anggaran.associate = (models) => {
    Anggaran.belongsTo(models.User, { foreignKey: "user_id", onDelete: "CASCADE" });
    Anggaran.belongsTo(models.Kategori, {
      foreignKey: "kategori_id",
      as: "kategori",
      onDelete: "RESTRICT",
    });
  };

  return Anggaran;
};