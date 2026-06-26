const pool   = require('../../config/db');
const Review = require('./review.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT r.*, u.full_name, d.name AS destination_name
    FROM reviews r
    JOIN users u        ON r.user_id = u.user_id
    JOIN destinations d ON r.destination_id = d.destination_id
    ORDER BY r.created_at DESC`);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(`
    SELECT r.*, u.full_name, d.name AS destination_name
    FROM reviews r
    JOIN users u        ON r.user_id = u.user_id
    JOIN destinations d ON r.destination_id = d.destination_id
    WHERE r.review_id = ?`, [id]);
  if (rows.length === 0) throw { status: 404, message: 'Review not found.' };
  return rows[0];
}

async function getByDestination(destinationId) {
  const [rows] = await pool.query(`
    SELECT r.*, u.full_name
    FROM reviews r
    JOIN users u ON r.user_id = u.user_id
    WHERE r.destination_id = ?
    ORDER BY r.created_at DESC`, [destinationId]);
  return rows;
}

async function create({ destination_id, rating, comment }, userId) {
  if (!destination_id || !rating) {
    throw { status: 400, message: 'destination_id and rating are required.' };
  }
  const r = parseInt(rating);
  if (r < 1 || r > 5) throw { status: 400, message: 'Rating must be between 1 and 5.' };

  const [existing] = await pool.query(
    'SELECT destination_id FROM destinations WHERE destination_id = ?', [destination_id]
  );
  if (existing.length === 0) throw { status: 404, message: 'Destination not found.' };

  const [result] = await pool.query(
    'INSERT INTO reviews (user_id, destination_id, rating, comment) VALUES (?, ?, ?, ?)',
    [userId, destination_id, r, comment || null]
  );
  return getById(result.insertId);
}

async function update(id, { rating, comment }, userId, userRole) {
  const [rows] = await pool.query('SELECT * FROM reviews WHERE review_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'Review not found.' };
  if (userRole !== 'admin' && rows[0].user_id !== userId) {
    throw { status: 403, message: 'You can only edit your own reviews.' };
  }
  if (rating && (parseInt(rating) < 1 || parseInt(rating) > 5)) {
    throw { status: 400, message: 'Rating must be between 1 and 5.' };
  }
  await pool.query(
    'UPDATE reviews SET rating = COALESCE(?, rating), comment = COALESCE(?, comment) WHERE review_id = ?',
    [rating ? parseInt(rating) : null, comment || null, id]
  );
  return getById(id);
}

async function remove(id, userId, userRole) {
  const [rows] = await pool.query('SELECT * FROM reviews WHERE review_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'Review not found.' };
  if (userRole !== 'admin' && rows[0].user_id !== userId) {
    throw { status: 403, message: 'You can only delete your own reviews.' };
  }
  await pool.query('DELETE FROM reviews WHERE review_id = ?', [id]);
  return { message: 'Review deleted successfully.' };
}

module.exports = { getAll, getById, getByDestination, create, update, remove };
