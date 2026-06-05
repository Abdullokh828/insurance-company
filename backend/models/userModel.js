const pool = require("../config/db");

function sanitizeUser(user) {
  if (!user) return null;
  const { password_hash, ...safeUser } = user;
  return safeUser;
}

async function create(user) {
  const [result] = await pool.query(
    `INSERT INTO users (first_name, last_name, email, phone, password_hash, role)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [user.firstName, user.lastName, user.email, user.phone, user.passwordHash, user.role || "client"]
  );
  return findById(result.insertId);
}

async function findByEmail(email) {
  const [rows] = await pool.query("SELECT * FROM users WHERE email = ? LIMIT 1", [email]);
  return rows[0] || null;
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM users WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function findSafeById(id) {
  return sanitizeUser(await findById(id));
}

async function list() {
  const [rows] = await pool.query(
    `SELECT id, first_name, last_name, email, phone, role, is_blocked, created_at, updated_at
     FROM users ORDER BY created_at DESC`
  );
  return rows;
}

async function setBlocked(id, isBlocked) {
  await pool.query("UPDATE users SET is_blocked = ? WHERE id = ?", [Boolean(isBlocked), id]);
  return findSafeById(id);
}

module.exports = { create, findByEmail, findById, findSafeById, list, setBlocked, sanitizeUser };
