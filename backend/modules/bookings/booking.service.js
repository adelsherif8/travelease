const pool    = require('../../config/db');
const Booking = require('./booking.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT b.*, u.full_name, u.email,
           t.title AS trip_title, d.name AS destination_name
    FROM bookings b
    JOIN users u        ON b.user_id = u.user_id
    JOIN trips t        ON b.trip_id = t.trip_id
    JOIN destinations d ON t.destination_id = d.destination_id
    ORDER BY b.booking_date DESC`);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(`
    SELECT b.*, u.full_name, u.email,
           t.title AS trip_title, t.start_date, t.end_date,
           d.name AS destination_name, d.city, d.country
    FROM bookings b
    JOIN users u        ON b.user_id = u.user_id
    JOIN trips t        ON b.trip_id = t.trip_id
    JOIN destinations d ON t.destination_id = d.destination_id
    WHERE b.booking_id = ?`, [id]);
  if (rows.length === 0) throw { status: 404, message: 'Booking not found.' };
  return rows[0];
}

async function getByUser(userId) {
  const [rows] = await pool.query(`
    SELECT b.*, t.title AS trip_title, t.start_date, t.end_date,
           d.name AS destination_name, d.city, d.country, d.image_url
    FROM bookings b
    JOIN trips t        ON b.trip_id = t.trip_id
    JOIN destinations d ON t.destination_id = d.destination_id
    WHERE b.user_id = ?
    ORDER BY b.booking_date DESC`, [userId]);
  return rows;
}

async function create({ trip_id, num_travelers, payment_method }, userId) {
  if (!trip_id || !num_travelers) {
    throw { status: 400, message: 'trip_id and num_travelers are required.' };
  }
  const travelers = parseInt(num_travelers);
  if (travelers < 1) throw { status: 400, message: 'num_travelers must be at least 1.' };

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [[trip]] = await conn.query(
      'SELECT * FROM trips WHERE trip_id = ? FOR UPDATE', [trip_id]
    );
    if (!trip) throw { status: 404, message: 'Trip not found.' };
    if (trip.status !== 'active') throw { status: 400, message: 'This trip is not available for booking.' };
    if (trip.available_seats < travelers) {
      throw { status: 400, message: `Only ${trip.available_seats} seat(s) available.` };
    }

    const [[dest]] = await conn.query(
      'SELECT price_per_person FROM destinations WHERE destination_id = ?', [trip.destination_id]
    );
    const totalPrice = parseFloat(dest.price_per_person) * travelers;

    const [result] = await conn.query(
      'INSERT INTO bookings (user_id, trip_id, num_travelers, total_price, status) VALUES (?, ?, ?, ?, ?)',
      [userId, trip_id, travelers, totalPrice, 'pending']
    );

    await conn.query(
      'UPDATE trips SET available_seats = available_seats - ? WHERE trip_id = ?',
      [travelers, trip_id]
    );

    const method = payment_method || 'credit_card';
    await conn.query(
      'INSERT INTO payments (booking_id, amount, payment_method, payment_status) VALUES (?, ?, ?, ?)',
      [result.insertId, totalPrice, method, 'completed']
    );

    await conn.commit();
    return getById(result.insertId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function cancel(id, userId, userRole) {
  const [rows] = await pool.query('SELECT * FROM bookings WHERE booking_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'Booking not found.' };

  const booking = rows[0];
  if (userRole !== 'admin' && booking.user_id !== userId) {
    throw { status: 403, message: 'You can only cancel your own bookings.' };
  }
  if (booking.status === 'cancelled') {
    throw { status: 400, message: 'Booking is already cancelled.' };
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      'UPDATE bookings SET status = ? WHERE booking_id = ?', ['cancelled', id]
    );
    await conn.query(
      'UPDATE trips SET available_seats = available_seats + ? WHERE trip_id = ?',
      [booking.num_travelers, booking.trip_id]
    );
    await conn.query(
      'UPDATE payments SET payment_status = ? WHERE booking_id = ?', ['refunded', id]
    );

    await conn.commit();
    return getById(id);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function updateStatus(id, { status }) {
  const allowed = ['pending', 'confirmed', 'cancelled'];
  if (!allowed.includes(status)) {
    throw { status: 400, message: `Status must be one of: ${allowed.join(', ')}` };
  }
  const [existing] = await pool.query('SELECT booking_id FROM bookings WHERE booking_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Booking not found.' };

  await pool.query('UPDATE bookings SET status = ? WHERE booking_id = ?', [status, id]);
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT booking_id FROM bookings WHERE booking_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Booking not found.' };
  await pool.query('DELETE FROM bookings WHERE booking_id = ?', [id]);
  return { message: 'Booking deleted successfully.' };
}

module.exports = { getAll, getById, getByUser, create, cancel, updateStatus, remove };
