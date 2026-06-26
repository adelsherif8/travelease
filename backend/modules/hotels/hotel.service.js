const pool  = require('../../config/db');
const Hotel = require('./hotel.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT h.*, d.name AS destination_name, d.city, d.country
    FROM hotels h
    JOIN destinations d ON h.destination_id = d.destination_id
    ORDER BY h.rating DESC`);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(`
    SELECT h.*, d.name AS destination_name, d.city, d.country
    FROM hotels h
    JOIN destinations d ON h.destination_id = d.destination_id
    WHERE h.hotel_id = ?`, [id]);
  if (rows.length === 0) throw { status: 404, message: 'Hotel not found.' };
  return rows[0];
}

async function getByDestination(destinationId) {
  const [rows] = await pool.query(
    'SELECT * FROM hotels WHERE destination_id = ? ORDER BY rating DESC', [destinationId]
  );
  return rows.map(r => new Hotel(r));
}

async function create({ destination_id, name, address, rating, price_per_night }) {
  if (!destination_id || !name || !price_per_night) {
    throw { status: 400, message: 'destination_id, name, and price_per_night are required.' };
  }
  const [result] = await pool.query(
    'INSERT INTO hotels (destination_id, name, address, rating, price_per_night) VALUES (?, ?, ?, ?, ?)',
    [destination_id, name, address || null, rating || 3.0, price_per_night]
  );
  return getById(result.insertId);
}

async function update(id, { destination_id, name, address, rating, price_per_night }) {
  const [existing] = await pool.query('SELECT hotel_id FROM hotels WHERE hotel_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Hotel not found.' };

  await pool.query(
    `UPDATE hotels SET
      destination_id = COALESCE(?, destination_id),
      name           = COALESCE(?, name),
      address        = COALESCE(?, address),
      rating         = COALESCE(?, rating),
      price_per_night= COALESCE(?, price_per_night)
    WHERE hotel_id = ?`,
    [destination_id || null, name || null, address || null, rating ?? null, price_per_night ?? null, id]
  );
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT hotel_id FROM hotels WHERE hotel_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Hotel not found.' };
  await pool.query('DELETE FROM hotels WHERE hotel_id = ?', [id]);
  return { message: 'Hotel deleted successfully.' };
}

module.exports = { getAll, getById, getByDestination, create, update, remove };
