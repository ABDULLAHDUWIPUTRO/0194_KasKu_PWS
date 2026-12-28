module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define(
    "User",
    {
      id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
      nama: { type: DataTypes.STRING(100), allowNull: false },
      email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
      password: { type: DataTypes.STRING(255), allowNull: false },
      role: {
        type: DataTypes.ENUM("admin", "pengguna"),
        allowNull: false,
        defaultValue: "pengguna",
      },
      refresh_token: { type: DataTypes.TEXT, allowNull: true },
    },
    {
      tableName: "users",
      timestamps: true,
      underscored: true,
    }
  );

  User.associate = (models) => {
    User.hasMany(models.Dompet, { foreignKey: "user_id", onDelete: "CASCADE" });
    User.hasMany(models.Transaksi, { foreignKey: "user_id", onDelete: "CASCADE" });
    User.hasMany(models.Anggaran, { foreignKey: "user_id", onDelete: "CASCADE" });
    User.hasMany(models.TargetTabungan, { foreignKey: "user_id", onDelete: "CASCADE" });
  };

  return User;
};