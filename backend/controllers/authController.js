const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const userModel = require("../models/userModel");

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || "dev_secret", {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d"
  });
}

async function register(req, res, next) {
  try {
    const existing = await userModel.findByEmail(req.body.email);
    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const passwordHash = await bcrypt.hash(req.body.password, 10);
    const user = await userModel.create({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      phone: req.body.phone,
      passwordHash,
      role: "client"
    });

    res.status(201).json({ user: userModel.sanitizeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const user = await userModel.findByEmail(req.body.email);
    if (!user || user.is_blocked) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isValid = await bcrypt.compare(req.body.password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    res.json({ user: userModel.sanitizeUser(user), token: signToken(user) });
  } catch (error) {
    next(error);
  }
}

async function me(req, res) {
  res.json({ user: userModel.sanitizeUser(req.user) });
}

module.exports = { register, login, me };
