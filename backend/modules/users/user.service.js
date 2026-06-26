const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const pool   = require('../../config/db');
const User   = require('./user.model');
const { validatePassword, validateEmail } = require('../../utils/validators');

const SALT_ROUNDS = 10;

async function register({ full_name, email, password, phone }) {
  const emailError = validateEmail(email);
  if (emailError) throw { status: 400, message: emailError };

  const pwError = validatePassword(password);
  if (pwError) throw { status: 400, message: pwError };

  if (!full_name || full_name.trim().length < 2) {
    throw { status: 400, message: 'Full name must be at least 2 characters.' };
  }

  const [existing] = await pool.query('SELECT user_id FROM users WHERE email = ?', [email.trim().toLowerCase()]);
  if (existing.length > 0) throw { status: 409, message: 'Email is already registered.' };

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);
  const [result] = await pool.query(
    'INSERT INTO users (full_name, email, password, phone) VALUES (?, ?, ?, ?)',
    [full_name.trim(), email.trim().toLowerCase(), hashed, phone || null]
  );

  const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [result.insertId]);
  return new User(rows[0]);
}

async function login({ email, password }) {
  if (!email || !password) throw { status: 400, message: 'Email and password are required.' };

  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email.trim().toLowerCase()]);
  if (rows.length === 0) throw { status: 401, message: 'Invalid email or password.' };

  const user = rows[0];
  const match = await bcrypt.compare(password, user.password);
  if (!match) throw { status: 401, message: 'Invalid email or password.' };

  const token = jwt.sign(
    { userId: user.user_id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  return { token, user: new User(user) };
}

async function getAllUsers() {
  const [rows] = await pool.query('SELECT * FROM users ORDER BY created_at DESC');
  return rows.map(r => new User(r));
}

async function getUserById(id) {
  const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'User not found.' };
  return new User(rows[0]);
}

async function updateUser(id, { full_name, phone }) {
  const [existing] = await pool.query('SELECT user_id FROM users WHERE user_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'User not found.' };

  await pool.query(
    'UPDATE users SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone) WHERE user_id = ?',
    [full_name || null, phone || null, id]
  );
  return getUserById(id);
}

async function deleteUser(id) {
  const [existing] = await pool.query('SELECT user_id FROM users WHERE user_id = ?', [id]);
  if (existing.length === 0) throw { status: 404, message: 'User not found.' };
  await pool.query('DELETE FROM users WHERE user_id = ?', [id]);
  return { message: 'User deleted successfully.' };
}

async function changePassword(id, { current_password, new_password }) {
  const [rows] = await pool.query('SELECT * FROM users WHERE user_id = ?', [id]);
  if (rows.length === 0) throw { status: 404, message: 'User not found.' };

  const match = await bcrypt.compare(current_password, rows[0].password);
  if (!match) throw { status: 401, message: 'Current password is incorrect.' };

  const pwError = validatePassword(new_password);
  if (pwError) throw { status: 400, message: pwError };

  const hashed = await bcrypt.hash(new_password, SALT_ROUNDS);
  await pool.query('UPDATE users SET password = ? WHERE user_id = ?', [hashed, id]);
  return { message: 'Password changed successfully.' };
}

module.exports = { register, login, getAllUsers, getUserById, updateUser, deleteUser, changePassword };
