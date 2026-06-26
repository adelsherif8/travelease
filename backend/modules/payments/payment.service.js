const pool    = require('../../config/db');
const Payment = require('./payment.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT p.*, b.user_id, b.trip_id, u.full_name, u.email
    FROM payments p
    JOIN bookings b ON p.booking_id = b.booking_id
    JOIN users u    ON b.user_id = u.user_id
    ORDER BY p.payment_date DESC`);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(
    'SELECT * FROM payments WHERE payment_id = ?', [id]
  );
  if (rows.length === 0) throw { status: 404, message: 'Payment not found.' };
  return new Payment(rows[0]);
}

async function getByBooking(bookingId) {
  const [rows] = await pool.query(
    'SELECT * FROM payments WHERE booking_id = ?', [bookingId]
  );
  if (rows.length === 0) throw { status: 404, message: 'Payment not found for this booking.' };
  return new Payment(rows[0]);
}

async function update(id, { payment_method, payment_status }) {
  const [existing] = await pool.query('SELECT payment_id FROM payments WHERE payment_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Payment not found.' };

  await pool.query(
    `UPDATE payments SET
      payment_method = COALESCE(?, payment_method),
      payment_status = COALESCE(?, payment_status)
    WHERE payment_id = ?`,
    [payment_method || null, payment_status || null, id]
  );
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT payment_id FROM payments WHERE payment_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Payment not found.' };
  await pool.query('DELETE FROM payments WHERE payment_id = ?', [id]);
  return { message: 'Payment deleted successfully.' };
}

module.exports = { getAll, getById, getByBooking, update, remove };
