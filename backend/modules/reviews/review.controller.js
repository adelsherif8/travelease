const service = require('./review.service');

async function getAll(req, res) {
  try { res.json(await service.getAll()); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getById(req, res) {
  try { res.json(await service.getById(req.params.id)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function getByDestination(req, res) {
  try { res.json(await service.getByDestination(req.params.destinationId)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function create(req, res) {
  try { res.status(201).json(await service.create(req.body, req.user.userId)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function update(req, res) {
  try { res.json(await service.update(req.params.id, req.body, req.user.userId, req.user.role)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

async function remove(req, res) {
  try { res.json(await service.remove(req.params.id, req.user.userId, req.user.role)); }
  catch (err) { res.status(err.status || 500).json({ message: err.message }); }
}

module.exports = { getAll, getById, getByDestination, create, update, remove };
