const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../models");
const { cleanString, isValidEmail } = require("../utils/validator");

function generateAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || "1h" }
  );
}

function generateRefreshToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );
}

async function register(req, res, next) {
  try {
    const nama = cleanString(req.body.nama);
    const email = cleanString(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!nama || nama.length < 2) {
      return res.status(400).json({ success: false, message: "Nama minimal 2 karakter." });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ success: false, message: "Format email tidak valid." });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: "Password minimal 6 karakter." });
    }

    const existing = await db.User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email sudah terdaftar." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await db.User.create({
      nama,
      email,
      password: hashedPassword,
      role: "pengguna",
    });

    return res.status(201).json({
      success: true,
      message: "Registrasi berhasil.",
      data: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function login(req, res, next) {
  try {
    const email = cleanString(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";

    if (!isValidEmail(email) || !password) {
      return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
    }

    const user = await db.User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ success: false, message: "Email atau password salah." });
    }

    const access_token = generateAccessToken(user);
    const refresh_token = generateRefreshToken(user);

    await user.update({ refresh_token });

    return res.status(200).json({
      success: true,
      message: "Login berhasil.",
      data: {
        access_token,
        refresh_token,
        user: {
          id: user.id,
          nama: user.nama,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const refreshToken = cleanString(req.body.refresh_token);
    if (!refreshToken) {
      return res.status(400).json({ success: false, message: "refresh_token wajib diisi." });
    }

    let decoded;
    try {
      decoded = jwt.verify(
        refreshToken,
        process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET
      );
    } catch {
      return res.status(401).json({ success: false, message: "Refresh token tidak valid atau expired." });
    }

    const user = await db.User.findByPk(decoded.id);
    if (!user || user.refresh_token !== refreshToken) {
      return res.status(401).json({ success: false, message: "Refresh token tidak cocok atau sudah dicabut." });
    }

    const access_token = generateAccessToken(user);
    const new_refresh_token = generateRefreshToken(user);
    await user.update({ refresh_token: new_refresh_token });

    return res.status(200).json({
      success: true,
      message: "Token berhasil diperbarui.",
      data: { access_token, refresh_token: new_refresh_token },
    });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    const user = await db.User.findByPk(req.user.id);
    if (user) {
      await user.update({ refresh_token: null });
    }
    return res.status(200).json({ success: true, message: "Logout berhasil." });
  } catch (err) {
    return next(err);
  }
}

module.exports = { register, login, refresh, logout };