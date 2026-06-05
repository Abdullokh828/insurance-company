const pool = require("../config/db");

const baseSelect = `
  SELECT p.*, s.title AS service_title, s.category AS service_category,
         CONCAT(u.first_name, ' ', u.last_name) AS client_name
  FROM policies p
  JOIN insurance_services s ON s.id = p.service_id
  JOIN users u ON u.id = p.user_id
`;

async function createFromApplication(application) {
  const start = new Date();
  const end = new Date(start);
  end.setMonth(end.getMonth() + Number(application.duration_months || 12));
  const policyNumber = `SL-${Date.now()}-${application.id}`;

  const [result] = await pool.query(
    `INSERT INTO policies
       (application_id, user_id, service_id, policy_number, start_date, end_date, premium_amount)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      application.id,
      application.user_id,
      application.service_id,
      policyNumber,
      start.toISOString().slice(0, 10),
      end.toISOString().slice(0, 10),
      application.service_price || 0
    ]
  );
  return findById(result.insertId);
}

async function findById(id) {
  const [rows] = await pool.query(`${baseSelect} WHERE p.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

async function listByUser(userId) {
  const [rows] = await pool.query(`${baseSelect} WHERE p.user_id = ? ORDER BY p.created_at DESC`, [userId]);
  return rows;
}

async function listAll() {
  const [rows] = await pool.query(`${baseSelect} ORDER BY p.created_at DESC`);
  return rows;
}

async function updateStatus(id, status) {
  await pool.query("UPDATE policies SET status = ? WHERE id = ?", [status, id]);
  return findById(id);
}

async function countActiveByUser(userId) {
  const [rows] = await pool.query(
    "SELECT COUNT(*) AS total FROM policies WHERE user_id = ? AND status = 'active'",
    [userId]
  );
  return rows[0].total;
}

module.exports = { createFromApplication, findById, listByUser, listAll, updateStatus, countActiveByUser };
