module.exports = (sequelize, DataTypes) => {
  const TargetTabungan = sequelize.define(
    "TargetTabungan",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      user_id: { type: DataTypes.INTEGER, allowNull: false },
      dompet_id: { type: DataTypes.INTEGER, allowNull: false },
      nama: { type: DataTypes.STRING(150), allowNull: false },
      target_nominal: { type: DataTypes.DECIMAL(15, 2), allowNull: false },
      terkumpul: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: false,
        defaultValue: 0,
      },
      tenggat: { type: DataTypes.DATEONLY, allowNull: false },
      status: {
        type: DataTypes.ENUM("berjalan", "tercapai", "dibatalkan"),
        allowNull: false,
        defaultValue: "berjalan",
      },
    },
    {
      tableName: "target_tabungan",
      timestamps: true,
      underscored: true,
    }
  );

  TargetTabungan.associate = (models) => {
    TargetTabungan.belongsTo(models.User, { foreignKey: "user_id", onDelete: "CASCADE" });
    TargetTabungan.belongsTo(models.Dompet, {
      foreignKey: "dompet_id",
      as: "dompet",
      onDelete: "RESTRICT",
    });
  };

  return TargetTabungan;
};