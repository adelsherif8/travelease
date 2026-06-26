const service = require('./booking.service');

async function getAll(req, res) {
  try { res.json(await service.getAll()); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getById(req, res) {
  try { res.json(await service.getById(req.params.id)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getMyBookings(req, res) {
  try { res.json(await service.getByUser(req.user.userId)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function create(req, res) {
  try { res.status(201).json(await service.create(req.body, req.user.userId)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function cancel(req, res) {
  try { res.json(await service.cancel(req.params.id, req.user.userId, req.user.role)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function updateStatus(req, res) {
  try { res.json(await service.updateStatus(req.params.id, req.body)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function remove(req, res) {
  try { res.json(await service.remove(req.params.id)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

module.exports = { getAll, getById, getMyBookings, create, cancel, updateStatus, remove };
