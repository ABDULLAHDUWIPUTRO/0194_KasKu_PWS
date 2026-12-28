module.exports = (sequelize, DataTypes) => {
  const Dompet = sequelize.define(
    "Dompet",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      nama: { type: DataTypes.STRING(100), allowNull: false },
      saldo: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
    },
    {
      tableName: "dompet",
      timestamps: true,
      underscored: true,
    }
  );

  Dompet.associate = (models) => {
    Dompet.belongsTo(models.User, { foreignKey: "user_id", onDelete: "CASCADE" });
    Dompet.hasMany(models.Transaksi, {
      foreignKey: "dompet_id",
      onDelete: "RESTRICT",
    });
    Dompet.hasMany(models.TargetTabungan, {
      foreignKey: "dompet_id",
      onDelete: "RESTRICT",
    });
  };

  return Dompet;
};