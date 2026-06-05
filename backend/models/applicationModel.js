const pool = require("../config/db");

const baseSelect = `
  SELECT a.*, s.title AS service_title, s.category AS service_category, s.price AS service_price,
         s.duration_months,
         u.first_name, u.last_name
  FROM applications a
  JOIN insurance_services s ON s.id = a.service_id
  JOIN users u ON u.id = a.user_id
`;

async function create(data) {
  const [result] = await pool.query(
    `INSERT INTO applications
       (user_id, service_id, full_name, birth_date, passport_number, phone, email, address, comment)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      data.userId,
      data.serviceId,
      data.fullName,
      data.birthDate,
      data.passportNumber,
      data.phone,
      data.email,
      data.address,
      data.comment || null
    ]
  );
  return findById(result.insertId);
}

async function findById(id) {
  const [rows] = await pool.query(`${baseSelect} WHERE a.id = ? LIMIT 1`, [id]);
  return rows[0] || null;
}

async function listByUser(userId) {
  const [rows] = await pool.query(`${baseSelect} WHERE a.user_id = ? ORDER BY a.created_at DESC`, [userId]);
  return rows;
}

async function listAll() {
  const [rows] = await pool.query(`${baseSelect} ORDER BY a.created_at DESC`);
  return rows;
}

async function updateStatus(id, status, rejectionReason = null) {
  await pool.query("UPDATE applications SET status = ?, rejection_reason = ? WHERE id = ?", [
    status,
    rejectionReason,
    id
  ]);
  return findById(id);
}

async function countByUser(userId) {
  const [rows] = await pool.query("SELECT COUNT(*) AS total FROM applications WHERE user_id = ?", [userId]);
  return rows[0].total;
}

module.exports = { create, findById, listByUser, listAll, updateStatus, countByUser };
