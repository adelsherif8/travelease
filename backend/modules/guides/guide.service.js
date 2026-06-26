const pool  = require('../../config/db');
const Guide = require('./guide.model');

async function getAll() {
  const [rows] = await pool.query(`
    SELECT g.*, d.name AS destination_name, d.city, d.country
    FROM guides g
    JOIN destinations d ON g.destination_id = d.destination_id
    ORDER BY g.experience_years DESC`);
  return rows;
}

async function getById(id) {
  const [rows] = await pool.query(`
    SELECT g.*, d.name AS destination_name, d.city, d.country
    FROM guides g
    JOIN destinations d ON g.destination_id = d.destination_id
    WHERE g.guide_id = ?`, [id]);
  if (rows.length === 0) throw { status: 404, message: 'Guide not found.' };
  return rows[0];
}

async function getByDestination(destinationId) {
  const [rows] = await pool.query(
    'SELECT * FROM guides WHERE destination_id = ? ORDER BY experience_years DESC', [destinationId]
  );
  return rows.map(r => new Guide(r));
}

async function create({ full_name, languages, experience_years, destination_id, contact_email }) {
  if (!full_name || !languages || !destination_id || !contact_email) {
    throw { status: 400, message: 'full_name, languages, destination_id, and contact_email are required.' };
  }
  const [result] = await pool.query(
    'INSERT INTO guides (full_name, languages, experience_years, destination_id, contact_email) VALUES (?, ?, ?, ?, ?)',
    [full_name, languages, experience_years || 0, destination_id, contact_email]
  );
  return getById(result.insertId);
}

async function update(id, { full_name, languages, experience_years, destination_id, contact_email }) {
  const [existing] = await pool.query('SELECT guide_id FROM guides WHERE guide_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Guide not found.' };

  await pool.query(
    `UPDATE guides SET
      full_name        = COALESCE(?, full_name),
      languages        = COALESCE(?, languages),
      experience_years = COALESCE(?, experience_years),
      destination_id   = COALESCE(?, destination_id),
      contact_email    = COALESCE(?, contact_email)
    WHERE guide_id = ?`,
    [full_name || null, languages || null, experience_years ?? null,
     destination_id || null, contact_email || null, id]
  );
  return getById(id);
}

async function remove(id) {
  const [existing] = await pool.query('SELECT guide_id FROM guides WHERE guide_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'Guide not found.' };
  await pool.query('DELETE FROM guides WHERE guide_id = ?', [id]);
  return { message: 'Guide deleted successfully.' };
}

module.exports = { getAll, getById, getByDestination, create, update, remove };
