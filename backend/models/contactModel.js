const pool = require("../config/db");

async function create(data) {
  const [result] = await pool.query(
    "INSERT INTO contact_messages (name, email, message) VALUES (?, ?, ?)",
    [data.name, data.email, data.message]
  );
  return findById(result.insertId);
}

async function findById(id) {
  const [rows] = await pool.query("SELECT * FROM contact_messages WHERE id = ? LIMIT 1", [id]);
  return rows[0] || null;
}

async function listAll() {
  const [rows] = await pool.query("SELECT * FROM contact_messages ORDER BY created_at DESC");
  return rows;
}

module.exports = { create, findById, listAll };
