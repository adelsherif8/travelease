const service = require('./payment.service');

async function getAll(req, res) {
  try { res.json(await service.getAll()); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getById(req, res) {
  try { res.json(await service.getById(req.params.id)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getByBooking(req, res) {
  try { res.json(await service.getByBooking(req.params.bookingId)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function update(req, res) {
  try { res.json(await service.update(req.params.id, req.body)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function remove(req, res) {
  try { res.json(await service.remove(req.params.id)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

module.exports = { getAll, getById, getByBooking, update, remove };
