const pool = require("../config/db");

async function list({ includeInactive = false } = {}) {
  const sql = includeInactive
    ? "SELECT * FROM insurance_services ORDER BY created_at DESC"
    : "SELECT * FROM insurance_services WHERE is_active = TRUE ORDER BY created_at DESC";
  const [rows] = await pool.query(sql);
  return rows;
}

async function findById(id, { includeInactive = false } = {}) {
  const sql = includeInactive
    ? "SELECT * FROM insurance_services WHERE id = ? LIMIT 1"
    : "SELECT * FROM insurance_services WHERE id = ? AND is_active = TRUE LIMIT 1";
  const [rows] = await pool.query(sql, [id]);
  return rows[0] || null;
}

async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO insurance_services
       (title, description, category, price, duration_months, conditions, required_documents, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.title,
      data.description,
      data.category,
      data.price,
      data.durationMonths,
      data.conditions,
      data.requiredDocuments,
      data.isActive !== false
    ]
  );
  return findById(result.insertId, { includeInactive: true });
}

async function update(id, data) {
  await pool.query(
    `UPDATE insurance_services
     SET title = ?, description = ?, category = ?, price = ?, duration_months = ?,
         conditions = ?, required_documents = ?, is_active = ?
     WHERE id = ?`,
    [
      data.title,
      data.description,
      data.category,
      data.price,
      data.durationMonths,
      data.conditions,
      data.requiredDocuments,
      data.isActive !== false,
      id
    ]
  );
  return findById(id, { includeInactive: true });
}

async function remove(id) {
  await pool.query("UPDATE insurance_services SET is_active = FALSE WHERE id = ?", [id]);
}

module.exports = { list, findById, create, update, remove };
