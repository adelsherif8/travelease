const pool        = require('../../config/db');
const Destination = require('./destination.model');

async function getAll() {
  const [rows] = await pool.query('SELECT * FROM destinations ORDER BY name ASC');
  return rows.map(r => new Destination(r));
}

async function getById(id) {
  const [rows] = await pool.query('SELECT * FROM destinations WHERE destination_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'Destination not found.' };
  return new Destination(rows[0]);
}

async function create({ name, country, city, description, image_url, price_per_person }) {
  if (!name || !country || !city || !price_per_person) {
    throw { status: 400, message: 'name, country, city, and price_per_person are required.' };
  }
  const [result] = await pool.query(
    'INSERT INTO destinations (name, country, city, description, image_url, price_per_person) VALUES (?, ?, ?, ?, ?, ?)',
    [name, country, city, description || null, image_url || null, price_per_person]
  );
  return getById(result.insertId);
}

async function update(id, { name, country, city, description, image_url, price_per_person }) {
  const [existing] = await pool.query('SELECT destination_id FROM destinations WHERE destination_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Destination not found.' };

  await pool.query(
    `UPDATE destinations SET
      name            = COALESCE(?, name),
      country         = COALESCE(?, country),
      city            = COALESCE(?, city),
      description     = COALESCE(?, description),
      image_url       = COALESCE(?, image_url),
      price_per_person= COALESCE(?, price_per_person)
    WHERE destination_id = ?`,
    [name || null, country || null, city || null, description || null, image_url || null, price_per_person || null, id]
  );
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT destination_id FROM destinations WHERE destination_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Destination not found.' };
  await pool.query('DELETE FROM destinations WHERE destination_id = ?', [id]);
  return { message: 'Destination deleted successfully.' };
}

module.exports = { getAll, getById, create, update, remove };
