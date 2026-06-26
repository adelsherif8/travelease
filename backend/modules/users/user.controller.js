const service = require('./user.service');

async function register(req, res) {
  try {
    const user = await service.register(req.body);
    res.status(201).json({ message: 'Registration successful.', user });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function login(req, res) {
  try {
    const data = await service.login(req.body);
    res.json(data);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function getAllUsers(req, res) {
  try {
    const users = await service.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function getUserById(req, res) {
  try {
    const user = await service.getUserById(req.params.id);
    res.json(user);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function getProfile(req, res) {
  try {
    const user = await service.getUserById(req.user.userId);
    res.json(user);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function updateUser(req, res) {
  try {
    const id = req.user.role === 'admin' ? req.params.id : req.user.userId;
    const user = await service.updateUser(id, req.body);
    res.json({ message: 'Profile updated.', user });
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function deleteUser(req, res) {
  try {
    const result = await service.deleteUser(req.params.id);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

async function changePassword(req, res) {
  try {
    const result = await service.changePassword(req.user.userId, req.body);
    res.json(result);
  } catch (err) {
    res.status(err.status || 500).json({ message: err.message });
  }
}

module.exports = { register, login, getAllUsers, getUserById, getProfile, updateUser, deleteUser, changePassword };
