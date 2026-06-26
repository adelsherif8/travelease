const pool = require('../../config/db');
const Trip = require('./trip.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT t.*, d.name AS destination_name, d.country, d.city, d.image_url, d.price_per_person
    FROM trips t
    JOIN destinations d ON t.destination_id = d.destination_id
    ORDER BY t.start_date ASC
  `);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(`
    SELECT t.*, d.name AS destination_name, d.country, d.city, d.image_url, d.price_per_person, d.description
    FROM trips t
    JOIN destinations d ON t.destination_id = d.destination_id
    WHERE t.trip_id = ?`, [id]);
  if (rows.length === 0) throw { status: 404, message: 'Trip not found.' };
  return rows[0];
}

async function getByDestination(destinationId) {
  const [rows] = await pool.query(
    'SELECT * FROM trips WHERE destination_id = ? AND status = "active" ORDER BY start_date ASC',
    [destinationId]
  );
  return rows.map(r => new Trip(r));
}

async function create({ destination_id, title, start_date, end_date, total_seats, status }) {
  if (!destination_id || !title || !start_date || !end_date || !total_seats) {
    throw { status: 400, message: 'destination_id, title, start_date, end_date, and total_seats are required.' };
  }
  const seats = parseInt(total_seats);
  const [result] = await pool.query(
    'INSERT INTO trips (destination_id, title, start_date, end_date, available_seats, total_seats, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [destination_id, title, start_date, end_date, seats, seats, status || 'active']
  );
  return getById(result.insertId);
}

async function update(id, { destination_id, title, start_date, end_date, available_seats, total_seats, status }) {
  const [existing] = await pool.query('SELECT trip_id FROM trips WHERE trip_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Trip not found.' };

  await pool.query(
    `UPDATE trips SET
      destination_id  = COALESCE(?, destination_id),
      title           = COALESCE(?, title),
      start_date      = COALESCE(?, start_date),
      end_date        = COALESCE(?, end_date),
      available_seats = COALESCE(?, available_seats),
      total_seats     = COALESCE(?, total_seats),
      status          = COALESCE(?, status)
    WHERE trip_id = ?`,
    [destination_id || null, title || null, start_date || null, end_date || null,
     available_seats ?? null, total_seats ?? null, status || null, id]
  );
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT trip_id FROM trips WHERE trip_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Trip not found.' };
  await pool.query('DELETE FROM trips WHERE trip_id = ?', [id]);
  return { message: 'Trip deleted successfully.' };
}

module.exports = { getAll, getById, getByDestination, create, update, remove };
